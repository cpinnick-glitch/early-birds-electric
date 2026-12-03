// Owner / admin login for the private dashboard at /owner.
//
// Env vars (Vercel, "sensitive"):
//   OWNER_PASSWORD        owner's password
//   ADMIN_PASSWORD        office/admin password (change it to cut off admin access without touching yours)
//   OWNER_SESSION_SECRET  long random string that signs the login cookie (changing it logs everyone out)
//
// The cookie holds "role.expires.signature" (HMAC-SHA256). Nothing secret is stored in it.
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "eb_owner_session";
export type Role = "owner" | "admin";

const SHORT_SESSION_MS = 12 * 60 * 60 * 1000; // 12 hours
const LONG_SESSION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days ("keep me signed in")

function env(name: string): string {
  return (process.env[name] ?? "").trim();
}

export function isAuthConfigured(): boolean {
  return env("OWNER_SESSION_SECRET").length >= 32 && Boolean(env("OWNER_PASSWORD") || env("ADMIN_PASSWORD"));
}

function sign(data: string): string {
  return createHmac("sha256", env("OWNER_SESSION_SECRET")).update(data).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  // Hash both sides first so lengths always match and nothing leaks through timing.
  const ha = createHmac("sha256", "eb-compare").update(a).digest();
  const hb = createHmac("sha256", "eb-compare").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** Returns the role the password belongs to, or null. */
export function checkPassword(password: string): Role | null {
  const pw = password.trim();
  if (!pw || !isAuthConfigured()) return null;
  const owner = env("OWNER_PASSWORD");
  const admin = env("ADMIN_PASSWORD");
  // Evaluate both comparisons every time (no early exit).
  const isOwner = owner ? safeEqual(pw, owner) : false;
  const isAdmin = admin ? safeEqual(pw, admin) : false;
  if (isOwner) return "owner";
  if (isAdmin) return "admin";
  return null;
}

export function createSessionValue(role: Role, remember: boolean): { value: string; expires: Date } {
  const expires = new Date(Date.now() + (remember ? LONG_SESSION_MS : SHORT_SESSION_MS));
  const data = `${role}.${expires.getTime()}`;
  return { value: `${data}.${sign(data)}`, expires };
}

export function verifySessionValue(value: string | undefined | null): Role | null {
  if (!value || !isAuthConfigured()) return null;
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [role, exp, sig] = parts;
  if (role !== "owner" && role !== "admin") return null;
  const expMs = Number(exp);
  if (!Number.isFinite(expMs) || expMs < Date.now()) return null;
  if (!safeEqual(sig, sign(`${role}.${exp}`))) return null;
  return role;
}

/** For Server Components and Route Handlers: the signed-in role, or null. */
export async function getSessionRole(): Promise<Role | null> {
  const store = await cookies();
  return verifySessionValue(store.get(SESSION_COOKIE)?.value);
}

// ---- Simple brute-force protection (per server instance, best effort) ----
const attempts = new Map<string, { count: number; first: number; lockedUntil: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const LOCK_MS = 15 * 60 * 1000;

export function loginBlockedFor(ip: string): number {
  const a = attempts.get(ip);
  if (!a) return 0;
  const now = Date.now();
  if (a.lockedUntil > now) return Math.ceil((a.lockedUntil - now) / 60000);
  return 0;
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const a = attempts.get(ip);
  if (!a || now - a.first > WINDOW_MS) {
    attempts.set(ip, { count: 1, first: now, lockedUntil: 0 });
    return;
  }
  a.count += 1;
  if (a.count >= MAX_ATTEMPTS) a.lockedUntil = now + LOCK_MS;
  if (attempts.size > 5000) attempts.clear(); // never grow without bound
}

export function clearFailedLogins(ip: string): void {
  attempts.delete(ip);
}
