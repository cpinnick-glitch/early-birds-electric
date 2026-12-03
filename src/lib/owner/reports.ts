// Live ServiceTitan reports for the owner dashboard. Server-only (uses the ST credentials).
// Every section is fetched independently: if ServiceTitan refuses one (missing permission,
// outage), that section shows a plain-English message and the rest of the dashboard still works.
import { isServiceTitanConfigured, stFetch } from "@/lib/servicetitan";
import { addDays, bucketKeyOf, bucketsFor, chicagoMidnight, chicagoYmd, type ResolvedRange } from "@/lib/owner/dates";

/** Open estimates older than this are treated as dead and left out of the totals. */
export const OPEN_ESTIMATE_DAYS = 120;

// ---------------- helpers ----------------

type Page<T> = { data?: T[]; hasMore?: boolean; totalCount?: number | null };

async function fetchAll<T>(path: string, params: Record<string, string>, maxPages = 15, pageSize = 200): Promise<T[]> {
  const out: T[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const qs = new URLSearchParams({ ...params, page: String(page), pageSize: String(pageSize) });
    const res = await stFetch<Page<T>>(`${path}?${qs}`);
    out.push(...(res.data ?? []));
    if (!res.hasMore) break;
  }
  return out;
}

function num(v: unknown): number {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v.replace(/[$,]/g, "")) : NaN;
  return Number.isFinite(n) ? n : 0;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function stripHtml(s: unknown, max = 220): string {
  if (typeof s !== "string") return "";
  const text = s
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(div|p|li)>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function friendlyError(section: string, err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/\(403\)/.test(msg)) {
    return `ServiceTitan didn't give the website permission to read ${section}. In ServiceTitan: Settings → Integrations → API Application Access → edit the website app and turn on read access for ${section}.`;
  }
  if (/\(401\)|auth failed/i.test(msg)) return "ServiceTitan login for the website failed. The API keys may have been changed.";
  if (/\(409\)/.test(msg)) return `${section} isn't turned on in your ServiceTitan account.`;
  if (/\(429\)/.test(msg)) return "ServiceTitan is busy (too many requests). Hit Refresh in a minute.";
  console.error(`[owner] ${section} failed:`, msg);
  return `Couldn't load ${section} from ServiceTitan right now. Hit Refresh to try again.`;
}

export type Section<T> = { ok: true; data: T } | { ok: false; error: string };

async function section<T>(name: string, fn: () => Promise<T>): Promise<Section<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (err) {
    return { ok: false, error: friendlyError(name, err) };
  }
}

// ---------------- reference data (cached 1 hour) ----------------

type RefData = {
  jobTypes: Map<number, string>;
  campaigns: Map<number, string>;
  businessUnits: Map<number, string>;
};
let refCache: { at: number; data: RefData } | null = null;

async function getRefData(): Promise<RefData> {
  if (refCache && Date.now() - refCache.at < 3600_000) return refCache.data;
  const [jt, cp, bu] = await Promise.all([
    fetchAll<{ id: number; name: string }>(`/jpm/v2/tenant/{tenant}/job-types`, { active: "Any" }, 5, 500).catch(() => []),
    fetchAll<{ id: number; name: string }>(`/marketing/v2/tenant/{tenant}/campaigns`, { active: "Any" }, 5, 500).catch(() => []),
    fetchAll<{ id: number; name: string }>(`/settings/v2/tenant/{tenant}/business-units`, { active: "Any" }, 5, 500).catch(() => []),
  ]);
  const data: RefData = {
    jobTypes: new Map(jt.map((x) => [x.id, x.name])),
    campaigns: new Map(cp.map((x) => [x.id, x.name])),
    businessUnits: new Map(bu.map((x) => [x.id, x.name])),
  };
  // Only cache when we actually got names back.
  if (data.jobTypes.size || data.campaigns.size) refCache = { at: Date.now(), data };
  return data;
}

async function lookupCustomers(ids: number[]): Promise<Map<number, string>> {
  const unique = [...new Set(ids.filter((id) => id > 0))].slice(0, 200);
  const map = new Map<number, string>();
  const chunks: number[][] = [];
  for (let i = 0; i < unique.length; i += 50) chunks.push(unique.slice(i, i + 50));
  await Promise.all(
    chunks.map(async (chunk) => {
      try {
        const res = await stFetch<Page<{ id: number; name: string }>>(
          `/crm/v2/tenant/{tenant}/customers?ids=${chunk.join(",")}&active=Any&pageSize=50`,
        );
        for (const c of res.data ?? []) map.set(c.id, c.name);
      } catch {
        /* names are nice-to-have */
      }
    }),
  );
  return map;
}

