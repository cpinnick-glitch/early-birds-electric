// Saved time clock data (private storage, never in this public repo):
//   timeclock/settings.json              who is on the website clock
//   timeclock/<username>/<sunday>.json   one person's work week: shifts, meals, job times and every change
import { randomBytes } from "node:crypto";
import { readJson, updateJson } from "@/lib/blob";
import { listTechs } from "@/lib/tech/store";
import {
  ClockError, LONG_SHIFT_MIN, STALE_MS, activeShift, addFixRequest, applyAction, applyOfficeEdit, closeFixRequest, emptyWeek,
  type Action, type JobRef, type ShiftInput, type Week,
} from "./rules";
import { MIN, addDays, clock, dayOf, weekStartOf } from "./time";

export type Person = { name: string; stTechId?: number; on: boolean; changedAt: number; by: string };
export type Settings = { v: 1; people: Record<string, Person>; log: { at: number; by: string; what: string }[] };
const SETTINGS = "timeclock/settings.json";
const emptySettings = (): Settings => ({ v: 1, people: {}, log: [] });

function weekPath(username: string, weekStart: string): string {
  if (!/^[a-z0-9][a-z0-9.]{0,40}$/.test(username) || username.includes("..")) throw new ClockError("Unknown person.", 404);
  return `timeclock/${username}/${weekStart}.json`;
}

const personIn = (s: Settings, username: string): Person | undefined => (Object.hasOwn(s.people, username) ? s.people[username] : undefined);

export async function getSettings(): Promise<Settings> {
  return (await readJson<Settings>(SETTINGS))?.data ?? emptySettings();
}

export async function setClockOn(username: string, on: boolean, by: string): Promise<Settings> {
  const tech = (await listTechs(true)).find((t) => t.username === username);
  const { data } = await updateJson(SETTINGS, emptySettings, (s) => {
    const person = personIn(s, username);
    if (!/^[a-z0-9][a-z0-9.]{0,40}$/.test(username)) throw new ClockError("Unknown person.", 404);
    if (!tech && !person) throw new ClockError("Unknown person.", 404);
    const name = tech?.name ?? (person as Person).name;
    s.people[username] = { name, stTechId: tech?.stTechId ?? person?.stTechId, on, changedAt: Date.now(), by };
    s.log = [...s.log, { at: Date.now(), by, what: `Turned the website clock ${on ? "on" : "off"} for ${name}` }].slice(-300);
  });
  return data;
}

export async function getWeek(username: string, name: string, weekStart: string): Promise<Week> {
  return (await readJson<Week>(weekPath(username, weekStart)))?.data ?? emptyWeek(username, name, weekStart);
}

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Storage hasn't caught up with the last save yet. Worth looking again before refusing. */
class Behind extends ClockError {}
async function settled<T>(run: () => Promise<T>): Promise<T> {
  for (const wait of [700, 1600, 2000]) {
    try {
      return await run();
    } catch (err) {
      if (!(err instanceof Behind)) throw err;
      await pause(wait);
    }
  }
  return run();
}

/** `just` is a week that was saved a moment ago: newer than what a read might return, because storage can lag a second or two. */
export async function getClock(username: string, name: string, now = Date.now(), just?: Week) {
  const thisWeek = weekStartOf(dayOf(now));
  const load = async (start: string) => (just?.weekStart === start ? just : getWeek(username, name, start));
  const [settings, week, last] = await Promise.all([getSettings(), load(thisWeek), load(addDays(thisWeek, -7))]);
  // Last week matters when a Sunday-night shift is still running.
  const running = [week, last].find((w) => activeShift(w, now));
  const forgotten = [week, last].flatMap((w) =>
    Object.entries(w.days).flatMap(([date, d]) => d.shifts.filter((s) => s.out === null && now - s.in > STALE_MS).map((s) => ({ date, in: s.in, asked: d.requests.some((r) => !r.done) }))),
  );
  return { on: personIn(settings, username)?.on ?? false, week, last, active: running ? activeShift(running, now) : null, forgotten };
}

/** Saves one tap and returns the week it went into. */
export async function punch(tech: { username: string; name: string }, action: Action, requestId: string, job?: JobRef): Promise<Week> {
  const now = Date.now();
  // If a tap looks wrong, look again before refusing: the last tap may not be readable yet.
  for (const wait of [0, 700, 1600, 0]) {
    if (wait) await pause(wait);
    const lastTry = wait === 0 && Date.now() - now > 1000;
    const { on, week, last, active } = await getClock(tech.username, tech.name, now);
    const saved = [week, last].find((w) => w.seen.includes(requestId));
    if (saved) return saved;
    try {
      // Turning someone's clock off never traps them on the clock: they can still finish what's running.
      if (!on && !active) throw new ClockError("The website clock isn't turned on for you. Use ServiceTitan.", 403);
      if (action === "in" && active) throw new ClockError(`You're already clocked in since ${clock(active.shift.in)}.`);
      const weekStart = active ? weekStartOf(active.date) : week.weekStart;
      const { data } = await updateJson(weekPath(tech.username, weekStart), () => emptyWeek(tech.username, tech.name, weekStart), (w) => applyAction(w, action, now, requestId, job));
      return data;
    } catch (err) {
      if (!(err instanceof ClockError) || err.status !== 409 || lastTry) throw err;
    }
  }
  throw new ClockError("That didn't save. Try again.");
}

