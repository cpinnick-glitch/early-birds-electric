// Tech logins, stored in the private Vercel Blob store "early-birds-tech-logins" (file tech/accounts.json).
//
// Each tech record keeps:
//   - pinHash  scrypt hash, used to check logins
//   - pinEnc   the PIN encrypted with AES-256-GCM (key from TECH_PIN_KEY), so the owner can look it up
//              on the owner dashboard if a tech forgets it. Only the owner dashboard can decrypt it.
//   - setupHash/setupExpires  sha256 of a one-time "set your PIN" link token (the token itself is only in the email)
//
// Env vars: BLOB_READ_WRITE_TOKEN (added when the store was connected), TECH_PIN_KEY (sensitive, random).
// Every change is a read-modify-write guarded by the file's ETag, so two saves can't overwrite each other.
import { createCipheriv, createDecipheriv, createHash, randomBytes, scryptSync } from "node:crypto";
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";

const FILE = "tech/accounts.json";

export type TechRecord = {
  username: string;
  name: string;
  stTechId: number;
  email: string;
  pinHash?: string;
  pinEnc?: string;
  pinSetAt?: string;
  setupHash?: string;
  setupExpires?: number;
  setupSentAt?: string;
  createdAt: string;
  updatedAt: string;
};

type FileShape = { version: 1; techs: TechRecord[] };

let cache: { at: number; techs: TechRecord[] } | null = null;
const CACHE_MS = 15_000;

function env(name: string): string {
  return (process.env[name] ?? "").trim();
}

export function isStoreConfigured(): boolean {
  return env("BLOB_READ_WRITE_TOKEN").length > 0 && env("TECH_PIN_KEY").length >= 32;
}

async function readFile(): Promise<{ techs: TechRecord[]; etag: string | null }> {
  const res = await get(FILE, { access: "private", useCache: false });
  if (!res || res.statusCode !== 200) return { techs: [], etag: null };
  const text = await new Response(res.stream).text();
  const parsed = JSON.parse(text) as FileShape;
  // Reads can come back compressed with a "weak" tag (W/"..."); saves need the plain tag.
  const etag = res.blob.etag ? res.blob.etag.replace(/^W\//, "") : null;
  return { techs: Array.isArray(parsed.techs) ? parsed.techs : [], etag };
}

export async function listTechs(fresh = false): Promise<TechRecord[]> {
  if (!fresh && cache && Date.now() - cache.at < CACHE_MS) return cache.techs;
  if (!isStoreConfigured()) return [];
  try {
    const { techs } = await readFile();
    cache = { at: Date.now(), techs };
    return techs;
  } catch (err) {
    console.error("[tech-store] read failed:", (err as Error).message);
    if (cache) return cache.techs; // an older copy beats locking everyone out
    throw err;
  }
}

/** Apply a change to the tech list and save it. Retries if someone else saved in between. */
export async function updateTechs<T>(change: (techs: TechRecord[]) => T): Promise<T> {
  if (!isStoreConfigured()) throw new Error("Tech login storage isn't set up.");
  const waits = [300, 800, 1500, 2500, 4000]; // the store can take a moment to show the last save
  for (let attempt = 0; attempt <= waits.length; attempt++) {
    const { techs, etag } = await readFile();
    const result = change(techs);
    const body = JSON.stringify({ version: 1, techs } satisfies FileShape, null, 2);
    try {
      await put(FILE, body, {
        access: "private",
        contentType: "application/json",
        addRandomSuffix: false,
        cacheControlMaxAge: 60,
        ...(etag ? { ifMatch: etag } : { allowOverwrite: false }),
      });
      cache = { at: Date.now(), techs };
      return result;
    } catch (err) {
      const conflict = err instanceof BlobPreconditionFailedError || /already exists/i.test((err as Error).message);
      if (!conflict || attempt === waits.length) throw err;
      await new Promise((r) => setTimeout(r, waits[attempt]));
    }
  }
  throw new Error("Couldn't save. Try again.");
}

// ---- PIN hashing + recoverable encryption ----

export function hashPin(pin: string): string {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("base64url")}$${scryptSync(pin, salt, 32).toString("base64url")}`;
}

function pinKey(): Buffer {
  return createHash("sha256").update(`eb-tech-pin:${env("TECH_PIN_KEY")}`).digest();
}

export function encryptPin(pin: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", pinKey(), iv);
  const enc = Buffer.concat([c.update(pin, "utf8"), c.final()]);
  return `v1.${iv.toString("base64url")}.${c.getAuthTag().toString("base64url")}.${enc.toString("base64url")}`;
}

export function decryptPin(stored: string | undefined): string | null {
  if (!stored) return null;
  const [v, iv, tag, data] = stored.split(".");
  if (v !== "v1" || !iv || !tag || !data) return null;
  try {
    const d = createDecipheriv("aes-256-gcm", pinKey(), Buffer.from(iv, "base64url"));
    d.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([d.update(Buffer.from(data, "base64url")), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}

// ---- One-time setup links ----

export const SETUP_LINK_DAYS = 14;

export function hashToken(token: string): string {
  return createHash("sha256").update(`eb-tech-setup:${token}`).digest("base64url");
}

export function newSetupToken(): { token: string; hash: string; expires: number } {
  const token = randomBytes(24).toString("base64url");
  return { token, hash: hashToken(token), expires: Date.now() + SETUP_LINK_DAYS * 24 * 60 * 60 * 1000 };
}

export async function findBySetupToken(token: string): Promise<TechRecord | null> {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const h = hashToken(token);
  const techs = await listTechs(true);
  const t = techs.find((x) => x.setupHash === h);
  return t && (t.setupExpires ?? 0) > Date.now() ? t : null;
}

export function usernameFor(name: string, taken: string[]): string {
  const base =
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, ".")
      .replace(/^\.+|\.+$/g, "")
      .slice(0, 30) || "tech";
  let u = base;
  for (let i = 2; taken.includes(u); i++) u = `${base}${i}`;
  return u;
}