async function lookupLocations(ids: number[]): Promise<Map<number, { city: string; street: string }>> {
  const unique = [...new Set(ids.filter((id) => id > 0))].slice(0, 200);
  const map = new Map<number, { city: string; street: string }>();
  const chunks: number[][] = [];
  for (let i = 0; i < unique.length; i += 50) chunks.push(unique.slice(i, i + 50));
  await Promise.all(
    chunks.map(async (chunk) => {
      try {
        const res = await stFetch<Page<{ id: number; address?: { city?: string; street?: string } }>>(
          `/crm/v2/tenant/{tenant}/locations?ids=${chunk.join(",")}&active=Any&pageSize=50`,
        );
        for (const l of res.data ?? []) map.set(l.id, { city: l.address?.city ?? "", street: l.address?.street ?? "" });
      } catch {
        /* cities are nice-to-have */
      }
    }),
  );
  return map;
}

// ---------------- raw ServiceTitan shapes (only fields we use) ----------------

type StJob = {
  id: number;
  jobNumber?: string;
  customerId: number;
  locationId?: number;
  businessUnitId?: number;
  jobTypeId?: number;
  campaignId?: number;
  jobStatus?: string;
  createdOn: string;
  completedOn?: string | null;
  total?: number;
  noCharge?: boolean;
  summary?: string;
  bookingId?: number | null;
};

type StCall = {
  id?: number;
  jobNumber?: string | null;
  leadCall?: {
    id: number;
    receivedOn?: string;
    createdOn?: string;
    duration?: string;
    from?: string;
    to?: string;
    direction?: string;
    callType?: string | null;
    reason?: { name?: string } | null;
    campaign?: { id?: number; name?: string } | null;
    customer?: { id?: number; name?: string } | null;
    agent?: { name?: string } | null;
  };
};

type StBooking = {
  id: number;
  source?: string;
  createdOn: string;
  name?: string;
  summary?: string;
  status?: string;
  campaignId?: number | null;
  jobId?: number | null;
  address?: { city?: string; street?: string } | null;
  isFirstTimeClient?: boolean;
  start?: string | null;
};

type StEstimate = {
  id: number;
  jobId?: number | null;
  jobNumber?: string | null;
  name?: string;
  summary?: string;
  status?: { value?: number; name?: string } | string | null;
  subtotal?: number;
  tax?: number;
  customerId?: number;
  locationId?: number;
  createdOn: string;
  soldOn?: string | null;
  active?: boolean;
};

type StInvoice = {
  id: number;
  referenceNumber?: string;
  invoiceDate?: string;
  dueDate?: string | null;
  total?: string | number;
  balance?: string | number;
  customer?: { id?: number; name?: string } | null;
  job?: { id?: number; number?: string; type?: string } | null;
  active?: boolean;
};

type StAppointment = {
  id: number;
  jobId: number;
  appointmentNumber?: string;
  start: string;
  end?: string;
  arrivalWindowStart?: string | null;
  arrivalWindowEnd?: string | null;
  status?: string;
};

function estimateStatus(e: StEstimate): string {
  if (!e.status) return "";
  return typeof e.status === "string" ? e.status : e.status.name ?? "";
}

function durationSeconds(d?: string): number {
  // "00:01:23" or "1.02:03:04"
  if (!d) return 0;
  const m = /^(?:(\d+)\.)?(\d+):(\d+):(\d+)/.exec(d);
  if (!m) return 0;
  return Number(m[1] ?? 0) * 86400 + Number(m[2]) * 3600 + Number(m[3]) * 60 + Number(m[4]);
}

// ---------------- the report ----------------

export type CampaignRow = {
  name: string;
  calls: number;
  bookedCalls: number;
  webBookings: number;
  jobsBooked: number;
  jobsCompleted: number;
  revenue: number;
};

export type JobTypeRow = { name: string; booked: number; completed: number; revenue: number; avgTicket: number };

export type ScheduleAppt = {
  start: string;
  arrivalStart: string | null;
  arrivalEnd: string | null;
  status: string;
  techs: string[];
  customer: string;
  city: string;
  type: string;
  jobNumber: string;
  summary: string;
};
export type ScheduleDay = { day: string; appointments: ScheduleAppt[] };