export async function askForFix(tech: { username: string; name: string }, date: string, text: string, requestId: string): Promise<Week> {
  if (!personIn(await getSettings(), tech.username)) throw new ClockError("The website clock isn't turned on for you. Use ServiceTitan.", 403);
  const weekStart = weekStartOf(date);
  const { data } = await updateJson(weekPath(tech.username, weekStart), () => emptyWeek(tech.username, tech.name, weekStart), (w) => addFixRequest(w, date, text, Date.now(), requestId));
  return data;
}

/** Everyone who has ever been on the clock, so removing a login never hides hours that still have to be paid. */
export async function getTimesheets(weekStarts: string[]): Promise<{ people: { username: string; name: string; on: boolean; changedAt: number; hasLogin: boolean; weeks: Week[] }[] }> {
  const [settings, techs] = await Promise.all([getSettings(), listTechs(true)]);
  const names = new Map<string, string>();
  for (const [u, p] of Object.entries(settings.people)) names.set(u, p.name);
  for (const t of techs) if (t.stTechId > 0) names.set(t.username, t.name);
  const people = await Promise.all(
    [...names].map(async ([username, name]) => ({
      username,
      name,
      on: personIn(settings, username)?.on ?? false,
      changedAt: personIn(settings, username)?.changedAt ?? 0,
      hasLogin: techs.some((t) => t.username === username),
      weeks: personIn(settings, username) ? await Promise.all(weekStarts.map((w) => getWeek(username, name, w))) : weekStarts.map((w) => emptyWeek(username, name, w)),
    })),
  );
  return { people: people.sort((a, b) => a.name.localeCompare(b.name)) };
}

/** Usernames that already hold hours, so a new hire with the same name never lands on someone else's timesheet. */
export async function usernamesWithHours(exceptStTechId: number): Promise<string[]> {
  return Object.entries((await getSettings()).people).filter(([, p]) => p.stTechId !== exceptStTechId).map(([u]) => u);
}

async function officeUpdate(username: string, date: string, change: (w: Week) => void): Promise<Week> {
  const person = personIn(await getSettings(), username);
  if (!person) throw new Behind("Turn the website clock on for this person first.", 404);
  const weekStart = weekStartOf(date);
  return (await updateJson(weekPath(username, weekStart), () => emptyWeek(username, person.name, weekStart), change)).data;
}

export async function editDay(username: string, date: string, rev: number, shifts: ShiftInput[], reason: string, by: string, requestId: string): Promise<Week> {
  const weekStart = weekStartOf(date);
  const around = await Promise.all([-7, 7].map((d) => getWeek(username, "", addDays(weekStart, d))));
  const nearby = around.flatMap((w) => Object.values(w.days).flatMap((d) => d.shifts));
  return settled(() => officeUpdate(username, date, (w) => {
    if (w.seen.includes(requestId)) return;
    if (w.rev !== rev) throw new (w.rev < rev ? Behind : ClockError)("This time changed since you opened it, so nothing was saved. Check it, then tap Fix time again.");
    applyOfficeEdit(w, date, shifts, reason, by, Date.now(), () => `office-${randomBytes(8).toString("hex")}`, nearby, requestId);
  }));
}

export async function finishRequest(username: string, date: string, id: string, by: string): Promise<Week> {
  return officeUpdate(username, date, (w) => closeFixRequest(w, date, id, by, Date.now()));
}

export type LongShift = { username: string; name: string; weekStart: string; date: string; id: string; in: number };

/** Shifts still open after 12 hours that the office hasn't been emailed about yet. */
export async function longOpenShifts(now = Date.now()): Promise<LongShift[]> {
  const week = weekStartOf(dayOf(now));
  const { people } = await getTimesheets([week, addDays(week, -7)]);
  return people.flatMap((p) =>
    p.weeks.flatMap((w) =>
      Object.entries(w.days).flatMap(([date, d]) =>
        d.shifts.filter((s) => s.out === null && !s.alerted && now - s.in >= LONG_SHIFT_MIN * MIN).map((s) => ({ username: p.username, name: p.name, weekStart: w.weekStart, date, id: s.id, in: s.in })),
      ),
    ),
  );
}

/** Remembers that the office was told. The hours don't change, so an open "Fix time" window can still save. */
export async function markAlerted(x: LongShift): Promise<void> {
  await updateJson(weekPath(x.username, x.weekStart), () => emptyWeek(x.username, x.name, x.weekStart), (w) => {
    const s = w.days[x.date]?.shifts.find((q) => q.id === x.id);
    if (s) s.alerted = Date.now();
  });
}

/** Open fix requests from the last five weeks whose email to the office hasn't gone out. */
export async function unsentRequests(now = Date.now()): Promise<{ username: string; name: string; email?: string; date: string; id: string; text: string }[]> {
  const week = weekStartOf(dayOf(now));
  const [{ people }, techs] = await Promise.all([getTimesheets([0, 1, 2, 3, 4, 5].map((n) => addDays(week, -7 * n))), listTechs(true)]);
  return people.flatMap((p) =>
    p.weeks.flatMap((w) =>
      Object.entries(w.days).flatMap(([date, d]) =>
        d.requests.filter((r) => !r.done && !r.emailed).map((r) => ({ username: p.username, name: p.name, email: techs.find((t) => t.username === p.username)?.email, date, id: r.id, text: r.text })),
      ),
    ),
  );
}

export async function markRequestEmailed(username: string, date: string, id: string): Promise<void> {
  const weekStart = weekStartOf(date);
  await updateJson(weekPath(username, weekStart), () => emptyWeek(username, "", weekStart), (w) => {
    const r = w.days[date]?.requests.find((x) => x.id === id);
    if (!r) throw new Error("storage hasn't caught up");
    r.emailed = Date.now();
  });
}
