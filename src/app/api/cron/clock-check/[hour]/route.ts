import { NextResponse } from "next/server";
import { longOpenShifts, markAlerted } from "@/lib/clock/store";
import { clock } from "@/lib/clock/time";

// Emails the office when someone is still clocked in after 12 hours. One email per shift.
// The hosting plan runs each scheduled job once a day, so vercel.json lists one per hour from evening to
// early morning (6 PM to 2 AM Central in winter, an hour later in summer) and one at breakfast.
export const dynamic = "force-dynamic";
export const maxDuration = 60;
const FROM = "Early Birds Electric <estimates@earlybirdselectric.com>";
const OFFICE = "earlybirdselectric@gmail.com";
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);
const dayFmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "long", month: "long", day: "numeric" });

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  const apiKey = (process.env.RESEND_API_KEY ?? "").trim();
  let sent = 0;
  let failed = 0;
  try {
    for (const s of await longOpenShifts()) {
      try {
        if (!apiKey) throw new Error("RESEND_API_KEY is missing");
        const text = `${s.name} clocked in at ${clock(s.in)} on ${dayFmt.format(s.in)} and is still on the clock after 12 hours.\n\nIf ${s.name} forgot to clock out, open the timesheet, tap Fix time on that day and put in the time they left:\nhttps://earlybirdselectric.com/owner/timesheet\n\nAfter 16 hours the shift counts as zero hours until it's fixed.`;
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          // The key stops a second copy if this runs twice for the same shift.
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `clock-12h-${s.username}-${s.id}` },
          body: JSON.stringify({ from: FROM, to: [OFFICE], subject: `${s.name} may have forgotten to clock out`, text, html: text.split("\n\n").map((p) => `<p>${esc(p).replace(/\n/g, "<br>").replace(/https:\/\/\S+/, (u) => `<a href="${u}">${u}</a>`)}</p>`).join("") }),
          signal: AbortSignal.timeout(15_000),
        });
        if (!res.ok) throw new Error(`email refused (${res.status})`);
        await markAlerted(s);
        sent++;
      } catch (err) {
        failed++;
        console.error("[clock-check] alert failed:", (err as Error).message);
      }
    }
  } catch (err) {
    console.error("[clock-check] couldn't read the timesheets:", (err as Error).message);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
  return NextResponse.json({ ok: failed === 0, sent, failed }, { status: failed ? 502 : 200 });
}
