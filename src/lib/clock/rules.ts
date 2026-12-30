// The time clock's rules and pay math. No storage or network in here, so it can be tested on its own.
import { MIN, addDays, centralOffset, centralTimes, clock, dayOf, hm, weekStartOf } from "./time";

export type Meal = { start: number; end: number | null };
/** `alerted` is when the office was emailed that this shift is still open after 12 hours. */
export type Shift = { id: string; in: number; out: number | null; meals: Meal[]; alerted?: number };
export type JobTime = { id: string; jobId: number; jobNumber: string; customer: string; enroute: number | null; start: number | null; end: number | null };
export type FixRequest = { id: string; at: number; text: string; done: { at: number; by: string } | null; emailed?: number };
export type Day = { shifts: Shift[]; jobs: JobTime[]; requests: FixRequest[] };
export type LogEntry = { at: number; by: string; role: "tech" | "office"; date: string; what: string; reason?: string };
export type Week = { v: 1; rev: number; username: string; name: string; weekStart: string; days: Record<string, Day>; log: LogEntry[]; seen: string[] };

export type Action = "in" | "meal-start" | "meal-end" | "out" | "job-enroute" | "job-start" | "job-finish";
export const ACTIONS: Action[] = ["in", "meal-start", "meal-end", "out", "job-enroute", "job-start", "job-finish"];
export type JobRef = { jobId: number; jobNumber: string; customer: string };

/** A shift still open after this long means someone forgot to clock out. */
export const STALE_MS = 16 * 60 * MIN;
/** Meals are never paid. One shorter than this is flagged, because the office may have to treat a short break as paid time. */
export const SHORT_MEAL_MIN = 30;
/** Still open after this long: the office gets a flag and an email. A finished shift this long is flagged too. */
export const LONG_SHIFT_MIN = 12 * 60;
export const OVERTIME_AFTER_MIN = 40 * 60;

export class ClockError extends Error {
  constructor(message: string, readonly status = 409) {
    super(message);
  }
}

export const emptyWeek = (username: string, name: string, weekStart: string): Week => ({ v: 1, rev: 0, username, name, weekStart, days: {}, log: [], seen: [] });
export const emptyDay = (): Day => ({ shifts: [], jobs: [], requests: [] });
export const dayIn = (w: Week, date: string): Day => (w.days[date] ??= emptyDay());

const mealMin = (m: Meal, until: number) => Math.round(((m.end ?? until) - m.start) / MIN);

/** Paid minutes for a shift. Pass `now` to count an open shift so far; without it an open shift counts as 0. */
export function paidMinutes(s: Shift, now?: number): number {
  const end = s.out ?? now;
  if (end === undefined) return 0;
  let ms = end - s.in;
  for (const m of s.meals) {
    ms -= Math.max(0, Math.min(m.end ?? end, end) - m.start);
  }
  return Math.max(0, Math.round(ms / MIN));
}

/** Minutes on a job, not counting meals taken during it. */
export function jobMinutes(j: JobTime, day: Day, now?: number): number {
  const end = j.end ?? now;
  if (j.start === null || end === undefined) return 0;
  let ms = end - j.start;
  for (const s of day.shifts)
    for (const m of s.meals) ms -= Math.max(0, Math.min(m.end ?? end, end) - Math.max(m.start, j.start));
  return Math.max(0, Math.round(ms / MIN));
}

export const OVER_12 = `Clocked in over ${LONG_SHIFT_MIN / 60} hours. Forgot to clock out?`;

export function shiftFlags(date: string, s: Shift, now: number): string[] {
  const flags: string[] = [];
  if (s.out === null) return now - s.in > STALE_MS ? ["Missing clock-out"] : now - s.in >= LONG_SHIFT_MIN * MIN ? [OVER_12] : ["Still on the clock"];
  if (s.out - s.in > LONG_SHIFT_MIN * MIN) flags.push(`Shift over ${LONG_SHIFT_MIN / 60} hours`);
  if (dayOf(s.out) !== date) flags.push(weekStartOf(dayOf(s.out)) !== weekStartOf(date) ? "Runs into next week (check overtime)" : "Ended after midnight");
  const twice = [s.in, s.out, ...s.meals.flatMap((m) => [m.start, m.end ?? m.start])].some((t) => centralTimes(dayOf(t), hm(t)).length > 1);
  if (twice || centralOffset(s.in) !== centralOffset(s.out)) flags.push("Clocks changed that night");
  if (s.meals.some((m) => m.end !== null && mealMin(m, 0) < SHORT_MEAL_MIN)) flags.push(`Meal under ${SHORT_MEAL_MIN} min`);
  return flags;
}

