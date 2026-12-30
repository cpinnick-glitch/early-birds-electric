// Managing tech logins: add/remove techs, email "set your PIN" links, save a PIN from a setup link.
// Used by the owner dashboard (Tech logins card) and the admin route.
import {
  SETUP_LINK_DAYS,
  decryptPin,
  encryptPin,
  findBySetupToken,
  hashPin,
  hashToken,
  listTechs,
  newSetupToken,
  updateTechs,
  usernameFor,
  type TechRecord,
} from "./store";
import { usernamesWithHours } from "@/lib/clock/store";

const SITE = "https://earlybirdselectric.com";
const FROM = "Early Birds Electric <estimates@earlybirdselectric.com>";
const OFFICE_EMAIL = "earlybirdselectric@gmail.com";

export class AdminError extends Error {}

export type TechSummary = {
  username: string;
  name: string;
  email: string;
  stTechId: number;
  hasPin: boolean;
  pinSetAt: string | null;
  setupSentAt: string | null;
  setupPending: boolean;
  pin?: string | null;
};

export function summarize(t: TechRecord, withPin = false): TechSummary {
  return {
    username: t.username,
    name: t.name,
    email: t.email,
    stTechId: t.stTechId,
    hasPin: !!t.pinHash,
    pinSetAt: t.pinSetAt ?? null,
    setupSentAt: t.setupSentAt ?? null,
    setupPending: !!t.setupHash && (t.setupExpires ?? 0) > Date.now(),
    ...(withPin ? { pin: decryptPin(t.pinEnc) } : {}),
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Add a tech, or update the name/email/ServiceTitan id of an existing one (matched by ServiceTitan id). */
export async function upsertTech(input: { name: string; email: string; stTechId: number }): Promise<TechSummary> {
  const name = input.name.trim().replace(/\s+/g, " ").slice(0, 60);
  const email = input.email.trim().toLowerCase().slice(0, 120);
  const stTechId = Math.trunc(Number(input.stTechId));
  if (name.length < 2) throw new AdminError("Enter the tech's name.");
  if (!EMAIL_RE.test(email)) throw new AdminError("That email doesn't look right.");
  if (!(stTechId > 0)) throw new AdminError("Pick the tech's ServiceTitan name.");
  const hoursTaken = await usernamesWithHours(stTechId);
  return updateTechs((techs) => {
    const now = new Date().toISOString();
    const existing = techs.find((t) => t.stTechId === stTechId);
    if (existing) {
      existing.name = name;
      existing.email = email;
      existing.updatedAt = now;
      return summarize(existing);
    }
    const t: TechRecord = {
      username: usernameFor(name, [...techs.map((x) => x.username), ...hoursTaken]),
      name,
      email,
      stTechId,
      createdAt: now,
      updatedAt: now,
    };
    techs.push(t);
    return summarize(t);
  });
}

export async function removeTech(username: string): Promise<void> {
  await updateTechs((techs) => {
    const i = techs.findIndex((t) => t.username === username);
    if (i < 0) throw new AdminError("That tech isn't on the list.");
    techs.splice(i, 1);
  });
}

/** Make a fresh one-time link and email it. Old links stop working; the tech's current PIN keeps working. */
export async function sendSetupEmail(username: string): Promise<TechSummary> {
  const apiKey = (process.env.RESEND_API_KEY ?? "").trim();
  if (!apiKey) throw new AdminError("Email isn't set up on the website.");
  const { token, hash, expires } = newSetupToken();
  const tech = await updateTechs((techs) => {
    const t = techs.find((x) => x.username === username);
    if (!t) throw new AdminError("That tech isn't on the list.");
    t.setupHash = hash;
    t.setupExpires = expires;
    t.setupSentAt = new Date().toISOString();
    t.updatedAt = t.setupSentAt;
    return { ...t };
  });
  const msg = setupEmail(tech.name, `${SITE}/tech/setup?t=${token}`, !!tech.pinHash);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [tech.email], reply_to: [OFFICE_EMAIL], subject: msg.subject, html: msg.html, text: msg.text }),
  });
  if (!res.ok) {
    // The link was never delivered, so cancel it.
    await updateTechs((techs) => {
      const t = techs.find((x) => x.username === username);
      if (t && t.setupHash === hash) {
        delete t.setupHash;
        delete t.setupExpires;
        delete t.setupSentAt;
      }
    });
    console.error("[tech-admin] email failed:", res.status, (await res.text()).slice(0, 300));
    throw new AdminError(`The email to ${tech.email} didn't send.`);
  }
  return summarize(tech);
}

