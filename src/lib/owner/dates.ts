// Date ranges for the owner dashboard, always in Oklahoma time (America/Chicago).
export const TZ = "America/Chicago";

export type RangeKey = "today" | "yesterday" | "d7" | "d30" | "mtd" | "lastMonth" | "ytd" | "custom";

export const RANGE_LABELS: Record<RangeKey, string> = {
  today: "Today",
  yesterday: "Yesterday",
  d7: "Last 7 days",
  d30: "Last 30 days",
  mtd: "This month",
  lastMonth: "Last month",
  ytd: "This year",
  custom: "Custom",
};

export type YMD = { y: number; m: number; d: number }; // m is 1-12

/** Calendar date in Chicago for a moment in time. */
export function chicagoYmd(at: Date): YMD {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { y: get("year"), m: get("month"), d: get("day") };
}

/** Minutes Chicago is offset from UTC at a given instant (e.g. -360 or -300). */
function chicagoOffsetMinutes(at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - at.getTime()) / 60000);
}

/** The UTC instant of midnight in Chicago at the start of the given calendar day (handles DST). */
export function chicagoMidnight(ymd: YMD): Date {
  // Normalise overflow (e.g. day 0 or day 32) through Date.UTC first.
  const base = new Date(Date.UTC(ymd.y, ymd.m - 1, ymd.d));
  const guess = new Date(base.getTime() + 6 * 3600_000);
  const off = chicagoOffsetMinutes(guess);
  const result = new Date(base.getTime() - off * 60_000);
  // Re-check in case the guess landed on the other side of a DST change.
  const off2 = chicagoOffsetMinutes(result);
  return off2 === off ? result : new Date(base.getTime() - off2 * 60_000);
}

export function addDays(ymd: YMD, days: number): YMD {
  const dt = new Date(Date.UTC(ymd.y, ymd.m - 1, ymd.d + days));
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
}

export function ymdString(ymd: YMD): string {
  return `${ymd.y}-${String(ymd.m).padStart(2, "0")}-${String(ymd.d).padStart(2, "0")}`;
}

export function parseYmd(s: string | null | undefined): YMD | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? "");
  if (!m) return null;
  const ymd = { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
  const check = new Date(Date.UTC(ymd.y, ymd.m - 1, ymd.d));
  if (check.getUTCMonth() !== ymd.m - 1 || check.getUTCDate() !== ymd.d) return null;
  return ymd;
}

function daysBetween(a: YMD, b: YMD): number {
  return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400_000);
}

export type ResolvedRange = {
  key: RangeKey;
  label: string;
  /** First calendar day (inclusive) and last calendar day (inclusive), Chicago. */
  firstDay: string;
  lastDay: string;
  /** UTC instants: start inclusive, end exclusive. */
  start: string;
  end: string;
  days: number;
  /** The same-length period right before, for "vs previous" comparisons. */
  prevStart: string;
  prevEnd: string;
  prevLabel: string;
};