/** Everything the office should look at for a day. */
export function dayFlags(date: string, day: Day, now: number): string[] {
  const flags = day.shifts.flatMap((s) => shiftFlags(date, s, now)).filter((f) => f !== "Still on the clock");
  flags.push(...wholeDayFlags(day, now));
  return [...new Set(flags)];
}

export function wholeDayFlags(day: Day, now: number): string[] {
  const flags: string[] = [];
  const worked = day.shifts.reduce((t, s) => t + paidMinutes(s), 0);
  if (worked > 6 * 60 && day.shifts.every((s) => s.meals.length === 0)) flags.push("No meal logged");
  if (day.jobs.some((j) => j.start !== null && j.end !== null && !day.shifts.some((s) => j.start! >= s.in - MIN && j.end! <= (s.out ?? now) + MIN))) flags.push("Job time outside the shift");
  if (day.requests.some((r) => !r.done)) flags.push("Fix requested");
  return flags;
}

export function weekTotals(w: Week): { total: number; regular: number; overtime: number; incomplete: boolean } {
  let total = 0;
  let incomplete = false;
  for (const d of Object.values(w.days))
    for (const s of d.shifts) {
      total += paidMinutes(s);
      if (s.out === null) incomplete = true;
    }
  const overtime = Math.max(0, total - OVERTIME_AFTER_MIN);
  return { total, regular: total - overtime, overtime, incomplete };
}

/** The shift this person is on right now, if any. A forgotten one from an earlier day doesn't count. */
export function activeShift(w: Week, now: number): { date: string; day: Day; shift: Shift } | null {
  for (const [date, day] of Object.entries(w.days))
    for (const shift of day.shifts) if (shift.out === null && now - shift.in <= STALE_MS) return { date, day, shift };
  return null;
}

export function openMeal(s: Shift): Meal | null {
  return s.meals.find((m) => m.end === null) ?? null;
}
const jobBegan = (j: JobTime) => j.enroute ?? j.start ?? 0;
/** The job running during this shift. One left open by an earlier, forgotten shift doesn't count. */
export function openJob(d: Day, s: Shift): JobTime | null {
  return d.jobs.find((j) => j.end === null && jobBegan(j) >= s.in) ?? null;
}

function addLog(w: Week, e: LogEntry) {
  w.log.push(e);
}

/**
 * One tap from a tech. `now` is always the server's time, never the phone's.
 * `requestId` makes a repeated send of the same tap harmless. Returns true if something changed.
 */
export function applyAction(w: Week, action: Action, now: number, requestId: string, job?: JobRef): boolean {
  if (w.seen.includes(requestId)) return false;
  const by = w.name;
  const active = activeShift(w, now);
  const done = (date: string, what: string) => {
    addLog(w, { at: now, by, role: "tech", date, what });
    w.seen = [...w.seen, requestId].slice(-60);
    w.rev += 1;
    return true;
  };

  if (action === "in") {
    if (active) throw new ClockError(`You're already clocked in since ${clock(active.shift.in)}.`);
    const date = dayOf(now);
    const day = dayIn(w, date);
    if (day.shifts.some((s) => s.in > now || (s.out ?? 0) > now)) throw new ClockError("The office already has time saved for later today. Call them.");
    day.shifts.push({ id: requestId, in: now, out: null, meals: [] });
    return done(date, "Clocked in");
  }

  if (!active) throw new ClockError("You're not clocked in. Clock in first.");
  const { date, day, shift } = active;
  const meal = openMeal(shift);
  const current = openJob(day, shift);

  if (action === "meal-start") {
    if (meal) throw new ClockError(`You're already on a meal since ${clock(meal.start)}.`);
    shift.meals.push({ start: now, end: null });
    return done(date, "Started meal");
  }
  if (action === "meal-end") {
    if (!meal) throw new ClockError("You're not on a meal.");
    meal.end = now;
    return done(date, `Ended meal (${mealMin(meal, now)} min)`);
  }
  if (meal) throw new ClockError("End your meal first.");
  if (action === "out") {
    if (current) current.end = now;
    shift.out = now;
    return done(date, current ? `Clocked out (also closed job #${current.jobNumber})` : "Clocked out");
  }

  if (!job) throw new ClockError("Pick a job.", 400);
  const mine = current?.jobId === job.jobId ? current : null;
  if (action === "job-finish") {
    if (!mine) throw new ClockError("This job isn't running.");
    mine.end = now;
    return done(date, mine.start === null ? `Not going to job #${mine.jobNumber}` : `Done with job #${mine.jobNumber}`);
  }
  if (current && !mine) throw new ClockError(`Tap Done on ${current.customer} (job #${current.jobNumber}) first.`);
  if (action === "job-enroute") {
    if (mine) throw new ClockError(mine.start === null ? "You're already dispatched to this job." : "You already arrived at this job.");
    day.jobs.push({ id: requestId, ...job, enroute: now, start: null, end: null });
    return done(date, `Dispatched to job #${job.jobNumber}`);
  }
  if (mine) {
    if (mine.start !== null) throw new ClockError("You already arrived at this job.");
    mine.start = now;
  } else day.jobs.push({ id: requestId, ...job, enroute: null, start: now, end: null });
  return done(date, `Arrived at job #${job.jobNumber}`);
}

