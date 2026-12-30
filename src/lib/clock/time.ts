// Dates and times for the time clock. Everything is stored as UTC milliseconds and shown in Oklahoma (Central) time.
const TZ = "America/Chicago";
const dateFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const hmFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const clockFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });

export const MIN = 60_000;

/** "2026-12-30" in Central time. */
export const dayOf = (ms: number) => dateFmt.format(new Date(ms));
/** "06:52" (24-hour) in Central time. */
export const hm = (ms: number) => hmFmt.format(new Date(ms));
/** "6:52 AM" in Central time. */
export const clock = (ms: number) => clockFmt.format(new Date(ms));

export const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T12:00:00Z`)) && new Date(`${s}T12:00:00Z`).toISOString().slice(0, 10) === s;

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Hours behind UTC at that moment: 5 in summer, 6 in winter. */
export function centralOffset(ms: number): number {
  const wall = Date.parse(`${dayOf(ms)}T${hm(ms)}:00Z`);
  return Math.round((ms - wall) / (60 * MIN));
}

/** The Monday that starts the work week. */
export function weekStartOf(date: string): string {
  const dow = new Date(`${date}T12:00:00Z`).getUTCDay(); // 0 = Sunday
  return addDays(date, -((dow + 6) % 7));
}

/** Central wall-clock time to UTC milliseconds: none if it isn't a real time (including the hour skipped each March), two in the hour that repeats each November. */
export function centralTimes(date: string, time: string): number[] {
  if (!isDate(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return [];
  const naive = Date.parse(`${date}T${time}:00Z`);
  return [5, 6].map((offset) => naive + offset * 60 * MIN).filter((ms) => dayOf(ms) === date && hm(ms) === time);
}
export const fromCentral = (date: string, time: string): number | null => centralTimes(date, time)[0] ?? null;

/** 95 -> "1h 35m" */
export const hoursText = (min: number) => `${Math.floor(min / 60)}h ${String(Math.round(min % 60)).padStart(2, "0")}m`;
/** 95 -> "1.58" */
export const hoursDecimal = (min: number) => (min / 60).toFixed(2);