export type Report = {
  generatedAt: string;
  configured: boolean;
  range: ResolvedRange;
  kpis: Section<{
    revenue: number;
    prevRevenue: number;
    jobsCompleted: number;
    prevJobsCompleted: number;
    avgTicket: number;
    prevAvgTicket: number;
    jobsBooked: number;
    prevJobsBooked: number;
    jobsCanceled: number;
    newCustomers: number;
  }>;
  chart: Section<{ unit: "day" | "week" | "month"; points: { key: string; label: string; revenue: number; jobsBooked: number; jobsCompleted: number; calls: number }[] }>;
  calls: Section<{
    total: number;
    inbound: number;
    booked: number;
    unbooked: number;
    missed: number;
    prevInbound: number;
    avgSeconds: number;
    recent: { at: string; from: string; direction: string; type: string; seconds: number; campaign: string; customer: string; reason: string; jobNumber: string }[];
    needsCallback: { at: string; from: string; type: string; seconds: number; campaign: string }[];
  }>;
  sources: Section<CampaignRow[]>;
  jobTypes: Section<JobTypeRow[]>;
  businessUnits: Section<{ name: string; completed: number; revenue: number }[]>;
  recentJobs: Section<{ number: string; createdOn: string; completedOn: string | null; status: string; customer: string; city: string; type: string; campaign: string; total: number; summary: string }[]>;
  bookings: Section<{ total: number; pending: number; converted: number; dismissed: number; rows: { createdOn: string; name: string; city: string; summary: string; status: string; campaign: string; firstTime: boolean; requested: string | null }[] }>;
  estimates: Section<{ openCount: number; openValue: number; soldCount: number; soldValue: number; createdCount: number; createdValue: number; open: { name: string; customer: string; createdOn: string; ageDays: number; value: number; jobNumber: string; summary: string }[] }>;
  receivables: Section<{ count: number; balance: number; over30: number; over60: number; rows: { number: string; customer: string; invoiceDate: string; dueDate: string | null; daysOld: number; total: number; balance: number; jobNumber: string }[] }>;
  schedule: Section<{ days: ScheduleDay[]; unassigned: number }>;
};

const NOT_CONFIGURED: Section<never> = { ok: false, error: "ServiceTitan isn't connected to the website." };