export function addFixRequest(w: Week, date: string, text: string, now: number, requestId: string): boolean {
  if (w.seen.includes(requestId)) return false;
  dayIn(w, date).requests.push({ id: requestId, at: now, text, done: null });
  addLog(w, { at: now, by: w.name, role: "tech", date, what: `Asked for a fix: ${text}` });
  w.seen = [...w.seen, requestId].slice(-60);
  w.rev += 1;
  return true;
}

// ---- Office corrections ----

/** `was` is the saved start of a meal that was already there, so removing one meal never disturbs another. */
export type ShiftInput = { id?: string; in: string; out: string; meals: { was?: number; start: string; end: string }[] };

const shiftText = (s: Shift) =>
  `${clock(s.in)}-${s.out === null ? "?" : clock(s.out)}${s.meals.map((m) => `, meal ${clock(m.start)}-${m.end === null ? "?" : clock(m.end)}`).join("")}`;
const shiftsText = (list: Shift[]) => (list.length ? list.map(shiftText).join("; ") : "no time");

/**
 * Replaces a day's shifts with what the office typed. Times are Central "HH:MM"; anything earlier than the clock-in is
 * taken as after midnight. Untouched times keep their exact seconds. The old and new versions both go in the log.
 */
export function applyOfficeEdit(w: Week, date: string, input: ShiftInput[], reason: string, by: string, now: number, newId: () => string, nearby: Shift[] = [], requestId?: string): void {
  if (requestId && w.seen.includes(requestId)) return; // the same save, sent twice
  const why = reason.trim();
  if (why.length < 3) throw new ClockError("Type a reason for the change.", 400);
  if (input.length > 6) throw new ClockError("That's too many shifts for one day.", 400);
  if (input.some((i) => i.meals.length > 6)) throw new ClockError("That's too many meals for one shift.", 400);
  const day = dayIn(w, date);
  const keep = (typed: string, on: string, was: number | null | undefined, after = 0): number | null => {
    if (was != null && hm(was) === typed && dayOf(was) === on) return was;
    // One night each November 1:00-1:59 AM happens twice: take the one nearest the saved time, and never one before the punch it follows.
    const real = centralTimes(on, typed);
    const fits = real.filter((ms) => ms > after - MIN);
    const pick = fits.length ? fits : real;
    return pick.length > 1 && was != null && Math.abs(pick[1] - was) < Math.abs(pick[0] - was) ? pick[1] : (pick[0] ?? null);
  };

  const next = input.map((i, n): Shift => {
    const label = input.length > 1 ? `Shift ${n + 1}: ` : "";
    const old = i.id ? day.shifts.find((s) => s.id === i.id) : undefined;
    const at = (typed: string, what: string, was: number | null | undefined, after?: number): number => {
      let ms = keep(typed, date, was, after);
      // Typed times have no seconds, so the same minute as the punch before it means right at that punch.
      if (ms !== null && ms !== was && after !== undefined && ms < after && after - ms < MIN) ms = after;
      if (after !== undefined && (ms === null || ms < after)) ms = keep(typed, addDays(date, 1), was, after);
      if (ms === null) throw new ClockError(`${label}${what} isn't a real time.`, 400);
      return ms;
    };
    const start = at(i.in, "Clock-in", old?.in);
    let out = i.out ? at(i.out, "Clock-out", old?.out, start) : null;
    if (out === null && !(old && old.out === null && now - start <= STALE_MS)) throw new ClockError(`${label}Add a clock-out time.`, 400);
    if (out !== null && out <= start) throw new ClockError(`${label}Clock-out has to be after clock-in.`, 400);
    if (start > now || (out ?? 0) > now) throw new ClockError(`${label}Times can't be in the future.`, 400);
    if (out !== null && out - start > 24 * 60 * MIN - MIN) throw new ClockError(`${label}A shift can't be 24 hours.`, 400);
    const meals = i.meals.map((m): Meal => {
      const was = old?.meals.find((x) => x.start === m.was);
      const ms = at(m.start, "Meal start", was?.start, start);
      const me = m.end ? at(m.end, "Meal end", was?.end, ms) : null;
      if (me !== null && out !== null && me > out && me - out < MIN) out = me; // typed in the same minute the meal ended
      if (me === null && !(out === null && was && was.end === null)) throw new ClockError(`${label}Add a meal end time.`, 400);
      if (me !== null && me <= ms) throw new ClockError(`${label}Meal end has to be after meal start.`, 400);
      if (ms < start || (out !== null && (me ?? ms) > out) || (me ?? ms) > now) throw new ClockError(`${label}The meal has to be inside the shift.`, 400);
      return { start: ms, end: me };
    });
    meals.sort((a, b) => a.start - b.start);
    for (let k = 1; k < meals.length; k++) if ((meals[k - 1].end ?? Infinity) > meals[k].start) throw new ClockError(`${label}The meals overlap.`, 400);
    return { id: old?.id ?? newId(), in: start, out, meals, ...(out === null && old?.alerted ? { alerted: old.alerted } : {}) };
  });
  next.sort((a, b) => a.in - b.in);
  for (let k = 1; k < next.length; k++) {
    const end = next[k - 1].out ?? Infinity;
    if (end > next[k].in && Math.floor(end / MIN) === Math.floor(next[k].in / MIN) && end < (next[k].out ?? Infinity)) next[k].in = end;
    if (end > next[k].in) throw new ClockError("The shifts overlap.", 400);
  }
  if (new Set(next.map((s) => s.id)).size !== next.length) throw new ClockError("Something went wrong. Reload and try again.", 400);

  // Don't run into another day either, including the last day of the week before or the first day of the week after.
  const others = [...Object.entries(w.days).flatMap(([d, x]) => (d === date ? [] : x.shifts)), ...nearby];
  for (const o of others)
    for (const s of next) {
      const oEnd = o.out ?? (now - o.in <= STALE_MS ? now : o.in + 1);
      if (Math.min(s.out ?? now, oEnd) - Math.max(s.in, o.in) >= MIN || (o.out === null && s.in <= o.in && (s.out ?? now) > o.in)) throw new ClockError(`That overlaps time already saved on ${dayOf(o.in)}.`, 400);
    }

  const before = shiftsText(day.shifts);
  const after = shiftsText(next);
  if (before === after) throw new ClockError("Nothing changed.", 400);
  const prev = day.shifts;
  day.shifts = next;
  // A job can't keep running once its shift is over.
  const closed: string[] = [];
  for (const j of day.jobs) {
    if (j.end !== null) continue;
    const began = jobBegan(j);
    const from = prev.find((s) => began >= s.in && began <= (s.out ?? now));
    const shift = next.find((s) => s.id === from?.id) ?? next.find((s) => began >= s.in && began <= (s.out ?? now));
    if (shift && shift.out === null) {
      // Still working: keep it running, and don't let it start before the corrected clock-in.
      if (j.enroute !== null) j.enroute = Math.max(j.enroute, shift.in);
      if (j.start !== null) j.start = Math.max(j.start, shift.in);
      continue;
    }
    j.end = Math.max(began, shift?.out ?? began);
    closed.push(`#${j.jobNumber}`);
  }
  addLog(w, { at: now, by, role: "office", date, what: `Changed time from ${before} to ${after}${closed.length ? `. Ended job ${closed.join(", ")}` : ""}`, reason: why });
  if (requestId) w.seen = [...w.seen, requestId].slice(-60);
  w.rev += 1;
}

export function closeFixRequest(w: Week, date: string, id: string, by: string, now: number): void {
  const r = w.days[date]?.requests.find((x) => x.id === id);
  if (!r) throw new ClockError("That request is gone. Reload the page.", 404);
  if (r.done) return;
  r.done = { at: now, by };
  addLog(w, { at: now, by, role: "office", date, what: `Marked a fix request done: ${r.text}` });
  w.rev += 1;
}