/** The tech picked a PIN on the setup page. Returns the tech so they can be signed in. */
export async function setPinFromToken(token: string, pin: string): Promise<TechRecord> {
  if (!/^\d{4}$/.test(pin)) throw new AdminError("Your PIN needs to be 4 numbers.");
  if (/^(\d)\1{3}$/.test(pin) || ["1234", "4321", "0123"].includes(pin)) throw new AdminError("That PIN is too easy to guess. Pick a different one.");
  const found = await findBySetupToken(token);
  if (!found) throw new AdminError("This link has expired or was already used. Ask the office for a new one.");
  const h = hashToken(token);
  return updateTechs((techs) => {
    const t = techs.find((x) => x.username === found.username && x.setupHash === h);
    if (!t) throw new AdminError("This link has expired or was already used. Ask the office for a new one.");
    t.pinHash = hashPin(pin);
    t.pinEnc = encryptPin(pin);
    t.pinSetAt = new Date().toISOString();
    t.updatedAt = t.pinSetAt;
    delete t.setupHash;
    delete t.setupExpires;
    return { ...t };
  });
}

export async function listSummaries(withPins: boolean): Promise<TechSummary[]> {
  const techs = await listTechs(true);
  return techs.map((t) => summarize(t, withPins)).sort((a, b) => a.name.localeCompare(b.name));
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

export function setupEmail(fullName: string, link: string, reset: boolean): { subject: string; html: string; text: string } {
  const first = fullName.split(" ")[0] || fullName;
  const subject = reset ? "Your new Early Birds invoice PIN link" : "Set up your Early Birds invoice login";
  const intro = reset
    ? "Here's a link to pick a new 4-digit PIN for the Early Birds invoice tool."
    : "We have a new, easier way to build invoices on your phone. First, pick your own 4-digit PIN.";
  const text = [
    `Hi ${first},`,
    "",
    intro,
    "",
    `Pick your PIN here: ${link}`,
    "",
    "After that, to build an invoice:",
    `1. Go to ${SITE}/tech on your phone (tip: add it to your home screen).`,
    "2. Tap your name and enter your PIN.",
    "3. Pick your job, add your items, and tap Save to ServiceTitan.",
    "",
    `This link works for ${SETUP_LINK_DAYS} days and only once. Questions or forgot your PIN? Ask the office.`,
    "",
    "Early Birds Electric",
  ].join("\n");
  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#111;font-size:18px;line-height:1.5">
    <div style="background:#000;padding:18px 24px;border-radius:12px 12px 0 0">
      <span style="color:#8cd43b;font-weight:800;font-size:22px">EARLY BIRDS ELECTRIC</span>
      <div style="color:#fff;font-size:16px">Tech Invoices</div>
    </div>
    <div style="border:3px solid #000;border-top:0;border-radius:0 0 12px 12px;padding:24px">
      <p style="margin:0 0 12px">Hi ${esc(first)},</p>
      <p style="margin:0 0 20px">${esc(intro)}</p>
      <p style="margin:0 0 24px;text-align:center">
        <a href="${link}" style="display:inline-block;background:#8cd43b;color:#000;font-weight:800;font-size:22px;text-decoration:none;padding:16px 32px;border:3px solid #000;border-radius:12px">Pick my PIN</a>
      </p>
      <p style="margin:0 0 8px;font-weight:700">After that, to build an invoice:</p>
      <ol style="margin:0 0 20px;padding-left:22px">
        <li>Go to <a href="${SITE}/tech" style="color:#3d7a0f;font-weight:700">earlybirdselectric.com/tech</a> on your phone (tip: add it to your home screen).</li>
        <li>Tap your name and enter your PIN.</li>
        <li>Pick your job, add your items, and tap <b>Save to ServiceTitan</b>.</li>
      </ol>
      <p style="margin:0;color:#555;font-size:15px">This link works for ${SETUP_LINK_DAYS} days and only once. Questions or forgot your PIN? Ask the office.</p>
    </div>
  </div>`;
  return { subject, html, text };
}
