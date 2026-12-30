import { NextResponse } from "next/server";
import { emailLongShifts, emailUnsentRequests } from "@/lib/clock/alerts";

// Emails the office when someone is still clocked in after 12 hours (once per shift), and retries any
// "Something wrong with your time?" email that didn't go out.
// The hosting plan runs each scheduled job once a day, so vercel.json lists one per hour from evening to
// early morning (6 PM to 2 AM Central in winter, an hour later in summer) and one at breakfast.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  try {
    const a = await emailLongShifts();
    const b = await emailUnsentRequests();
    const failed = a.failed + b.failed;
    return NextResponse.json({ ok: failed === 0, sent: a.sent + b.sent, failed }, { status: failed ? 502 : 200 });
  } catch (err) {
    console.error("[clock-check] couldn't read the timesheets:", (err as Error).message);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
