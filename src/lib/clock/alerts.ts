// Emails to the office about the time clock: a tech asked for a fix, or someone is still clocked in after 12 hours.
// Plain text on purpose: no logo, buttons or colors, which is what gets mail sorted into Promotions.
import { longOpenShifts, markAlerted, markRequestEmailed, unsentRequests } from "./store";
import { clock } from "./time";

// Its own address: the office Gmail files everything from estimates@ under Leads.
const FROM = "Early Birds Time Clock <timeclock@earlybirdselectric.com>";
const OFFICE = "earlybirdselectric@gmail.com";
const PAGE = "https://earlybirdselectric.com/owner/timesheet";
const dayFmt = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" });
const dayName = (date: string) => dayFmt.format(new Date(`${date}T12:00:00Z`));

/** `key` stops a second copy if the same email is sent twice. */
async function email(key: string, subject: string, text: string, replyTo?: string): Promise<void> {
  const apiKey = (process.env.RESEND_API_KEY ?? "").trim();
  if (!apiKey) throw new Error("RESEND_API_KEY is missing");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify({ from: FROM, to: [OFFICE], ...(replyTo ? { reply_to: [replyTo] } : {}), subject, text }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`email refused (${res.status})`);
}

async function each<T>(list: T[], send: (x: T) => Promise<void>): Promise<{ sent: number; failed: number }> {
  let sent = 0;
  let failed = 0;
  for (const x of list)
    try {
      await send(x);
      sent++;
    } catch (err) {
      failed++;
      console.error("[clock-alerts] email failed:", (err as Error).message);
    }
  return { sent, failed };
}

export type FixEmail = { username: string; name: string; email?: string; date: string; id: string; text: string };

/** Sent the moment a tech taps "Something wrong with your time?" and sends it. */
export async function emailFixRequest(x: FixEmail): Promise<void> {
  await email(
    `clock-fix-${x.username}-${x.id}`,
    `${x.name} says their time is wrong for ${dayName(x.date)}`,
    `${x.name} asked for a time fix for ${dayName(x.date)}:\n\n"${x.text}"\n\nTo fix it, open the timesheet, find that day under ${x.name}, tap Fix time, then Mark done:\n${PAGE}\n\nTheir hours don't change until you do.`,
    x.email,
  );
  await markRequestEmailed(x.username, x.date, x.id);
}

/** Anything that didn't go out right away gets another try here. */
export const emailUnsentRequests = async () => each(await unsentRequests(), emailFixRequest);

export const emailLongShifts = async () =>
  each(await longOpenShifts(), async (s) => {
    await email(
      `clock-12h-${s.username}-${s.id}`,
      `${s.name} may have forgotten to clock out`,
      `${s.name} clocked in at ${clock(s.in)} on ${dayName(s.date)} and is still on the clock after 12 hours.\n\nIf they forgot to clock out, open the timesheet, tap Fix time on that day and put in the time they left:\n${PAGE}\n\nAfter 16 hours the shift counts as zero hours until it's fixed.`,
    );
    await markAlerted(s);
  });