export async function buildReport(range: ResolvedRange): Promise<Report> {
  const generatedAt = new Date().toISOString();
  if (!isServiceTitanConfigured()) {
    return {
      generatedAt,
      configured: false,
      range,
      kpis: NOT_CONFIGURED,
      chart: NOT_CONFIGURED,
      calls: NOT_CONFIGURED,
      sources: NOT_CONFIGURED,
      jobTypes: NOT_CONFIGURED,
      businessUnits: NOT_CONFIGURED,
      recentJobs: NOT_CONFIGURED,
      bookings: NOT_CONFIGURED,
      estimates: NOT_CONFIGURED,
      receivables: NOT_CONFIGURED,
      schedule: NOT_CONFIGURED,
    };
  }

  const ref = await getRefData().catch(() => ({ jobTypes: new Map(), campaigns: new Map(), businessUnits: new Map() }) as RefData);
  const campaignName = (id?: number | null) => (id ? ref.campaigns.get(id) ?? `Campaign ${id}` : "No campaign");
  const jobTypeName = (id?: number | null) => (id ? ref.jobTypes.get(id) ?? `Job type ${id}` : "No job type");

  // ---- raw pulls, all in parallel ----
  const now = new Date();
  const scheduleStart = chicagoMidnight(chicagoYmd(now));
  const scheduleEnd = chicagoMidnight(addDays(chicagoYmd(now), 7));
  const estimatesSince = new Date(now.getTime() - OPEN_ESTIMATE_DAYS * 86400_000).toISOString();
  const arSince = new Date(now.getTime() - 365 * 86400_000).toISOString();

  const [createdRes, completedRes, prevCreatedRes, prevCompletedRes, callsRes, prevCallsRes, bookingsRes, openEstRes, soldEstRes, createdEstRes, invoicesRes, apptRes] =
    await Promise.all([
      section("jobs", () => fetchAll<StJob>(`/jpm/v2/tenant/{tenant}/jobs`, { createdOnOrAfter: range.start, createdBefore: range.end })),
      section("jobs", () =>
        fetchAll<StJob>(`/jpm/v2/tenant/{tenant}/jobs`, { jobStatus: "Completed", completedOnOrAfter: range.start, completedBefore: range.end }),
      ),
      section("jobs", () => fetchAll<StJob>(`/jpm/v2/tenant/{tenant}/jobs`, { createdOnOrAfter: range.prevStart, createdBefore: range.prevEnd })),
      section("jobs", () =>
        fetchAll<StJob>(`/jpm/v2/tenant/{tenant}/jobs`, { jobStatus: "Completed", completedOnOrAfter: range.prevStart, completedBefore: range.prevEnd }),
      ),
      section("calls", () => fetchAll<StCall>(`/telecom/v2/tenant/{tenant}/calls`, { createdOnOrAfter: range.start, createdBefore: range.end })),
      section("calls", () => fetchAll<StCall>(`/telecom/v2/tenant/{tenant}/calls`, { createdOnOrAfter: range.prevStart, createdBefore: range.prevEnd })),
      section("bookings", () => fetchAll<StBooking>(`/crm/v2/tenant/{tenant}/bookings`, { createdOnOrAfter: range.start, createdBefore: range.end })),
      section("estimates", () => fetchAll<StEstimate>(`/sales/v2/tenant/{tenant}/estimates`, { status: "Open", active: "True", createdOnOrAfter: estimatesSince }, 10)),
      section("estimates", () => fetchAll<StEstimate>(`/sales/v2/tenant/{tenant}/estimates`, { soldAfter: range.start, soldBefore: range.end }, 10)),
      section("estimates", () => fetchAll<StEstimate>(`/sales/v2/tenant/{tenant}/estimates`, { createdOnOrAfter: range.start, createdBefore: range.end }, 10)),
      section("invoices", () => fetchAll<StInvoice>(`/accounting/v2/tenant/{tenant}/invoices`, { createdOnOrAfter: arSince }, 20)),
      section("appointments", () =>
        fetchAll<StAppointment>(`/jpm/v2/tenant/{tenant}/appointments`, { startsOnOrAfter: scheduleStart.toISOString(), startsBefore: scheduleEnd.toISOString() }, 5),
      ),
    ]);

  // ---- KPIs ----
  const billable = (j: StJob) => !j.noCharge;
  const kpis: Report["kpis"] =
    completedRes.ok && createdRes.ok
      ? (() => {
          const done = completedRes.data.filter(billable);
          const prevDone = prevCompletedRes.ok ? prevCompletedRes.data.filter(billable) : [];
          const revenue = done.reduce((s, j) => s + num(j.total), 0);
          const prevRevenue = prevDone.reduce((s, j) => s + num(j.total), 0);
          const paid = done.filter((j) => num(j.total) > 0);
          const prevPaid = prevDone.filter((j) => num(j.total) > 0);
          return {
            ok: true as const,
            data: {
              revenue: round2(revenue),
              prevRevenue: round2(prevRevenue),
              jobsCompleted: completedRes.data.length,
              prevJobsCompleted: prevCompletedRes.ok ? prevCompletedRes.data.length : 0,
              avgTicket: paid.length ? round2(paid.reduce((s, j) => s + num(j.total), 0) / paid.length) : 0,
              prevAvgTicket: prevPaid.length ? round2(prevPaid.reduce((s, j) => s + num(j.total), 0) / prevPaid.length) : 0,
              jobsBooked: createdRes.data.filter((j) => j.jobStatus !== "Canceled").length,
              prevJobsBooked: prevCreatedRes.ok ? prevCreatedRes.data.filter((j) => j.jobStatus !== "Canceled").length : 0,
              jobsCanceled: createdRes.data.filter((j) => j.jobStatus === "Canceled").length,
              newCustomers: 0, // filled below from bookings when available
            },
          };
        })()
      : { ok: false, error: !completedRes.ok ? completedRes.error : (createdRes as { ok: false; error: string }).error };

  // ---- calls ----
  const callRows = callsRes.ok ? callsRes.data.filter((c) => c.leadCall) : [];
  const isMissed = (t?: string | null) => t === "Abandoned" || t === "Unbooked";
  const calls: Report["calls"] = callsRes.ok
    ? (() => {
        const inbound = callRows.filter((c) => (c.leadCall!.direction ?? "Inbound") === "Inbound");
        const prevInbound = prevCallsRes.ok
          ? prevCallsRes.data.filter((c) => c.leadCall && (c.leadCall.direction ?? "Inbound") === "Inbound").length
          : 0;
        const secs = inbound.map((c) => durationSeconds(c.leadCall!.duration)).filter((s) => s > 0);
        const sorted = [...callRows].sort((a, b) => (b.leadCall!.receivedOn ?? "").localeCompare(a.leadCall!.receivedOn ?? ""));
        // Inbound callers that weren't booked, minus anyone who was clearly taken care of:
        // a later booked call, a later call back out to that number, or a job booked for that customer.
        const digits = (v?: string) => (v ?? "").replace(/\D/g, "").slice(-10);
        const callAt = (c: StCall) => c.leadCall!.receivedOn ?? c.leadCall!.createdOn ?? "";
        const handledAfter = new Map<string, string>(); // number -> latest booked-inbound or outbound time
        for (const c of callRows) {
          const lc = c.leadCall!;
          const out = lc.direction === "Outbound";
          const n = out ? digits(lc.to) : digits(lc.from);
          if (!n || !(out || lc.callType === "Booked")) continue;
          const at = callAt(c);
          if ((handledAfter.get(n) ?? "") < at) handledAfter.set(n, at);
        }
        const customersWithJobs = new Set(createdRes.ok ? createdRes.data.map((j) => j.customerId) : []);
        const seen = new Set<string>();
        const needsCallback = sorted
          .filter((c) => (c.leadCall!.direction ?? "Inbound") === "Inbound" && isMissed(c.leadCall!.callType))
          .filter((c) => {
            const n = digits(c.leadCall!.from);
            if (!n || seen.has(n)) return false;
            seen.add(n);
            if ((handledAfter.get(n) ?? "") >= callAt(c)) return false;
            const custId = c.leadCall!.customer?.id;
            if (custId && customersWithJobs.has(custId)) return false;
            return true;
          })
          .slice(0, 25)
          .map((c) => ({
            at: c.leadCall!.receivedOn ?? c.leadCall!.createdOn ?? "",
            from: c.leadCall!.from ?? "",
            type: c.leadCall!.callType ?? "",
            seconds: durationSeconds(c.leadCall!.duration),
            campaign: c.leadCall!.campaign?.name ?? "",
          }));
        return {
          ok: true as const,
          data: {
            total: callRows.length,
            inbound: inbound.length,
            booked: inbound.filter((c) => c.leadCall!.callType === "Booked").length,
            unbooked: inbound.filter((c) => c.leadCall!.callType === "Unbooked").length,
            missed: inbound.filter((c) => c.leadCall!.callType === "Abandoned").length,
            prevInbound,
            avgSeconds: secs.length ? Math.round(secs.reduce((s, x) => s + x, 0) / secs.length) : 0,
            recent: sorted.slice(0, 40).map((c) => ({
              at: c.leadCall!.receivedOn ?? c.leadCall!.createdOn ?? "",
              from: c.leadCall!.from ?? "",
              direction: c.leadCall!.direction ?? "",
              type: c.leadCall!.callType ?? "",
              seconds: durationSeconds(c.leadCall!.duration),
              campaign: c.leadCall!.campaign?.name ?? "",
              customer: c.leadCall!.customer?.name ?? "",
              reason: c.leadCall!.reason?.name ?? "",
              jobNumber: c.jobNumber ?? "",
            })),
            needsCallback,
          },
        };
      })()
    : { ok: false, error: callsRes.error };

  // ---- chart ----
  const { unit, buckets } = bucketsFor(range);
  const chart: Report["chart"] =
    completedRes.ok && createdRes.ok
      ? (() => {
          const pts = new Map(buckets.map((b) => [b.key, { ...b, revenue: 0, jobsBooked: 0, jobsCompleted: 0, calls: 0 }]));
          for (const j of completedRes.data) {
            if (!j.completedOn) continue;
            const p = pts.get(bucketKeyOf(j.completedOn, unit));
            if (p) {
              p.jobsCompleted += 1;
              if (!j.noCharge) p.revenue += num(j.total);
            }
          }
          for (const j of createdRes.data) {
            if (j.jobStatus === "Canceled") continue;
            const p = pts.get(bucketKeyOf(j.createdOn, unit));
            if (p) p.jobsBooked += 1;
          }
          for (const c of callRows) {
            if ((c.leadCall!.direction ?? "Inbound") !== "Inbound") continue;
            const at = c.leadCall!.receivedOn ?? c.leadCall!.createdOn;
            const p = at ? pts.get(bucketKeyOf(at, unit)) : undefined;
            if (p) p.calls += 1;
          }
          return { ok: true as const, data: { unit, points: [...pts.values()].map((p) => ({ ...p, revenue: round2(p.revenue) })) } };
        })()
      : { ok: false, error: !completedRes.ok ? completedRes.error : (createdRes as { ok: false; error: string }).error };

  // ---- bookings (online + other booking providers) ----
  const bookings: Report["bookings"] = bookingsRes.ok
    ? {
        ok: true,
        data: {
          total: bookingsRes.data.length,
          pending: bookingsRes.data.filter((b) => (b.status ?? "") === "Pending").length,
          converted: bookingsRes.data.filter((b) => (b.status ?? "") === "Converted").length,
          dismissed: bookingsRes.data.filter((b) => (b.status ?? "") === "Dismissed").length,
          rows: [...bookingsRes.data]
            .sort((a, b) => b.createdOn.localeCompare(a.createdOn))
            .slice(0, 40)
            .map((b) => ({
              createdOn: b.createdOn,
              name: b.name ?? "",
              city: b.address?.city ?? "",
              summary: stripHtml(b.summary, 260),
              status: b.status ?? "",
              campaign: b.campaignId ? campaignName(b.campaignId) : "",
              firstTime: !!b.isFirstTimeClient,
              requested: b.start && !b.start.startsWith("0001") ? b.start : null,
            })),
        },
      }
    : { ok: false, error: bookingsRes.error };
  if (kpis.ok && bookingsRes.ok) kpis.data.newCustomers = bookingsRes.data.filter((b) => b.isFirstTimeClient).length;

  // ---- lead sources (campaigns) ----
  const sources: Report["sources"] = createdRes.ok
    ? (() => {
        const rows = new Map<string, CampaignRow>();
        const row = (name: string) => {
          let r = rows.get(name);
          if (!r) {
            r = { name, calls: 0, bookedCalls: 0, webBookings: 0, jobsBooked: 0, jobsCompleted: 0, revenue: 0 };
            rows.set(name, r);
          }
          return r;
        };
        for (const j of createdRes.data) if (j.jobStatus !== "Canceled") row(campaignName(j.campaignId)).jobsBooked += 1;
        if (completedRes.ok)
          for (const j of completedRes.data) {
            const r = row(campaignName(j.campaignId));
            r.jobsCompleted += 1;
            if (!j.noCharge) r.revenue += num(j.total);
          }
        for (const c of callRows) {
          if ((c.leadCall!.direction ?? "Inbound") !== "Inbound") continue;
          const r = row(c.leadCall!.campaign?.name || campaignName(c.leadCall!.campaign?.id));
          r.calls += 1;
          if (c.leadCall!.callType === "Booked") r.bookedCalls += 1;
        }
        if (bookingsRes.ok) for (const b of bookingsRes.data) row(campaignName(b.campaignId)).webBookings += 1;
        return {
          ok: true as const,
          data: [...rows.values()]
            .map((r) => ({ ...r, revenue: round2(r.revenue) }))
            .sort((a, b) => b.revenue - a.revenue || b.jobsBooked - a.jobsBooked || b.calls - a.calls),
        };
      })()
    : { ok: false, error: createdRes.error };

  // ---- job types / service types ----
  const jobTypes: Report["jobTypes"] = createdRes.ok
    ? (() => {
        const rows = new Map<string, { name: string; booked: number; completed: number; revenue: number; paid: number }>();
        const row = (name: string) => {
          let r = rows.get(name);
          if (!r) {
            r = { name, booked: 0, completed: 0, revenue: 0, paid: 0 };
            rows.set(name, r);
          }
          return r;
        };
        for (const j of createdRes.data) if (j.jobStatus !== "Canceled") row(jobTypeName(j.jobTypeId)).booked += 1;
        if (completedRes.ok)
          for (const j of completedRes.data) {
            const r = row(jobTypeName(j.jobTypeId));
            r.completed += 1;
            if (!j.noCharge && num(j.total) > 0) {
              r.revenue += num(j.total);
              r.paid += 1;
            }
          }
        return {
          ok: true as const,
          data: [...rows.values()]
            .map((r) => ({ name: r.name, booked: r.booked, completed: r.completed, revenue: round2(r.revenue), avgTicket: r.paid ? round2(r.revenue / r.paid) : 0 }))
            .sort((a, b) => b.revenue - a.revenue || b.booked - a.booked),
        };
      })()
    : { ok: false, error: createdRes.error };

  const businessUnits: Report["businessUnits"] = completedRes.ok
    ? (() => {
        const rows = new Map<string, { name: string; completed: number; revenue: number }>();
        for (const j of completedRes.data) {
          const name = j.businessUnitId ? ref.businessUnits.get(j.businessUnitId) ?? `Business unit ${j.businessUnitId}` : "None";
          const r = rows.get(name) ?? { name, completed: 0, revenue: 0 };
          r.completed += 1;
          if (!j.noCharge) r.revenue += num(j.total);
          rows.set(name, r);
        }
        return { ok: true as const, data: [...rows.values()].map((r) => ({ ...r, revenue: round2(r.revenue) })).sort((a, b) => b.revenue - a.revenue) };
      })()
    : { ok: false, error: completedRes.error };

  // ---- estimates ----
  const estimateValue = (e: StEstimate) => num(e.subtotal);
  const openEstimates = openEstRes.ok ? openEstRes.data.filter((e) => e.active !== false && estimateStatus(e) !== "Dismissed") : [];

  // ---- receivables ----
  const unpaid = invoicesRes.ok
    ? invoicesRes.data.filter((i) => i.active !== false && num(i.balance) > 0.009)
    : [];

  // ---- upcoming schedule: need jobs + assignments for the appointments ----
  const appts = apptRes.ok ? apptRes.data.filter((a) => a.status !== "Canceled") : [];
  const apptJobIds = [...new Set(appts.map((a) => a.jobId))];
  const [apptJobs, assignments] = await Promise.all([
    (async () => {
      const map = new Map<number, StJob>();
      for (let i = 0; i < apptJobIds.length; i += 50) {
        try {
          const res = await stFetch<Page<StJob>>(`/jpm/v2/tenant/{tenant}/jobs?ids=${apptJobIds.slice(i, i + 50).join(",")}&pageSize=50`);
          for (const j of res.data ?? []) map.set(j.id, j);
        } catch {
          /* fall back to blanks */
        }
      }
      return map;
    })(),
    (async () => {
      const map = new Map<number, string[]>();
      const ids = appts.map((a) => a.id);
      for (let i = 0; i < ids.length; i += 50) {
        try {
          const res = await stFetch<Page<{ appointmentId: number; technicianName?: string; active?: boolean }>>(
            `/dispatch/v2/tenant/{tenant}/appointment-assignments?appointmentIds=${ids.slice(i, i + 50).join(",")}&pageSize=200`,
          );
          for (const a of res.data ?? []) {
            if (a.active === false) continue;
            const list = map.get(a.appointmentId) ?? [];
            if (a.technicianName && !list.includes(a.technicianName)) list.push(a.technicianName);
            map.set(a.appointmentId, list);
          }
        } catch {
          /* techs are nice-to-have */
        }
      }
      return map;
    })(),
  ]);

  // ---- names for the lists ----
  const recentJobsRaw = createdRes.ok ? [...createdRes.data].sort((a, b) => b.createdOn.localeCompare(a.createdOn)).slice(0, 40) : [];
  const openSorted = [...openEstimates].sort((a, b) => estimateValue(b) - estimateValue(a)).slice(0, 40);
  const customerIds = [
    ...recentJobsRaw.map((j) => j.customerId),
    ...openSorted.map((e) => e.customerId ?? 0),
    ...[...apptJobs.values()].map((j) => j.customerId),
  ];
  const locationIds = [...recentJobsRaw.map((j) => j.locationId ?? 0), ...[...apptJobs.values()].map((j) => j.locationId ?? 0)];
  const [customers, locations] = await Promise.all([lookupCustomers(customerIds), lookupLocations(locationIds)]);

  const recentJobs: Report["recentJobs"] = createdRes.ok
    ? {
        ok: true,
        data: recentJobsRaw.map((j) => ({
          number: j.jobNumber ?? String(j.id),
          createdOn: j.createdOn,
          completedOn: j.completedOn ?? null,
          status: j.jobStatus ?? "",
          customer: customers.get(j.customerId) ?? "",
          city: locations.get(j.locationId ?? 0)?.city ?? "",
          type: jobTypeName(j.jobTypeId),
          campaign: campaignName(j.campaignId),
          total: round2(num(j.total)),
          summary: stripHtml(j.summary),
        })),
      }
    : { ok: false, error: createdRes.error };

  const estimates: Report["estimates"] = openEstRes.ok
    ? {
        ok: true,
        data: {
          openCount: openEstimates.length,
          openValue: round2(openEstimates.reduce((s, e) => s + estimateValue(e), 0)),
          soldCount: soldEstRes.ok ? soldEstRes.data.length : 0,
          soldValue: soldEstRes.ok ? round2(soldEstRes.data.reduce((s, e) => s + estimateValue(e), 0)) : 0,
          createdCount: createdEstRes.ok ? createdEstRes.data.length : 0,
          createdValue: createdEstRes.ok ? round2(createdEstRes.data.reduce((s, e) => s + estimateValue(e), 0)) : 0,
          open: openSorted.map((e) => ({
            name: e.name ?? "Estimate",
            customer: customers.get(e.customerId ?? 0) ?? "",
            createdOn: e.createdOn,
            ageDays: Math.max(0, Math.floor((now.getTime() - new Date(e.createdOn).getTime()) / 86400_000)),
            value: round2(estimateValue(e)),
            jobNumber: e.jobNumber ?? (e.jobId ? String(e.jobId) : ""),
            summary: stripHtml(e.summary, 160),
          })),
        },
      }
    : { ok: false, error: openEstRes.error };

  const receivables: Report["receivables"] = invoicesRes.ok
    ? (() => {
        const age = (i: StInvoice) => (i.invoiceDate ? Math.max(0, Math.floor((now.getTime() - new Date(i.invoiceDate).getTime()) / 86400_000)) : 0);
        const rows = [...unpaid].sort((a, b) => num(b.balance) - num(a.balance));
        return {
          ok: true as const,
          data: {
            count: unpaid.length,
            balance: round2(unpaid.reduce((s, i) => s + num(i.balance), 0)),
            over30: round2(unpaid.filter((i) => age(i) > 30).reduce((s, i) => s + num(i.balance), 0)),
            over60: round2(unpaid.filter((i) => age(i) > 60).reduce((s, i) => s + num(i.balance), 0)),
            rows: rows.slice(0, 50).map((i) => ({
              number: i.referenceNumber ?? String(i.id),
              customer: i.customer?.name ?? "",
              invoiceDate: i.invoiceDate ?? "",
              dueDate: i.dueDate ?? null,
              daysOld: age(i),
              total: round2(num(i.total)),
              balance: round2(num(i.balance)),
              jobNumber: i.job?.number ?? "",
            })),
          },
        };
      })()
    : { ok: false, error: invoicesRes.error };

  const schedule: Report["schedule"] = apptRes.ok
    ? (() => {
        const byDay = new Map<string, ScheduleDay>();
        let unassigned = 0;
        for (const a of [...appts].sort((x, y) => x.start.localeCompare(y.start))) {
          const job = apptJobs.get(a.jobId);
          const techs = assignments.get(a.id) ?? [];
          if (!techs.length) unassigned += 1;
          const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date(a.start));
          const entry = byDay.get(day) ?? { day, appointments: [] };
          entry.appointments.push({
            start: a.start,
            arrivalStart: a.arrivalWindowStart ?? null,
            arrivalEnd: a.arrivalWindowEnd ?? null,
            status: a.status ?? "",
            techs,
            customer: job ? customers.get(job.customerId) ?? "" : "",
            city: job ? locations.get(job.locationId ?? 0)?.city ?? "" : "",
            type: job ? jobTypeName(job.jobTypeId) : "",
            jobNumber: job?.jobNumber ?? String(a.jobId),
            summary: job ? stripHtml(job.summary, 160) : "",
          });
          byDay.set(day, entry);
        }
        return { ok: true as const, data: { days: [...byDay.values()], unassigned } };
      })()
    : { ok: false, error: apptRes.error };

  return { generatedAt, configured: true, range, kpis, chart, calls, sources, jobTypes, businessUnits, recentJobs, bookings, estimates, receivables, schedule };
}

