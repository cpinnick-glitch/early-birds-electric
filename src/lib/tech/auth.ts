// PIN login for technicians at /tech (separate from the owner dashboard login).
//
// Env vars (Vercel, "sensitive"):
//   TECH_USERS            JSON list. PINs are stored only as scrypt hashes:
//                         [{"username":"russ","name":"Russ Brownfield","stTechId":2439,"hash":"scrypt$<salt>$<hash>"}]
//                         Add, remove or re-PIN a tech by editing this list (Claude can do it).
//   OWNER_SESSION_SECRET  signs the cookie (shared with the owner login; changing it logs everyone out)
//
// Cookie: "tech.username.version.expires.signature". Changing a tech's PIN or removing them logs them out.
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const TECH_COOKIE = "eb_tech_session";
export type TechAccount = { username: string; name: string; stTechId: number; hash: string };
export type TechSession = { username: string; name: string; stTechId: number };

const SESSION_MS = 60 * 24 * 60 * 60 * 1000; // 60 days: stays signed in on the tech's phone

function env(name: string): string {
  return (process.env[name] ?? "").trim();
}

let cachedRaw = "";
let cachedAccounts: TechAccount[] = [];

export function getTechAccounts(): TechAccount[] {
  const raw = env("TECH_USERS");
  if (raw === cachedRaw) return cachedAccounts;
  let list: TechAccount[] = [];
  try {
    const parsed = JSON.parse(raw || "[]") as unknown;
    if (Array.isArray(parsed)) {
      list = parsed
        .filter((a): a is Record<string, unknown> => !!a && typeof a === "object")
        .map((a) => ({
          username: String(a.username ?? "").trim().toLowerCase(),
          name: String(a.name ?? a.username ?? "").trim(),
          stTechId: Number(a.stTechId ?? 0),
          hash: String(a.hash ?? ""),
        }))
        .filter((a) => /^[a-z0-9._-]{2,40}$/.test(a.username) && a.stTechId > 0 && a.hash.startsWith("scrypt$"));
    }
  } catch {
    console.error("[tech-auth] TECH_USERS is not valid JSON");
  }
  cachedRaw = raw;
  cachedAccounts = list;
  return list;
}

export function isTechAuthConfigured(): boolean {
  return env("OWNER_SESSION_SECRET").length >= 32 && getTechAccounts().length > 0;
}

/** Names for the "Who are you?" buttons. No PIN data leaves the server. */
export function techRoster(): { username: string; name: string }[] {
  return getTechAccounts()
    .map((a) => ({ username: a.username, name: a.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function sign(data: string): string {
  return createHmac("sha256", env("OWNER_SESSION_SECRET")).update(`tech:${data}`).digest("base64url");
}

function safeEqualStr(a: string, b: string): boolean {
  const ha = createHmac("sha256", "eb-compare").update(a).digest();
  const hb = createHmac("sha256", "eb-compare").update(b).digest();
  return timingSafeEqual(ha, hb);
}

function verifyHash(pin: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  try {
    const expected = Buffer.from(hash, "base64url");
    const actual = scryptSync(pin, Buffer.from(salt, "base64url"), expected.length || 32);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

const DUMMY_HASH = "scrypt$ZWFybHliaXJkc3RlY2g$" + Buffer.alloc(32, 9).toString("base64url");

export function checkTechLogin(username: string, pin: string): TechAccount | null {
  const u = username.trim().toLowerCase();
  if (!u || !/^\d{4,8}$/.test(pin) || !isTechAuthConfigured()) return null;
  const account = getTechAccounts().find((a) => a.username === u);
  const ok = verifyHash(pin, account?.hash ?? DUMMY_HASH);
  return ok && account ? account : null;
}

function versionOf(a: TechAccount): string {
  return createHmac("sha256", "eb-tech-version").update(`${a.hash}|${a.stTechId}`).digest("base64url").slice(0, 10);
}

export function createTechSessionValue(a: TechAccount): { value: string; expires: Date } {
  const expires = new Date(Date.now() + SESSION_MS);
  const data = `tech.${Buffer.from(a.username).toString("base64url")}.${versionOf(a)}.${expires.getTime()}`;
  return { value: `${data}.${sign(data)}`, expires };
}

export function verifyTechSessionValue(value: string | undefined | null): TechSession | null {
  if (!value || !isTechAuthConfigured()) return null;
  const parts = value.split(".");
  if (parts.length !== 5 || parts[0] !== "tech") return null;
  const [, userB64, version, exp, sig] = parts;
  if (!safeEqualStr(sig, sign(`tech.${userB64}.${version}.${exp}`))) return null;
  const expMs = Number(exp);
  if (!Number.isFinite(expMs) || expMs < Date.now()) return null;
  let username = "";
  try {
    username = Buffer.from(userB64, "base64url").toString("utf8");
  } catch {
    return null;
  }
  const a = getTechAccounts().find((x) => x.username === username);
  if (!a || versionOf(a) !== version) return null;
  return { username: a.username, name: a.name || a.username, stTechId: a.stTechId };
}

export async function getTechSession(): Promise<TechSession | null> {
  const store = await cookies();
  return verifyTechSessionValue(store.get(TECH_COOKIE)?.value);
}

// ---- Brute-force protection (per server instance, best effort). A 4-digit PIN needs this. ----
const attempts = new Map<string, { count: number; first: number; lockedUntil: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 6;
const LOCK_MS = 15 * 60 * 1000;

export function techLoginBlockedFor(key: string): number {
  const a = attempts.get(key);
  if (!a) return 0;
  const now = Date.now();
  return a.lockedUntil > now ? Math.ceil((a.lockedUntil - now) / 60000) : 0;
}

export function recordFailedTechLogin(key: string): void {
  const now = Date.now();
  const a = attempts.get(key);
  if (!a || now - a.first > WINDOW_MS) {
    attempts.set(key, { count: 1, first: now, lockedUntil: 0 });
    return;
  }
  a.count += 1;
  if (a.count >= MAX_ATTEMPTS) a.lockedUntil = now + LOCK_MS;
  if (attempts.size > 5000) attempts.clear();
}

export function clearFailedTechLogins(key: string): void {
  attempts.delete(key);
}
