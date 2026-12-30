import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/owner/auth";
import { STALE_MS, ClockError, activeShift, paidMinutes, shiftFlags, weekTotals, wholeDayFlags, type ShiftInput } from "@/lib/clock/rules";
import { editDay, finishRequest, getTimesheets, setClockOn } from "@/lib/clock/store";
import { addDays, clock, dayOf, hoursDecimal, isDate, weekStartOf } from "@/lib/clock/time";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const NO_STORE = { "Cache-Control": "no-store" };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: NO_STORE });

/** Quoted for a spreadsheet; a leading = + - @ can't turn into a formula. */
const cell = (v: string | number) => {
  const s = String(v);
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

export async function GET(req: NextRequest) {
  if (!(await getSession())) return fail("signed-out", 401);
  const q = req.nextUrl.searchParams;
  const asked = q.get("week") ?? dayOf(Date.now());
  if (!isDate(asked)) return fail("Bad date.", 400);
  const week = weekStartOf(asked);
  const weeks = q.get("weeks") === "2" ? [week, addDays(week, 7)] : [week];
  try {
    const now = Date.now();
    const { people } = await getTimesheets(weeks);
    if (q.get("format") !== "csv") return NextResponse.json({ now, today: dayOf(now), weeks, people }, { headers: NO_STORE });

    const rows: (string | number)[][] = [["Name", "Week of", "Date", "Clock in", "Clock out", "Meals", "Paid minutes", "Paid hours", "Check", "Login"]];
    const sums: (string | number)[][] = [["Name", "Week of", "Regular hours", "Overtime hours (over 40)", "Total hours", "Complete?", "Login"]];
    for (const p of people)
      for (const w of p.weeks) {
        const days = Object.entries(w.days).filter(([, d]) => d.shifts.length || d.requests.some((r) => !r.done)).sort(([a], [b]) => a.localeCompare(b));
        if (!days.length) continue;
        for (const [date, d] of days) {
          // Someone waiting on a fix has to show up here, even with no punches, or they get paid short.
          if (!d.shifts.length) rows.push([p.name, w.weekStart, date, "NO TIME", "", "", "", "", "Fix requested", p.username]);
          for (const [n, s] of d.shifts.entries())
            rows.push([p.name, w.weekStart, date, clock(s.in), s.out === null ? "MISSING" : clock(s.out), s.meals.map((m) => `${clock(m.start)}-${m.end === null ? "?" : clock(m.end)}`).join("; "), s.out === null ? "" : paidMinutes(s), s.out === null ? "" : hoursDecimal(paidMinutes(s)), [...shiftFlags(date, s, now), ...(n === 0 ? wholeDayFlags(d, now) : [])].join("; "), p.username]);
        }
        const t = weekTotals(w);
        const missing: string[] = [];
        if (activeShift(w, now)) missing.push("still on the clock");
        if (days.some(([, d]) => d.shifts.some((s) => s.out === null && now - s.in > STALE_MS))) missing.push("missing clock-out");
        if (days.some(([, d]) => d.requests.some((r) => !r.done))) missing.push("fix requested");
        sums.push([p.name, w.weekStart, hoursDecimal(t.regular), hoursDecimal(t.overtime), hoursDecimal(t.total), missing.length ? `NO - ${missing.join(", ")}` : "Yes", p.username]);
      }
    const csv = "\uFEFF" + [...sums, [], ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
    return new NextResponse(csv, {
      headers: { ...NO_STORE, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="early-birds-hours-${weeks[0]}${weeks[1] ? `-to-${addDays(weeks[1], 6)}` : ""}.csv"` },
    });
  } catch (err) {
    console.error("[timesheet] read failed:", (err as Error).message);
    return fail("Couldn't load the timesheets. Try again.", 502);
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return fail("signed-out", 401);
  let b: Record<string, unknown>;
  try {
    b = (await req.json()) as Record<string, unknown>;
  } catch {
    return fail("Bad request.", 400);
  }
  if (!b || typeof b !== "object") return fail("Bad request.", 400);
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const username = str(b.username);
  const by = session.name;
  try {
    if (b.action === "clock-on" || b.action === "clock-off") {
      const p = (await setClockOn(username, b.action === "clock-on", by)).people[username];
      return NextResponse.json({ ok: true, person: { username, on: p.on, changedAt: p.changedAt } }, { headers: NO_STORE });
    } else {
      if (!isDate(b.date) || b.date > dayOf(Date.now())) return fail("Pick a day that isn't in the future.", 400);
      if (b.action === "request-done") return NextResponse.json({ ok: true, week: await finishRequest(username, b.date, str(b.id), by) }, { headers: NO_STORE });
      else if (b.action === "edit-day") {
        if (!Array.isArray(b.shifts)) return fail("Bad request.", 400);
        const shifts = b.shifts.slice(0, 20).map((x: Record<string, unknown>): ShiftInput => ({
          id: str(x?.id) || undefined,
          in: str(x?.in),
          out: str(x?.out),
          meals: (Array.isArray(x?.meals) ? x.meals : []).slice(0, 20).map((m: Record<string, unknown>) => ({ was: typeof m?.was === "number" ? m.was : undefined, start: str(m?.start), end: str(m?.end) })),
        }));
        const requestId = str(b.requestId);
        if (!/^[A-Za-z0-9-]{8,64}$/.test(requestId)) return fail("Reload the page and try again.", 400);
        return NextResponse.json({ ok: true, week: await editDay(username, b.date, Number(b.rev), shifts, str(b.reason).slice(0, 300), by, requestId) }, { headers: NO_STORE });
      } else return fail("Unknown action.", 400);
    }
  } catch (err) {
    if (err instanceof ClockError) return fail(err.message, err.status);
    console.error("[timesheet] save failed:", (err as Error).message);
    return fail("That didn't save. Try again.", 502);
  }
}
