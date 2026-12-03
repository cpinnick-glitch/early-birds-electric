// Username + password login for the private dashboard at /owner.
//
// Env vars (Vercel, "sensitive"):
//   DASHBOARD_USERS       JSON list of accounts. Passwords are stored only as scrypt hashes:
//                         [{"username":"owner","name":"Owner","role":"owner","hash":"scrypt$<salt b64url>$<hash b64url>"}]
//                         Add, remove or re-password a person by editing this list (Claude can do it).
//   OWNER_SESSION_SECRET  long random string that signs the login cookie (changing it logs everyone out)
//
// The cookie holds "username.role.version.expires.signature" (HMAC-SHA256). "version" comes from the
// user's password hash, so changing someone's password or removing them logs them out everywhere.
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "eb_owner_session";
export type Role = "owner" | "admin";
export type Account = { username: string; name: string; role: Role; hash: string };
export type Session = { username: string; name: string; role: Role };

const SHORT_SESSION_MS = 12 * 60 * 60 * 1000; // 12 hours
const LONG_SESSION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days ("keep me signed in")
const SCRYPT_KEYLEN = 32;

function env(name: string): string {
  return (process.env[name] ?? "").trim();
}

let cachedRaw = "";
let cachedAccounts: Account[] = [];

/** Accounts from DASHBOARD_USERS. Bad entries are skipped, never crash the login. */
export function getAccounts(): Account[] {
  const raw = env("DASHBOARD_USERS");
  if (raw === cachedRaw) return cachedAccounts;
  let list: Account[] = [];
  try {
    const parsed = JSON.parse(raw || "[]") as unknown;
    if (Array.isArray(parsed)) {
      list = parsed
        .filter((a): a is Record<string, unknown> => !!a && typeof a === "object")
        .map((a) => ({
          username: String(a.username ?? "").trim().toLowerCase(),
          name: String(a.name ?? a.username ?? "").trim(),
          role: (a.role === "owner" ? "owner" : "admin") as Role,
          hash: String(a.hash ?? ""),
        }))
        .filter((a) => /^[a-z0-9._-]{2,40}$/.test(a.username) && a.hash.startsWith("scrypt$"));
    }
  } catch {
    console.error("[owner-auth] DASHBOARD_USERS is not valid JSON");
  }
  cachedRaw = raw;
  cachedAccounts = list;
  return list;
}

export function isAuthConfigured(): boolean {
  return env("OWNER_SESSION_SECRET").length >= 32 && getAccounts().length > 0;
}

function sign(data: string): string {
  return createHmac("sha256", env("OWNER_SESSION_SECRET")).update(data).digest("base64url");
}

function safeEqualStr(a: string, b: string): boolean {
  const ha = createHmac("sha256", "eb-compare").update(a).digest();
  const hb = createHmac("sha256", "eb-compare").update(b).digest();
  return timingSafeEqual(ha, hb);
}

function verifyHash(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  try {
    const expected = Buffer.from(hash, "base64url");
    const actual = scryptSync(password, Buffer.from(salt, "base64url"), expected.length || SCRYPT_KEYLEN);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

// A real-looking hash to check against when the username doesn't exist, so a wrong username
// takes the same time as a wrong password (doesn't reveal which usernames exist).
const DUMMY_HASH = "scrypt$ZWFybHliaXJkc2R1bW15$" + Buffer.alloc(SCRYPT_KEYLEN, 7).toString("base64url");

/** The account if the username + password match, otherwise null. */
export function checkLogin(username: string, password: string): Account | null {
  const u = username.trim().toLowerCase();
  if (!u || !password || !isAuthConfigured()) return null;
  const account = getAccounts().find((a) => a.username === u);
  const ok = verifyHash(password, account?.hash ?? DUMMY_HASH);
  return ok && account ? account : null;
}

function versionOf(account: Account): string {
  return createHmac("sha256", "eb-version").update(account.hash).digest("base64url").slice(0, 10);
}

export function createSessionValue(account: Account, remember: boolean): { value: string; expires: Date } {
  const expires = new Date(Date.now() + (remember ? LONG_SESSION_MS : SHORT_SESSION_MS));
  const data = `${Buffer.from(account.username).toString("base64url")}.${account.role}.${versionOf(account)}.${expires.getTime()}`;
  return { value: `${data}.${sign(data)}`, expires };
}

export function verifySessionValue(value: string | undefined | null): Session | null {
  if (!value || !isAuthConfigured()) return null;
  const parts = value.split(".");
  if (parts.length !== 5) return null;
  const [userB64, role, version, exp, sig] = parts;
  if (!safeEqualStr(sig, sign(`${userB64}.${role}.${version}.${exp}`))) return null;
  const expMs = Number(exp);
  if (!Number.isFinite(expMs) || expMs < Date.now()) return null;
  let username = "";
  try {
    username = Buffer.from(userB64, "base64url").toString("utf8");
  } catch {
    return null;
  }
  // The person must still have an account, with the same role and the same password.
  const account = getAccounts().find((a) => a.username === username);
  if (!account || account.role !== role || versionOf(account) !== version) return null;
  return { username: account.username, name: account.name || account.username, role: account.role };
}

/** For Server Components and Route Handlers: who is signed in, or null. */
export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  return verifySessionValue(store.get(SESSION_COOKIE)?.value);
}

// ---- Simple brute-force protection (per server instance, best effort) ----
const attempts = new Map<string, { count: number; first: number; lockedUntil: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const LOCK_MS = 15 * 60 * 1000;

export function loginBlockedFor(key: string): number {
  const a = attempts.get(key);
  if (!a) return 0;
  const now = Date.now();
  if (a.lockedUntil > now) return Math.ceil((a.lockedUntil - now) / 60000);
  return 0;
}

export function recordFailedLogin(key: string): void {
  const now = Date.now();
  const a = attempts.get(key);
  if (!a || now - a.first > WINDOW_MS) {
    attempts.set(key, { count: 1, first: now, lockedUntil: 0 });
    return;
  }
  a.count += 1;
  if (a.count >= MAX_ATTEMPTS) a.lockedUntil = now + LOCK_MS;
  if (attempts.size > 5000) attempts.clear(); // never grow without bound
}

export function clearFailedLogins(key: string): void {
  attempts.delete(key);
}