export function resolveRange(key: RangeKey, now = new Date(), from?: string | null, to?: string | null): ResolvedRange {
  const today = chicagoYmd(now);
  let first: YMD;
  let last: YMD;
  let prevFirst: YMD | null = null;
  let prevLast: YMD | null = null;
  let prevLabel = "previous period";

  switch (key) {
    case "today":
      first = last = today;
      prevLabel = "yesterday";
      break;
    case "yesterday":
      first = last = addDays(today, -1);
      prevLabel = "the day before";
      break;
    case "d7":
      first = addDays(today, -6);
      last = today;
      prevLabel = "the 7 days before";
      break;
    case "d30":
      first = addDays(today, -29);
      last = today;
      prevLabel = "the 30 days before";
      break;
    case "mtd": {
      first = { y: today.y, m: today.m, d: 1 };
      last = today;
      // Same days of last month (e.g. Nov 1-3 vs Dec 1-3).
      const pm = today.m === 1 ? { y: today.y - 1, m: 12 } : { y: today.y, m: today.m - 1 };
      const pmDays = new Date(Date.UTC(pm.y, pm.m, 0)).getUTCDate();
      prevFirst = { y: pm.y, m: pm.m, d: 1 };
      prevLast = { y: pm.y, m: pm.m, d: Math.min(today.d, pmDays) };
      prevLabel = "same days last month";
      break;
    }
    case "lastMonth": {
      const pm = today.m === 1 ? { y: today.y - 1, m: 12 } : { y: today.y, m: today.m - 1 };
      first = { y: pm.y, m: pm.m, d: 1 };
      last = { y: pm.y, m: pm.m, d: new Date(Date.UTC(pm.y, pm.m, 0)).getUTCDate() };
      const ppm = pm.m === 1 ? { y: pm.y - 1, m: 12 } : { y: pm.y, m: pm.m - 1 };
      prevFirst = { y: ppm.y, m: ppm.m, d: 1 };
      prevLast = { y: ppm.y, m: ppm.m, d: new Date(Date.UTC(ppm.y, ppm.m, 0)).getUTCDate() };
      prevLabel = "the month before";
      break;
    }
    case "ytd":
      first = { y: today.y, m: 1, d: 1 };
      last = today;
      prevFirst = { y: today.y - 1, m: 1, d: 1 };
      prevLast = { y: today.y - 1, m: today.m, d: today.d === 29 && today.m === 2 ? 28 : today.d };
      prevLabel = "same time last year";
      break;
    case "custom": {
      const f = parseYmd(from);
      const t = parseYmd(to);
      if (!f || !t) return resolveRange("d30", now);
      first = daysBetween(f, t) >= 0 ? f : t;
      last = daysBetween(f, t) >= 0 ? t : f;
      if (daysBetween(first, last) > 366) first = addDays(last, -366); // keep reports fast
      break;
    }
    default:
      return resolveRange("d30", now);
  }

  const days = daysBetween(first, last) + 1;
  if (!prevFirst || !prevLast) {
    prevLast = addDays(first, -1);
    prevFirst = addDays(prevLast, -(days - 1));
  }

  const label =
    key === "custom"
      ? `${fmtShort(first)} – ${fmtShort(last)}`
      : RANGE_LABELS[key];

  return {
    key,
    label,
    firstDay: ymdString(first),
    lastDay: ymdString(last),
    start: chicagoMidnight(first).toISOString(),
    end: chicagoMidnight(addDays(last, 1)).toISOString(),
    days,
    prevStart: chicagoMidnight(prevFirst).toISOString(),
    prevEnd: chicagoMidnight(addDays(prevLast, 1)).toISOString(),
    prevLabel,
  };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function fmtShort(ymd: YMD): string {
  return `${MONTHS[ymd.m - 1]} ${ymd.d}, ${ymd.y}`;
}

/** Chicago calendar day ("YYYY-MM-DD") for an ISO timestamp. */
export function chicagoDayOf(iso: string): string {
  return ymdString(chicagoYmd(new Date(iso)));
}

export type Bucket = { key: string; label: string };

/** Chart buckets for a range: days for short ranges, weeks (Mon start) for medium, months for long. */
export function bucketsFor(range: ResolvedRange): { unit: "day" | "week" | "month"; buckets: Bucket[] } {
  const first = parseYmd(range.firstDay)!;
  const last = parseYmd(range.lastDay)!;
  const unit = range.days <= 45 ? "day" : range.days <= 190 ? "week" : "month";
  const buckets: Bucket[] = [];
  if (unit === "day") {
    for (let d = first; daysBetween(d, last) >= 0; d = addDays(d, 1)) {
      buckets.push({ key: ymdString(d), label: `${MONTHS[d.m - 1]} ${d.d}` });
    }
  } else if (unit === "week") {
    let d = weekStart(first);
    while (daysBetween(d, last) >= 0) {
      buckets.push({ key: ymdString(d), label: `Wk of ${MONTHS[d.m - 1]} ${d.d}` });
      d = addDays(d, 7);
    }
  } else {
    let y = first.y;
    let m = first.m;
    while (y < last.y || (y === last.y && m <= last.m)) {
      buckets.push({ key: `${y}-${String(m).padStart(2, "0")}`, label: `${MONTHS[m - 1]} ${y}` });
      m += 1;
      if (m > 12) {
        m = 1;
        y += 1;
      }
    }
  }
  return { unit, buckets };
}

function weekStart(ymd: YMD): YMD {
  const dow = new Date(Date.UTC(ymd.y, ymd.m - 1, ymd.d)).getUTCDay(); // 0 Sun
  return addDays(ymd, -((dow + 6) % 7));
}

/** Which chart bucket an ISO timestamp falls in. */
export function bucketKeyOf(iso: string, unit: "day" | "week" | "month"): string {
  const ymd = chicagoYmd(new Date(iso));
  if (unit === "day") return ymdString(ymd);
  if (unit === "week") return ymdString(weekStart(ymd));
  return `${ymd.y}-${String(ymd.m).padStart(2, "0")}`;
}
