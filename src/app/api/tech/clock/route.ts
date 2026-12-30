import { NextResponse, after, type NextRequest } from "next/server";
import { emailFixRequest } from "@/lib/clock/alerts";
import { listTechs } from "@/lib/tech/store";
import { getTechSession, type TechSession } from "@/lib/tech/auth";
import { getTechInvoice, techOwnsJob } from "@/lib/tech/servicetitan";
import { ACTIONS, ClockError, dayFlags, jobMinutes, openJob, openMeal, paidMinutes, weekTotals, type Action, type JobRef, type Week } from "@/lib/clock/rules";
import { askForFix, getClock, punch } from "@/lib/clock/store";
import { addDays, dayOf, isDate } from "@/lib/clock/time";
import type { ClockView } from "@/lib/clock/view";

export const dynamic = "force-dynamic";
export const maxDuration = 30;
const NO_STORE = { "Cache-Control": "no-store" };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: NO_STORE });

const text = (v: unknown) => (typeof v === "string" ? v : "");

async function view(s: TechSession, just?: Week): Promise<ClockView> {
  const now = Date.now();
  const { on, week, last, active, forgotten } = await getClock(s.username, s.name, now, just);
  const today = week.days[dayOf(now)];
  const jobDay = active?.day ?? today;
  const meal = active ? openMeal(active.shift) : null;
  const closedToday = (today?.shifts ?? []).filter((x) => x.out !== null);
  return {
    on,
    now,
    version: { who: s.username, week: week.weekStart, rev: week.rev + last.rev },
    today: dayOf(now),
    status: !active ? "out" : meal ? "meal" : "in",
    shiftIn: active?.shift.in ?? null,
    mealStart: meal?.start ?? null,
    meals: active?.shift.meals ?? [],
    paidSoFar: active ? paidMinutes(active.shift, now) : 0,
    earlierToday: closedToday.map((x) => ({ in: x.in, out: x.out as number, paid: paidMinutes(x) })),
    weekPaid: weekTotals(week).total + (active && week.days[active.date]?.shifts.some((x) => x.id === active.shift.id) ? paidMinutes(active.shift, now) : 0),
    job: active ? openJob(active.day, active.shift) : null,
    jobsDone: (jobDay?.jobs ?? []).filter((j) => j.end !== null).map((j) => ({ ...j, minutes: jobMinutes(j, jobDay) })),
    forgotten,
    flags: active ? dayFlags(active.date, active.day, now) : [],
  };
}

export async function GET() {
  try {
    const s = await getTechSession();
    if (!s) return fail("signed-out", 401);
    return NextResponse.json(await view(s), { headers: NO_STORE });
  } catch (err) {
    console.error("[clock] read failed:", (err as Error).message);
    return fail("Couldn't load your time clock. Try again.", 502);
  }
}

export async function POST(req: NextRequest) {
  let s: TechSession | null;
  try {
    s = await getTechSession();
  } catch (err) {
    console.error("[clock] sign-in check failed:", (err as Error).message);
    return fail("That didn't save. Try again. If it keeps happening, call the office.", 502);
  }
  if (!s) return fail("signed-out", 401);
  if (Number(req.headers.get("content-length") ?? 0) > 10_000) return fail("Something went wrong. Try again.", 413);
  let raw: Record<string, unknown>;
  try {
    raw = (await req.json()) as Record<string, unknown>;
  } catch {
    return fail("Something went wrong. Try again.", 400);
  }
  if (!raw || typeof raw !== "object") return fail("Something went wrong. Try again.", 400);
  const requestId = text(raw.requestId);
  if (!/^[A-Za-z0-9-]{8,64}$/.test(requestId)) return fail("Something went wrong. Reload the page.", 400);
  try {
    if (raw.action === "ask-fix") {
      const what = text(raw.text).replace(/\s+/g, " ").trim().slice(0, 300);
      const today = dayOf(Date.now());
      if (!isDate(raw.date) || raw.date > today || raw.date < addDays(today, -35)) return fail("Pick a day in the last 5 weeks.", 400);
      if (what.length < 5) return fail("Say what needs to be fixed.", 400);
      const date = raw.date;
      const week = await askForFix(s, date, what, requestId);
      const saved = week.days[date]?.requests.find((r) => r.id === requestId);
      // The email goes out after the phone gets its answer. If it fails, the evening check sends it.
      if (saved && !saved.emailed)
        after(async () => {
          try {
            const email = (await listTechs()).find((t) => t.username === s.username)?.email;
            await emailFixRequest({ username: s.username, name: s.name, email, date, id: requestId, text: saved.text });
          } catch (err) {
            console.error("[clock] fix request email failed:", (err as Error).message);
          }
        });
      return NextResponse.json(await view(s, week), { headers: NO_STORE });
    } else {
      const action = raw.action as Action;
      if (!ACTIONS.includes(action)) return fail("Something went wrong. Reload the page.", 400);
      let job: JobRef | undefined;
      if (action.startsWith("job-")) {
        const jobId = typeof raw.jobId === "number" ? raw.jobId : NaN;
        if (!Number.isInteger(jobId) || jobId <= 0) return fail("Pick a job.", 400);
        // Finishing only ever ends this tech's own running job, so it works even if the job was moved to someone else.
        if (action === "job-finish") job = { jobId, jobNumber: "", customer: "" };
        else {
          if (!(await techOwnsJob(s.stTechId, jobId))) return fail("This job isn't assigned to you.", 403);
          const inv = await getTechInvoice(jobId);
          job = { jobId, jobNumber: inv?.jobNumber ?? String(jobId), customer: inv?.customer || "Customer" };
        }
      }
      return NextResponse.json(await view(s, await punch(s, action, requestId, job)), { headers: NO_STORE });
    }
  } catch (err) {
    if (err instanceof ClockError) return fail(err.message, err.status);
    console.error("[clock] save failed:", (err as Error).message);
    return fail("That didn't save. Try again. If it keeps happening, call the office.", 502);
  }
}