// ---------------- connection check ----------------

export type AccessCheck = { area: string; permission: string; ok: boolean; status: number | null; usedFor: string };

/** Tries one tiny read per ServiceTitan area the dashboard uses and reports which ones are allowed. No customer data is returned. */
export async function checkServiceTitanAccess(): Promise<{ configured: boolean; checks: AccessCheck[] }> {
  if (!isServiceTitanConfigured()) return { configured: false, checks: [] };
  const since = new Date(Date.now() - 2 * 86400_000).toISOString();
  const probes: [string, string, string, string][] = [
    ["Jobs", "Job Planning & Management → Jobs (read)", `/jpm/v2/tenant/{tenant}/jobs?pageSize=1&createdOnOrAfter=${since}`, "revenue, jobs booked/completed, services"],
    ["Job types", "Job Planning & Management → Job Types (read)", `/jpm/v2/tenant/{tenant}/job-types?pageSize=1`, "service names"],
    ["Appointments", "Job Planning & Management → Appointments (read)", `/jpm/v2/tenant/{tenant}/appointments?pageSize=1&startsOnOrAfter=${since}`, "schedule"],
    ["Technician assignments", "Dispatch → Appointment Assignments (read)", `/dispatch/v2/tenant/{tenant}/appointment-assignments?pageSize=1`, "which tech is on each visit"],
    ["Calls", "Telecom → Calls (read)", `/telecom/v2/tenant/{tenant}/calls?pageSize=1&createdOnOrAfter=${since}`, "phone calls, call-back list"],
    ["Bookings", "CRM → Bookings (read)", `/crm/v2/tenant/{tenant}/bookings?pageSize=1`, "online bookings"],
    ["Customers", "CRM → Customers (read)", `/crm/v2/tenant/{tenant}/customers?pageSize=1`, "customer names"],
    ["Locations", "CRM → Locations (read)", `/crm/v2/tenant/{tenant}/locations?pageSize=1`, "customer cities"],
    ["Campaigns", "Marketing → Campaigns (read)", `/marketing/v2/tenant/{tenant}/campaigns?pageSize=1`, "lead source names"],
    ["Estimates", "Sales & Estimates → Estimates (read)", `/sales/v2/tenant/{tenant}/estimates?pageSize=1`, "open/sold estimates"],
    ["Invoices", "Accounting → Invoices (read)", `/accounting/v2/tenant/{tenant}/invoices?pageSize=1`, "unpaid invoices"],
    ["Business units", "Settings → Business Units (read)", `/settings/v2/tenant/{tenant}/business-units?pageSize=1`, "revenue by business unit"],
  ];
  const checks = await Promise.all(
    probes.map(async ([area, permission, path, usedFor]) => {
      try {
        await stFetch(path);
        return { area, permission, ok: true, status: 200, usedFor };
      } catch (err) {
        const m = /\((\d{3})\)/.exec(err instanceof Error ? err.message : "");
        return { area, permission, ok: false, status: m ? Number(m[1]) : null, usedFor };
      }
    }),
  );
  return { configured: true, checks };
}
