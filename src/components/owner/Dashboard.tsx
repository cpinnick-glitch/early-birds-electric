"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Calculator, CalendarDays, Clock, ExternalLink, LogOut, Phone, RefreshCw, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { DashboardPayload } from "@/app/api/owner/data/route";
import type { RangeKey } from "@/lib/owner/dates";
import type { PeriodKey } from "@/lib/owner/snapshot";
import type { CampaignRow } from "@/lib/owner/reports";
import { BarChart } from "./BarChart";
import { PriceFlagsCard } from "./PriceFlagsCard";
import { TechLoginsCard } from "./TechLoginsCard";
import { Badge, Card, Empty, SectionError, Table, Td, Tile } from "./ui";
import { ago, change, dateOnly, dateTime, dayHeading, duration, int, money, pct, phone, telHref, timeOnly } from "./format";

const RANGES: { key: RangeKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "d7", label: "7 days" },
  { key: "d30", label: "30 days" },
  { key: "mtd", label: "This month" },
  { key: "lastMonth", label: "Last month" },
  { key: "ytd", label: "This year" },
  { key: "custom", label: "Pick dates" },
];

const NAV = [
  { id: "overview", label: "Overview" },
  { id: "attention", label: "To-do" },
  { id: "calls", label: "Calls" },
  { id: "sources", label: "Lead sources" },
  { id: "services", label: "Services" },
  { id: "ads", label: "Google Ads" },
  { id: "facebook", label: "Facebook Ads" },
  { id: "website", label: "Website" },
  { id: "schedule", label: "Schedule" },
  { id: "money", label: "Money owed" },
  { id: "jobs", label: "Jobs" },
];

const PERIOD_FOR_RANGE: Partial<Record<RangeKey, PeriodKey>> = { today: "today", d7: "d7", d30: "d30", mtd: "mtd", lastMonth: "lastMonth" };
const PERIOD_LABELS: Record<PeriodKey, string> = { today: "Today", d7: "Last 7 days", d30: "Last 30 days", mtd: "This month", lastMonth: "Last month" };
const GOOGLE_ADS_CAMPAIGN = "Google Ads";
// ServiceTitan campaign the office picks for calls/jobs that came from the Facebook ads (id 36715829).
const FACEBOOK_ADS_CAMPAIGN = "Facebook Ads - Generators";
const SHEET_URL = "https://docs.google.com/spreadsheets/d/1WvVFqFHJIdmgTtEEVY1CDn9StnWkAjCuCtXpOlcvPWY/edit";
const AUTO_REFRESH_MS = 2 * 60 * 1000;

function todayChicago(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date());
}

export function Dashboard({ name }: { name: string }) {
  const [range, setRange] = useState<RangeKey>("d30");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadedAt, setLoadedAt] = useState<number | null>(null);
  const [, setTick] = useState(0);
  const [chartMetric, setChartMetric] = useState<"revenue" | "jobsBooked" | "jobsCompleted" | "calls">("revenue");
  const reqId = useRef(0);
  const [access, setAccess] = useState<{ configured: boolean; checks: { area: string; permission: string; ok: boolean; status: number | null; usedFor: string }[] } | null>(null);

  // Which ServiceTitan areas the website is allowed to read (checked once per visit).
  useEffect(() => {
    let alive = true;
    fetch("/api/owner/st-check", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => alive && j && setAccess(j))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  const missing = access?.checks.filter((c) => !c.ok) ?? [];

  const load = useCallback(
    async (opts: { refresh?: boolean } = {}) => {
      if (range === "custom" && (!from || !to)) return;
      const id = ++reqId.current;
      setLoading(true);
      setError("");
      const qs = new URLSearchParams({ range });
      if (range === "custom") {
        qs.set("from", from);
        qs.set("to", to);
      }
      if (opts.refresh) qs.set("refresh", "1");
      try {
        const res = await fetch(`/api/owner/data?${qs}`, { cache: "no-store" });
        if (res.status === 401) {
          window.location.assign("/owner");
          return;
        }
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as DashboardPayload;
        if (id !== reqId.current) return; // a newer request is in flight
        setData(json);
        setLoadedAt(Date.now());
      } catch {
        if (id === reqId.current) setError("Couldn't load the reports. Check your internet connection, then hit Refresh.");
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    },
    [range, from, to],
  );

  useEffect(() => {
    // Deferred one tick so the fetch starts after render (avoids a cascading render).
    const t = setTimeout(() => load(), 0);
    return () => clearTimeout(t);
  }, [load]);

  // Auto-refresh while the page is open and visible; re-check when you come back to the tab.
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") load({ refresh: true });
    }, AUTO_REFRESH_MS);
    const onVis = () => {
      if (document.visibilityState === "visible" && loadedAt && Date.now() - loadedAt > AUTO_REFRESH_MS) load({ refresh: true });
    };
    document.addEventListener("visibilitychange", onVis);
    const clock = setInterval(() => setTick((n) => n + 1), 30_000);
    return () => {
      clearInterval(t);
      clearInterval(clock);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [load, loadedAt]);

  const r = data?.report;
  const snap = data?.snapshot ?? null;
  const adsPeriod = PERIOD_FOR_RANGE[range];
  const adsForRange = adsPeriod ? snap?.ads?.periods?.[adsPeriod] : undefined;
  const trafficForRange = adsPeriod ? snap?.traffic?.periods?.[adsPeriod] : undefined;

  const googleAdsRow = r?.sources.ok ? r.sources.data.find((s) => s.name === GOOGLE_ADS_CAMPAIGN) : undefined;
  const metaForRange = adsPeriod ? snap?.meta?.periods?.[adsPeriod] : undefined;
  const facebookRow = r?.sources.ok ? r.sources.data.find((s) => s.name === FACEBOOK_ADS_CAMPAIGN) : undefined;

  const chartPoints = useMemo(() => {
    if (!r?.chart.ok) return [];
    return r.chart.data.points.map((p) => ({ label: p.label, value: p[chartMetric] }));
  }, [r, chartMetric]);

  const staleEstimates = r?.estimates.ok ? r.estimates.data.open.filter((e) => e.ageDays >= 7) : [];
  const oldInvoices = r?.receivables.ok ? r.receivables.data.rows.filter((i) => i.daysOld > 30) : [];
  const pendingBookings = r?.bookings.ok ? r.bookings.data.rows.filter((b) => b.status === "Pending") : [];

  return (
    <div className="min-h-screen pb-16">
      {/* ---------- Header ---------- */}
      <header className="relative sm:sticky top-0 z-40 border-b border-grey-600 bg-navy-950/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <Image src="/eb-logo-white.png" alt="Early Birds Electric logo" width={340} height={369} className="h-11 w-auto" />
              <div className="min-w-0">
                <h1 className="truncate text-base sm:text-lg font-bold text-white">Early Birds Dashboard</h1>
                <p className="truncate text-xs text-slate-400">
                  <ShieldCheck className="mr-1 inline w-3.5 h-3.5 text-electric-500" aria-hidden />
                  Signed in as {name}
                  {loadedAt && <> · Updated {ago(new Date(loadedAt).toISOString())}</>}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/owner/estimate"
                className="inline-flex items-center gap-2 rounded-lg border border-grey-500 px-3 py-2 text-sm font-semibold text-slate-200 hover:border-electric-500 hover:text-white"
              >
                <Calculator className="w-4 h-4" />
                <span className="hidden sm:inline">Estimate calculator</span>
              </Link>
              <Link
                href="/owner/timesheet"
                className="inline-flex items-center gap-2 rounded-lg border border-grey-500 px-3 py-2 text-sm font-semibold text-slate-200 hover:border-electric-500 hover:text-white"
              >
                <Clock className="w-4 h-4" />
                <span className="hidden sm:inline">Timesheets</span>
              </Link>
              <button
                onClick={() => load({ refresh: true })}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg bg-electric-500 px-3 py-2 text-sm font-bold text-black hover:bg-electric-400 disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">{loading ? "Loading…" : "Refresh"}</span>
              </button>
              <form action="/api/owner/logout" method="post">
                <button className="inline-flex items-center gap-2 rounded-lg border border-grey-500 px-3 py-2 text-sm font-semibold text-slate-200 hover:border-electric-500 hover:text-white">
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </form>
            </div>
          </div>

          {/* Date range */}
          <div className="flex flex-wrap items-center gap-2 pb-3">
            {RANGES.map((x) => (
              <button
                key={x.key}
                onClick={() => {
                  if (x.key === "custom" && !from) {
                    const t = todayChicago();
                    setFrom(t.slice(0, 8) + "01");
                    setTo(t);
                  }
                  setRange(x.key);
                }}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                  range === x.key ? "bg-electric-500 text-black" : "border border-grey-500 text-slate-300 hover:border-electric-500 hover:text-white"
                }`}
                aria-pressed={range === x.key}
              >
                {x.label}
              </button>
            ))}
            {range === "custom" && (
              <div className="flex items-center gap-2 text-sm">
                <CalendarDays className="w-4 h-4 text-slate-400" aria-hidden />
                <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-grey-500 bg-navy-900 px-2 py-1 text-white [color-scheme:dark]" aria-label="From date" />
                <span className="text-slate-400">to</span>
                <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-grey-500 bg-navy-900 px-2 py-1 text-white [color-scheme:dark]" aria-label="To date" />
              </div>
            )}
          </div>

          {/* Section jump links */}
          <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-2 text-sm" aria-label="Dashboard sections">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} className="whitespace-nowrap rounded-md px-2.5 py-1 text-slate-400 hover:bg-navy-800 hover:text-white">
                {n.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
        {error && <SectionError message={error} />}
        {access && (!access.configured || missing.length > 0) && (
          <Card
            id="servicetitan"
            title="Finish connecting ServiceTitan"
            subtitle={
              access.configured
                ? `The website can read ${access.checks.length - missing.length} of ${access.checks.length} ServiceTitan areas. Turn on the ones marked below and they fill in automatically.`
                : "The website isn't connected to ServiceTitan."
            }
          >
            <ol className="mb-4 list-decimal space-y-1 pl-5 text-sm text-slate-300">
              <li>In ServiceTitan, open <span className="font-semibold text-white">Settings → Integrations → API Application Access</span>.</li>
              <li>Find the website&apos;s app (the one used for online booking on earlybirdselectric.com) and click <span className="font-semibold text-white">Edit</span>.</li>
              <li>Under scopes/permissions, check <span className="font-semibold text-white">Read</span> for each area marked &quot;Turn on&quot; below, then <span className="font-semibold text-white">Save</span>.</li>
              <li>Come back here and hit <span className="font-semibold text-white">Refresh</span>.</li>
            </ol>
            <Table head={["Area", "ServiceTitan permission", "Used for", "Status"]} minWidth={620}>
              {access.checks.map((c) => (
                <tr key={c.area}>
                  <Td first className="font-semibold text-white">{c.area}</Td>
                  <Td>{c.permission}</Td>
                  <Td className="text-slate-400">{c.usedFor}</Td>
                  <Td>{c.ok ? <Badge tone="green">Connected</Badge> : <Badge tone="red">{c.status === 403 ? "Turn on" : c.status === 409 ? "Not enabled in ServiceTitan" : "Not working"}</Badge>}</Td>
                </tr>
              ))}
            </Table>
          </Card>
        )}
        {!data && loading && <LoadingSkeleton />}

        {r && (
          <>
            <p className="text-sm text-slate-400">
              Showing <span className="font-semibold text-white">{r.range.label}</span> ({dateOnly(r.range.start)} – {dateOnly(new Date(new Date(r.range.end).getTime() - 1).toISOString())}). Arrows compare with {r.range.prevLabel}. ServiceTitan numbers are live; Google Ads and website traffic sync several times a day
              {snap?.syncedAt ? <> (last sync {ago(snap.syncedAt)})</> : null}.
            </p>

            {/* ---------- Overview ---------- */}
            <Card id="overview" title="Overview" subtitle="Revenue counts completed, billable ServiceTitan jobs (job totals) in this date range.">
              {r.kpis.ok ? (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
                  <Tile label="Revenue (completed jobs)" value={money(r.kpis.data.revenue)} delta={change(r.kpis.data.revenue, r.kpis.data.prevRevenue)} sub={<>was {money(r.kpis.data.prevRevenue)}</>} highlight />
                  <Tile label="Jobs completed" value={int(r.kpis.data.jobsCompleted)} delta={change(r.kpis.data.jobsCompleted, r.kpis.data.prevJobsCompleted)} sub={<>was {int(r.kpis.data.prevJobsCompleted)}</>} />
                  <Tile label="Average ticket" value={money(r.kpis.data.avgTicket)} delta={change(r.kpis.data.avgTicket, r.kpis.data.prevAvgTicket)} sub={<>was {money(r.kpis.data.prevAvgTicket)}</>} />
                  <Tile
                    label="New jobs booked"
                    value={int(r.kpis.data.jobsBooked)}
                    delta={change(r.kpis.data.jobsBooked, r.kpis.data.prevJobsBooked)}
                    sub={r.kpis.data.jobsCanceled ? <>{int(r.kpis.data.jobsCanceled)} canceled</> : <>was {int(r.kpis.data.prevJobsBooked)}</>}
                  />
                  {r.calls.ok ? (
                    <Tile label="Inbound calls" value={int(r.calls.data.inbound)} delta={change(r.calls.data.inbound, r.calls.data.prevInbound)} sub={<>{pct(r.calls.data.booked, r.calls.data.inbound)} booked</>} />
                  ) : (
                    <Tile label="Inbound calls" value="—" sub="not available" />
                  )}
                  {r.bookings.ok && <Tile label="Online / app bookings" value={int(r.bookings.data.total)} sub={<>{int(r.bookings.data.pending)} waiting on you</>} />}
                  <Tile
                    label="Google Ads spend"
                    value={adsForRange ? money(adsForRange.spend) : "—"}
                    sub={adsForRange ? <>{int(adsForRange.clicks)} clicks</> : <>pick Today, 7 days, 30 days or a month</>}
                  />
                  <Tile
                    label="Ad cost per booked job"
                    value={adsForRange && googleAdsRow?.jobsBooked ? money(adsForRange.spend / googleAdsRow.jobsBooked) : "—"}
                    sub={googleAdsRow ? <>{int(googleAdsRow.jobsBooked)} jobs from ads</> : <>no jobs tagged Google Ads yet</>}
                  />
                  <Tile
                    label="Facebook ads spend"
                    value={metaForRange ? money(metaForRange.spend) : "—"}
                    sub={
                      metaForRange ? (
                        <>{int(metaForRange.calls)} calls from ads · {facebookRow ? int(facebookRow.jobsBooked) : 0} jobs booked</>
                      ) : (
                        <>pick Today, 7 days, 30 days or a month</>
                      )
                    }
                  />
                  {r.estimates.ok && <Tile label="Open estimates" value={money(r.estimates.data.openValue)} sub={<>{int(r.estimates.data.openCount)} from the last 120 days</>} />}
                  {r.receivables.ok && <Tile label="Unpaid invoices" value={money(r.receivables.data.balance)} sub={<>{int(r.receivables.data.count)} invoices · {money(r.receivables.data.over30)} over 30 days</>} />}
                </div>
              ) : (
                <SectionError message={r.kpis.error} />
              )}

              {r.chart.ok && (
                <div className="mt-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-white">
                      {chartMetric === "revenue" ? "Revenue" : chartMetric === "jobsBooked" ? "Jobs booked" : chartMetric === "jobsCompleted" ? "Jobs completed" : "Inbound calls"} by{" "}
                      {r.chart.data.unit}
                    </h3>
                    <div className="flex flex-wrap gap-1" role="group" aria-label="Chart metric">
                      {(
                        [
                          ["revenue", "Revenue"],
                          ["jobsBooked", "Jobs booked"],
                          ["jobsCompleted", "Completed"],
                          ["calls", "Calls"],
                        ] as const
                      ).map(([k, l]) => (
                        <button
                          key={k}
                          onClick={() => setChartMetric(k)}
                          aria-pressed={chartMetric === k}
                          className={`rounded-md px-2.5 py-1 text-xs font-semibold ${chartMetric === k ? "bg-grey-600 text-white" : "text-slate-400 hover:text-white"}`}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>
                  <BarChart
                    points={chartPoints}
                    format={chartMetric === "revenue" ? (n) => money(n) : (n) => int(n)}
                    integer={chartMetric !== "revenue"}
                    ariaLabel={`${chartMetric} by ${r.chart.data.unit}`}
                  />
                </div>
              )}
            </Card>

            {/* ---------- Needs attention ---------- */}
            <Card id="attention" title="Needs attention" subtitle="Quick to-do list pulled from the numbers below.">
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                <TodoBox
                  title="Callers who may still need a call back"
                  count={r.calls.ok ? r.calls.data.needsCallback.length : null}
                  note="Not booked, no call back from us, and no job booked for them yet (in this date range)."
                >
                  {r.calls.ok &&
                    r.calls.data.needsCallback.slice(0, 6).map((c, i) => (
                      <li key={i} className="flex items-center justify-between gap-2">
                        <a href={telHref(c.from)} className="font-semibold text-electric-400 hover:underline">
                          <Phone className="mr-1 inline w-3.5 h-3.5" />
                          {phone(c.from)}
                        </a>
                        <span className="text-xs text-slate-400">{dateTime(c.at)}</span>
                      </li>
                    ))}
                </TodoBox>
                <TodoBox title="Online bookings waiting on you" count={r.bookings.ok ? pendingBookings.length : null} note="Bookings still marked Pending in ServiceTitan.">
                  {pendingBookings.slice(0, 6).map((b, i) => (
                    <li key={i} className="flex items-center justify-between gap-2">
                      <span className="truncate text-white">{b.name || "No name"}</span>
                      <span className="text-xs text-slate-400">{dateTime(b.createdOn)}</span>
                    </li>
                  ))}
                </TodoBox>
                <TodoBox title="Estimates open 7+ days" count={r.estimates.ok ? staleEstimates.length : null} note="Follow up before they go cold.">
                  {staleEstimates.slice(0, 6).map((e, i) => (
                    <li key={i} className="flex items-center justify-between gap-2">
                      <span className="truncate text-white">{e.customer || e.name}</span>
                      <span className="text-xs text-slate-400">
                        {money(e.value)} · {e.ageDays}d
                      </span>
                    </li>
                  ))}
                </TodoBox>
                <TodoBox title="Invoices unpaid 30+ days" count={r.receivables.ok ? oldInvoices.length : null} note={r.receivables.ok ? `${money(r.receivables.data.over30)} total` : undefined}>
                  {oldInvoices.slice(0, 6).map((inv, i) => (
                    <li key={i} className="flex items-center justify-between gap-2">
                      <span className="truncate text-white">{inv.customer || `Invoice ${inv.number}`}</span>
                      <span className="text-xs text-slate-400">
                        {money(inv.balance)} · {inv.daysOld}d
                      </span>
                    </li>
                  ))}
                </TodoBox>
                <TodoBox title="Upcoming visits with no tech assigned" count={r.schedule.ok ? r.schedule.data.unassigned : null} note="Today through the next 6 days." />
                <TodoBox
                  title="Google Ads conversion tracking"
                  count={snap?.ads?.periods?.d30 ? snap.ads.periods.d30.conv : null}
                  note={
                    snap?.ads?.periods?.d30 && snap.ads.periods.d30.conv === 0 && snap.ads.periods.d30.clicks > 0
                      ? "Ads got clicks in the last 30 days but Google recorded 0 calls or form leads from them. The website tracking is installed and working, so ad visitors are leaving without calling, texting or booking."
                      : "Conversions Google recorded in the last 30 days."
                  }
                  zeroIsGood={false}
                />
              </div>
            </Card>

            {/* ---------- Calls ---------- */}
            <Card id="calls" title="Phone calls" subtitle="From ServiceTitan call tracking. Tap a number to call it back.">
              {r.calls.ok ? (
                <>
                  <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-5">
                    <Tile label="Inbound calls" value={int(r.calls.data.inbound)} delta={change(r.calls.data.inbound, r.calls.data.prevInbound)} />
                    <Tile label="Booked" value={int(r.calls.data.booked)} sub={pct(r.calls.data.booked, r.calls.data.inbound)} />
                    <Tile label="Not booked" value={int(r.calls.data.unbooked)} sub={pct(r.calls.data.unbooked, r.calls.data.inbound)} />
                    <Tile label="Abandoned / not marked" value={int(r.calls.data.missed)} sub={pct(r.calls.data.missed, r.calls.data.inbound)} />
                    <Tile label="Average call" value={duration(r.calls.data.avgSeconds)} />
                  </div>
                  {r.calls.data.inbound > 0 && r.calls.data.missed / r.calls.data.inbound > 0.5 && (
                    <div className="mb-4">
                      <SectionError message="Most calls show as Abandoned. ServiceTitan marks a call Abandoned when nobody books it or marks it in ServiceTitan — including calls answered on a cell phone. Having the office mark each call (Booked / Not booked / Not a lead) makes these numbers and the call-back list accurate." />
                    </div>
                  )}
                  {r.calls.data.recent.length ? (
                    <Table head={["When", "Caller", "Result", "Length", "Source", "Customer / reason"]}>
                      {r.calls.data.recent.map((c, i) => (
                        <tr key={i}>
                          <Td first className="whitespace-nowrap">{dateTime(c.at)}</Td>
                          <Td className="whitespace-nowrap">
                            <a href={telHref(c.from)} className="text-electric-400 hover:underline">
                              {phone(c.from)}
                            </a>
                            {c.direction === "Outbound" && <span className="ml-1 text-xs text-slate-500">(we called)</span>}
                          </Td>
                          <Td>
                            <CallBadge type={c.type} />
                          </Td>
                          <Td className="whitespace-nowrap tabular-nums">{duration(c.seconds)}</Td>
                          <Td>{c.campaign || "—"}</Td>
                          <Td>
                            {c.customer || "—"}
                            {c.reason && <div className="text-xs text-slate-400">{c.reason}</div>}
                            {c.jobNumber && <div className="text-xs text-slate-400">Job #{c.jobNumber}</div>}
                          </Td>
                        </tr>
                      ))}
                    </Table>
                  ) : (
                    <Empty>No calls in this date range.</Empty>
                  )}
                </>
              ) : (
                <SectionError message={r.calls.error} />
              )}
            </Card>

            {/* ---------- Tech price changes ---------- */}
            <PriceFlagsCard />

            {/* ---------- Tech logins for the invoice tool ---------- */}
            <TechLoginsCard />

            {/* ---------- Lead sources ---------- */}
            <Card id="sources" title="Where the work comes from" subtitle="By ServiceTitan campaign. Make sure every call and job gets the right campaign so this stays accurate.">
              {r.sources.ok ? (
                r.sources.data.length ? (
                  <Table head={["Source", "Calls", "Booked calls", "Online bookings", "Jobs booked", "Jobs done", "Revenue", "Ad spend", "Return"]} minWidth={820}>
                    {r.sources.data.map((s) => {
                      const spend =
                        s.name === GOOGLE_ADS_CAMPAIGN && adsForRange
                          ? adsForRange.spend
                          : s.name === FACEBOOK_ADS_CAMPAIGN && metaForRange
                            ? metaForRange.spend
                            : null;
                      return (
                        <tr key={s.name}>
                          <Td first className="font-semibold text-white">{s.name}</Td>
                          <Td className="tabular-nums">{int(s.calls)}</Td>
                          <Td className="tabular-nums">{int(s.bookedCalls)}</Td>
                          <Td className="tabular-nums">{int(s.webBookings)}</Td>
                          <Td className="tabular-nums">{int(s.jobsBooked)}</Td>
                          <Td className="tabular-nums">{int(s.jobsCompleted)}</Td>
                          <Td className="tabular-nums font-semibold text-white">{money(s.revenue)}</Td>
                          <Td className="tabular-nums">{spend !== null ? money(spend) : "—"}</Td>
                          <Td className="tabular-nums">{spend ? `${(s.revenue / spend).toFixed(1)}×` : "—"}</Td>
                        </tr>
                      );
                    })}
                  </Table>
                ) : (
                  <Empty>No calls or jobs in this date range.</Empty>
                )
              ) : (
                <SectionError message={r.sources.error} />
              )}
            </Card>

            {/* ---------- Services ---------- */}
            <Card id="services" title="Services (job types)" subtitle="What people are booking and what it pays. Surge protection and generator work are highlighted.">
              {r.jobTypes.ok ? (
                r.jobTypes.data.length ? (
                  <Table head={["Job type", "Booked", "Completed", "Revenue", "Avg ticket"]} minWidth={560}>
                    {r.jobTypes.data.map((t) => {
                      const focus = /surge|generator/i.test(t.name);
                      return (
                        <tr key={t.name} className={focus ? "bg-electric-500/5" : ""}>
                          <Td first className="font-semibold text-white">
                            {t.name} {focus && <Badge tone="green">focus</Badge>}
                          </Td>
                          <Td className="tabular-nums">{int(t.booked)}</Td>
                          <Td className="tabular-nums">{int(t.completed)}</Td>
                          <Td className="tabular-nums font-semibold text-white">{money(t.revenue)}</Td>
                          <Td className="tabular-nums">{t.avgTicket ? money(t.avgTicket) : "—"}</Td>
                        </tr>
                      );
                    })}
                  </Table>
                ) : (
                  <Empty>No jobs in this date range.</Empty>
                )
              ) : (
                <SectionError message={r.jobTypes.error} />
              )}
              {r.businessUnits.ok && r.businessUnits.data.length > 0 && (
                <div className="mt-6">
                  <h3 className="mb-2 font-semibold text-white">By business unit</h3>
                  <Table head={["Business unit", "Jobs completed", "Revenue"]} minWidth={420}>
                    {r.businessUnits.data.map((b) => (
                      <tr key={b.name}>
                        <Td first className="text-white">{b.name}</Td>
                        <Td className="tabular-nums">{int(b.completed)}</Td>
                        <Td className="tabular-nums font-semibold text-white">{money(b.revenue)}</Td>
                      </tr>
                    ))}
                  </Table>
                </div>
              )}
            </Card>

            {/* ---------- Google Ads ---------- */}
            <AdsSection data={data} />

            {/* ---------- Facebook Ads ---------- */}
            <FacebookAdsSection data={data} facebookRow={facebookRow} rangeLabel={r.range.label} />

            {/* ---------- Website ---------- */}
            <WebsiteSection data={data} trafficForRange={trafficForRange} rangeLabel={r.range.label} />

            {/* ---------- Schedule ---------- */}
            <Card id="schedule" title="Schedule — today + next 6 days" subtitle="Appointments from ServiceTitan dispatch.">
              {r.schedule.ok ? (
                r.schedule.data.days.length ? (
                  <div className="space-y-5">
                    {r.schedule.data.days.map((d) => (
                      <div key={d.day}>
                        <h3 className="mb-2 font-semibold text-white">
                          {dayHeading(d.day)} <span className="text-sm font-normal text-slate-400">· {d.appointments.length} visit{d.appointments.length === 1 ? "" : "s"}</span>
                        </h3>
                        <ul className="space-y-2">
                          {d.appointments.map((a, i) => (
                            <li key={i} className="rounded-xl border border-grey-600 bg-navy-900 p-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="font-semibold text-white">
                                  {a.arrivalStart && a.arrivalEnd ? `${timeOnly(a.arrivalStart)}–${timeOnly(a.arrivalEnd)}` : timeOnly(a.start)} · {a.customer || "Customer"}
                                  {a.city && <span className="font-normal text-slate-400"> · {a.city}</span>}
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {a.techs.length ? a.techs.map((t) => <Badge key={t} tone="gray">{t}</Badge>) : <Badge tone="yellow">No tech assigned</Badge>}
                                </div>
                              </div>
                              <div className="mt-1 text-sm text-slate-300">
                                {a.type} · Job #{a.jobNumber}
                              </div>
                              {a.summary && <p className="mt-1 text-sm text-slate-400">{a.summary}</p>}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty>Nothing on the schedule for the next 7 days.</Empty>
                )
              ) : (
                <SectionError message={r.schedule.error} />
              )}
            </Card>

            {/* ---------- Money ---------- */}
            <Card id="money" title="Money owed & estimates" subtitle="Unpaid invoices from the last 12 months and open estimates from the last 120 days. The top numbers here don't change with the date buttons.">
              <div className="grid gap-6 xl:grid-cols-2 [&>*]:min-w-0">
                <div>
                  <h3 className="mb-2 font-semibold text-white">Unpaid invoices</h3>
                  {r.receivables.ok ? (
                    <>
                      <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <Tile label="Owed to you" value={money(r.receivables.data.balance)} />
                        <Tile label="Over 30 days" value={money(r.receivables.data.over30)} />
                        <Tile label="Over 60 days" value={money(r.receivables.data.over60)} />
                      </div>
                      {r.receivables.data.rows.length ? (
                        <Table head={["Invoice", "Customer", "Date", "Age", "Balance"]} minWidth={480}>
                          {r.receivables.data.rows.map((inv) => (
                            <tr key={inv.number}>
                              <Td first className="whitespace-nowrap">#{inv.number}</Td>
                              <Td className="text-white">{inv.customer || "—"}</Td>
                              <Td className="whitespace-nowrap">{dateOnly(inv.invoiceDate)}</Td>
                              <Td>
                                <Badge tone={inv.daysOld > 60 ? "red" : inv.daysOld > 30 ? "yellow" : "gray"}>{inv.daysOld}d</Badge>
                              </Td>
                              <Td className="tabular-nums font-semibold text-white">{money(inv.balance, true)}</Td>
                            </tr>
                          ))}
                        </Table>
                      ) : (
                        <Empty>Everything is paid. Nice.</Empty>
                      )}
                    </>
                  ) : (
                    <SectionError message={r.receivables.error} />
                  )}
                </div>
                <div>
                  <h3 className="mb-2 font-semibold text-white">Estimates</h3>
                  {r.estimates.ok ? (
                    <>
                      <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <Tile label="Open now" value={money(r.estimates.data.openValue)} sub={`${int(r.estimates.data.openCount)} estimates`} />
                        <Tile label={`Given (${r.range.label})`} value={money(r.estimates.data.createdValue)} sub={`${int(r.estimates.data.createdCount)} estimates`} />
                        <Tile label={`Sold (${r.range.label})`} value={money(r.estimates.data.soldValue)} sub={`${int(r.estimates.data.soldCount)} · ${pct(r.estimates.data.soldCount, r.estimates.data.createdCount)} close`} />
                      </div>
                      {r.estimates.data.open.length ? (
                        <Table head={["Customer", "Estimate", "Age", "Value"]} minWidth={460}>
                          {r.estimates.data.open.map((e, i) => (
                            <tr key={i}>
                              <Td first className="text-white">{e.customer || "—"}</Td>
                              <Td>
                                {e.name}
                                {e.jobNumber && <div className="text-xs text-slate-400">Job #{e.jobNumber}</div>}
                              </Td>
                              <Td>
                                <Badge tone={e.ageDays >= 14 ? "red" : e.ageDays >= 7 ? "yellow" : "gray"}>{e.ageDays}d</Badge>
                              </Td>
                              <Td className="tabular-nums font-semibold text-white">{money(e.value)}</Td>
                            </tr>
                          ))}
                        </Table>
                      ) : (
                        <Empty>No open estimates.</Empty>
                      )}
                    </>
                  ) : (
                    <SectionError message={r.estimates.error} />
                  )}
                </div>
              </div>
            </Card>

            {/* ---------- Jobs ---------- */}
            <Card id="jobs" title="Newest jobs" subtitle={`Jobs created in ServiceTitan during ${r.range.label.toLowerCase()} (newest 40).`}>
              {r.recentJobs.ok ? (
                r.recentJobs.data.length ? (
                  <Table head={["Job", "Booked", "Customer", "Type", "Source", "Status", "Total"]} minWidth={860}>
                    {r.recentJobs.data.map((j) => (
                      <tr key={j.number}>
                        <Td first className="whitespace-nowrap">#{j.number}</Td>
                        <Td className="whitespace-nowrap">{dateTime(j.createdOn)}</Td>
                        <Td>
                          <span className="text-white">{j.customer || "—"}</span>
                          {j.city && <div className="text-xs text-slate-400">{j.city}</div>}
                          {j.summary && <div className="mt-1 max-w-md text-xs text-slate-400">{j.summary}</div>}
                        </Td>
                        <Td>{j.type}</Td>
                        <Td>{j.campaign}</Td>
                        <Td>
                          <JobBadge status={j.status} />
                        </Td>
                        <Td className="tabular-nums font-semibold text-white">{j.total ? money(j.total, true) : "—"}</Td>
                      </tr>
                    ))}
                  </Table>
                ) : (
                  <Empty>No jobs booked in this date range.</Empty>
                )
              ) : (
                <SectionError message={r.recentJobs.error} />
              )}
            </Card>

            <p className="pt-2 text-center text-xs text-slate-500">
              Data: ServiceTitan (live) · Google Ads &amp; website traffic (synced by Claude) · Generated {dateTime(r.generatedAt)}
            </p>
          </>
        )}
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------

function TodoBox({
  title,
  count,
  note,
  children,
  zeroIsGood = true,
}: {
  title: string;
  count: number | null;
  note?: string;
  children?: React.ReactNode;
  zeroIsGood?: boolean;
}) {
  const ok = count === 0 && zeroIsGood;
  return (
    <div className="rounded-xl border border-grey-600 bg-navy-900 p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-white">{title}</h3>
        {count === null ? (
          <Badge tone="gray">n/a</Badge>
        ) : (
          <Badge tone={ok ? "green" : count === 0 ? "yellow" : zeroIsGood ? "yellow" : "green"}>{ok ? "All clear" : int(count)}</Badge>
        )}
      </div>
      {note && <p className="mt-1 text-xs text-slate-400">{note}</p>}
      {children && <ul className="mt-3 space-y-1.5 text-sm">{children}</ul>}
    </div>
  );
}

function CallBadge({ type }: { type: string }) {
  if (type === "Booked") return <Badge tone="green">Booked</Badge>;
  if (type === "Unbooked") return <Badge tone="yellow">Not booked</Badge>;
  if (type === "Abandoned") return <Badge tone="red">Abandoned</Badge>;
  if (type === "Excused") return <Badge tone="gray">Not a lead</Badge>;
  return <Badge tone="gray">{type || "Not marked"}</Badge>;
}

function JobBadge({ status }: { status: string }) {
  const tone = status === "Completed" ? "green" : status === "Canceled" ? "red" : status === "Hold" ? "yellow" : "gray";
  const label = status === "InProgress" ? "In progress" : status || "—";
  return <Badge tone={tone}>{label}</Badge>;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading reports">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-navy-800" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-navy-800" />
      <p className="text-center text-sm text-slate-400">Pulling live numbers from ServiceTitan… this takes a few seconds.</p>
    </div>
  );
}

function AdsSection({ data }: { data: DashboardPayload | null }) {
  const snap = data?.snapshot;
  const ads = snap?.ads;
  const periods: PeriodKey[] = ["today", "d7", "d30", "mtd", "lastMonth"];
  return (
    <Card
      id="ads"
      title="Google Ads"
      subtitle={
        snap?.syncedAt ? (
          <>Synced {ago(snap.syncedAt)} ({dateTime(snap.syncedAt)}). Google itself can lag up to ~3 hours.</>
        ) : (
          "Waiting for the first sync."
        )
      }
      right={
        <a href="https://ads.google.com/aw/overview" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-electric-400 hover:underline">
          Open Google Ads <ExternalLink className="w-3.5 h-3.5" />
        </a>
      }
    >
      {!ads ? (
        <SectionError message={data?.snapshotError ?? "No Google Ads data yet."} />
      ) : ads.error ? (
        <SectionError message={`Last Google Ads sync had a problem: ${ads.error}`} />
      ) : null}
      {ads?.periods && (
        <div className="overflow-x-auto">
          <Table head={["Period", "Spend", "Clicks", "Impressions", "Click rate", "Cost / click", "Conversions", "Cost / conv."]} minWidth={760}>
            {periods.map((p) => {
              const x = ads.periods?.[p];
              if (!x) return null;
              return (
                <tr key={p}>
                  <Td first className="font-semibold text-white">{PERIOD_LABELS[p]}</Td>
                  <Td className="tabular-nums font-semibold text-white">{money(x.spend, true)}</Td>
                  <Td className="tabular-nums">{int(x.clicks)}</Td>
                  <Td className="tabular-nums">{int(x.impr)}</Td>
                  <Td className="tabular-nums">{x.impr ? `${((x.clicks / x.impr) * 100).toFixed(1)}%` : "—"}</Td>
                  <Td className="tabular-nums">{x.clicks ? money(x.spend / x.clicks, true) : "—"}</Td>
                  <Td className="tabular-nums">{x.conv ? x.conv.toFixed(x.conv % 1 ? 1 : 0) : "0"}</Td>
                  <Td className="tabular-nums">{x.conv ? money(x.spend / x.conv, true) : "—"}</Td>
                </tr>
              );
            })}
          </Table>
        </div>
      )}
      {ads?.daily && ads.daily.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-3 font-semibold text-white">Ad spend by day (last 30 days)</h3>
          <BarChart
            points={ads.daily.map(([d, spend]) => {
              const [, m, dd] = d.split("-").map(Number);
              return { label: `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${dd}`, value: spend };
            })}
            format={(n) => money(n)}
            ariaLabel="Google Ads spend by day"
            height={180}
          />
        </div>
      )}
      <div className="mt-6 grid gap-6 xl:grid-cols-2 [&>*]:min-w-0">
        {ads?.campaigns && ads.campaigns.length > 0 && (
          <div>
            <h3 className="mb-2 font-semibold text-white">Campaigns (last 30 days)</h3>
            <Table head={["Campaign", "Status", "Daily budget", "Spend", "Clicks", "Conv."]} minWidth={520}>
              {ads.campaigns.map((c) => (
                <tr key={c.name}>
                  <Td first className="text-white">{c.name}</Td>
                  <Td>
                    <Badge tone={c.status === "ENABLED" ? "green" : "gray"}>{c.status === "ENABLED" ? "On" : c.status === "PAUSED" ? "Paused" : c.status}</Badge>
                  </Td>
                  <Td className="tabular-nums">{money(c.budget, true)}</Td>
                  <Td className="tabular-nums font-semibold text-white">{money(c.spend, true)}</Td>
                  <Td className="tabular-nums">{int(c.clicks)}</Td>
                  <Td className="tabular-nums">{c.conv ? c.conv.toFixed(c.conv % 1 ? 1 : 0) : "0"}</Td>
                </tr>
              ))}
            </Table>
          </div>
        )}
        {ads?.terms && ads.terms.length > 0 && (
          <div>
            <h3 className="mb-2 font-semibold text-white">What people searched before clicking (last 30 days)</h3>
            <Table head={["Search", "Clicks", "Cost", "Conv."]} minWidth={420}>
              {ads.terms.map(([t, clicks, spend, conv]) => (
                <tr key={t}>
                  <Td first className="text-white">{t}</Td>
                  <Td className="tabular-nums">{int(clicks)}</Td>
                  <Td className="tabular-nums">{money(spend, true)}</Td>
                  <Td className="tabular-nums">{conv ? conv.toFixed(conv % 1 ? 1 : 0) : "0"}</Td>
                </tr>
              ))}
            </Table>
          </div>
        )}
      </div>
    </Card>
  );
}

function FacebookAdsSection({ data, facebookRow, rangeLabel }: { data: DashboardPayload | null; facebookRow?: CampaignRow; rangeLabel: string }) {
  const snap = data?.snapshot;
  const meta = snap?.meta;
  const periods: PeriodKey[] = ["today", "d7", "d30", "mtd", "lastMonth"];
  return (
    <Card
      id="facebook"
      title="Facebook & Instagram Ads"
      subtitle={
        snap?.syncedAt ? (
          <>
            Generator ads (install + tune-up), Call Now button. Synced {ago(snap.syncedAt)}. &quot;Calls&quot; are taps on Call Now that Meta counted; jobs
            come from ServiceTitan campaign &quot;{FACEBOOK_ADS_CAMPAIGN}&quot;.
          </>
        ) : (
          "Waiting for the first sync."
        )
      }
      right={
        <a
          href="https://adsmanager.facebook.com/adsmanager/manage/campaigns?act=257869994837759"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm text-electric-400 hover:underline"
        >
          Open Ads Manager <ExternalLink className="w-3.5 h-3.5" />
        </a>
      }
    >
      {!meta ? (
        <SectionError message={data?.snapshotError ?? "No Facebook ads data yet. It shows up after the next sync."} />
      ) : meta.error ? (
        <SectionError message={`Last Facebook ads sync had a problem: ${meta.error}`} />
      ) : null}

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label={`Jobs booked (${rangeLabel.toLowerCase()})`} value={facebookRow ? int(facebookRow.jobsBooked) : "0"} sub="tagged Facebook Ads in ServiceTitan" />
        <Tile label="Jobs done" value={facebookRow ? int(facebookRow.jobsCompleted) : "0"} sub={facebookRow ? <>{money(facebookRow.revenue)} revenue</> : <>no revenue yet</>} />
        <Tile label="Calls logged in ServiceTitan" value={facebookRow ? int(facebookRow.calls) : "0"} sub={facebookRow ? <>{int(facebookRow.bookedCalls)} booked</> : <>none tagged yet</>} />
        <Tile
          label="Cost per booked job (30 days)"
          value={meta?.periods?.d30 && facebookRow?.jobsBooked ? money(meta.periods.d30.spend / facebookRow.jobsBooked) : "—"}
          sub="ad spend ÷ jobs booked"
        />
      </div>

      {meta?.periods && (
        <div className="overflow-x-auto">
          <Table head={["Period", "Spend", "People reached", "Impressions", "Clicks", "Calls", "Cost / call"]} minWidth={720}>
            {periods.map((p) => {
              const x = meta.periods?.[p];
              if (!x) return null;
              return (
                <tr key={p}>
                  <Td first className="font-semibold text-white">{PERIOD_LABELS[p]}</Td>
                  <Td className="tabular-nums font-semibold text-white">{money(x.spend, true)}</Td>
                  <Td className="tabular-nums">{int(x.reach)}</Td>
                  <Td className="tabular-nums">{int(x.impr)}</Td>
                  <Td className="tabular-nums">{int(x.clicks)}</Td>
                  <Td className="tabular-nums">{int(x.calls)}</Td>
                  <Td className="tabular-nums">{x.calls ? money(x.spend / x.calls, true) : "—"}</Td>
                </tr>
              );
            })}
          </Table>
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-2 [&>*]:min-w-0">
        {meta?.daily && meta.daily.length > 0 && (
          <div>
            <h3 className="mb-3 font-semibold text-white">Facebook spend by day</h3>
            <BarChart
              points={meta.daily.map(([d, spend]) => {
                const [, m, dd] = d.split("-").map(Number);
                return { label: `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${dd}`, value: spend };
              })}
              format={(n) => money(n, true)}
              ariaLabel="Facebook ads spend by day"
              height={160}
            />
          </div>
        )}
        {meta?.ads && meta.ads.length > 0 && (
          <div>
            <h3 className="mb-2 font-semibold text-white">Each ad (last 30 days)</h3>
            <Table head={["Ad", "Spend", "Impressions", "Clicks", "Calls"]} minWidth={480}>
              {meta.ads.map((a) => (
                <tr key={a.name}>
                  <Td first className="text-white">{a.name}</Td>
                  <Td className="tabular-nums font-semibold text-white">{money(a.spend, true)}</Td>
                  <Td className="tabular-nums">{int(a.impr)}</Td>
                  <Td className="tabular-nums">{int(a.clicks)}</Td>
                  <Td className="tabular-nums">{int(a.calls)}</Td>
                </tr>
              ))}
            </Table>
          </div>
        )}
      </div>
    </Card>
  );
}

function WebsiteSection({
  data,
  trafficForRange,
  rangeLabel,
}: {
  data: DashboardPayload | null;
  trafficForRange?: { views: number; visitors: number };
  rangeLabel: string;
}) {
  const r = data?.report;
  const snap = data?.snapshot;
  const t = snap?.traffic;
  const leads = snap?.formLeads;
  const periods: PeriodKey[] = ["today", "d7", "d30", "mtd", "lastMonth"];
  return (
    <Card
      id="website"
      title="Website"
      subtitle="Visitors, the pages they look at, and every lead the website sends in."
      right={
        <a href={SHEET_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-electric-400 hover:underline">
          Website leads sheet <ExternalLink className="w-3.5 h-3.5" />
        </a>
      }
    >
      {/* Traffic */}
      {!t ? (
        <SectionError message={data?.snapshotError ?? "No traffic data yet."} />
      ) : t.error ? (
        <SectionError message={`Last traffic sync had a problem: ${t.error}`} />
      ) : null}
      {t?.periods && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {periods.map((p) => {
            const x = t.periods?.[p];
            if (!x) return null;
            return <Tile key={p} label={`Visitors · ${PERIOD_LABELS[p]}`} value={int(x.visitors)} sub={`${int(x.views)} page views`} highlight={!!trafficForRange && x === trafficForRange} />;
          })}
        </div>
      )}
      {t?.daily && t.daily.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-3 font-semibold text-white">Visitors by day (last 30 days)</h3>
          <BarChart
            points={t.daily.map(([d, , visitors]) => {
              const [, m, dd] = d.split("-").map(Number);
              return { label: `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${dd}`, value: visitors };
            })}
            format={(n) => int(n)}
            integer
            ariaLabel="Website visitors by day"
            height={180}
          />
        </div>
      )}
      {t && (
        <div className="mt-6 grid gap-6 md:grid-cols-3 [&>*]:min-w-0">
          <RankList title="Top pages (30 days)" rows={t.pages ?? []} unit="views" />
          <RankList title="Where visitors came from (30 days)" rows={t.referrers ?? []} unit="views" />
          <RankList title="Devices (30 days)" rows={t.devices ?? []} unit="views" />
        </div>
      )}

      {/* Online bookings (ServiceTitan) */}
      <div className="mt-8">
        <h3 className="mb-1 font-semibold text-white">Online bookings ({rangeLabel})</h3>
        <p className="mb-3 text-xs text-slate-400">Book Online and Get a Quote requests from the website go straight into ServiceTitan Bookings and show up here.</p>
        {r?.bookings.ok ? (
          r.bookings.data.rows.length ? (
            <Table head={["When", "Name", "City", "What they need", "Source", "Status"]} minWidth={760}>
              {r.bookings.data.rows.map((b, i) => (
                <tr key={i}>
                  <Td first className="whitespace-nowrap">{dateTime(b.createdOn)}</Td>
                  <Td className="text-white">
                    {b.name || "—"} {b.firstTime && <Badge tone="green">new</Badge>}
                  </Td>
                  <Td>{b.city || "—"}</Td>
                  <Td>
                    <span className="block max-w-md">{b.summary || "—"}</span>
                    {b.requested && <span className="text-xs text-slate-400">Asked for {dateTime(b.requested)}</span>}
                  </Td>
                  <Td>{b.campaign || "—"}</Td>
                  <Td>
                    <Badge tone={b.status === "Converted" ? "green" : b.status === "Dismissed" ? "gray" : "yellow"}>
                      {b.status === "Converted" ? "Made a job" : b.status === "Pending" ? "Waiting" : b.status || "—"}
                    </Badge>
                  </Td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty>No online bookings in this date range.</Empty>
          )
        ) : (
          <SectionError message={r?.bookings.ok === false ? r.bookings.error : "Not loaded."} />
        )}
      </div>

      {/* Form leads (quote / contact / coupon) from the Google Sheet */}
      <div className="mt-8">
        <h3 className="mb-1 font-semibold text-white">Every website form lead (incl. contact &amp; coupon forms)</h3>
        <p className="mb-3 text-xs text-slate-400">
          Every form on the website also writes a row to the{" "}
          <a href={SHEET_URL} target="_blank" rel="noreferrer" className="text-electric-400 hover:underline">
            Early Birds Website Leads sheet
          </a>
          , including contact-form messages and coupon sign-ups that don&apos;t go to ServiceTitan.
        </p>
        {leads?.error && <SectionError message={`Last lead sync had a problem: ${leads.error}`} />}
        {leads?.rows && leads.rows.length ? (
          <Table head={["When", "Name", "Phone", "City", "Service / form", "Message"]} minWidth={760}>
            {leads.rows.map((l, i) => (
              <tr key={i}>
                <Td first className="whitespace-nowrap">{l.t || "—"}</Td>
                <Td className="text-white">
                  {l.name || "—"}
                  {l.email && <div className="text-xs text-slate-400 break-all">{l.email}</div>}
                </Td>
                <Td className="whitespace-nowrap">
                  {l.phone ? (
                    <a href={telHref(l.phone)} className="text-electric-400 hover:underline">
                      {phone(l.phone)}
                    </a>
                  ) : (
                    "—"
                  )}
                </Td>
                <Td>{l.city || "—"}</Td>
                <Td>
                  {l.service || "—"}
                  {(l.type || l.source) && <div className="text-xs text-slate-400">{[l.type, l.source].filter(Boolean).join(" · ")}</div>}
                </Td>
                <Td className="text-slate-300">{l.msg || "—"}</Td>
              </tr>
            ))}
          </Table>
        ) : (
          !leads?.error && (
            <a
              href={SHEET_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-grey-500 px-4 py-2 text-sm font-semibold text-white hover:border-electric-500"
            >
              Open the website leads sheet <ExternalLink className="w-4 h-4" />
            </a>
          )
        )}
      </div>
    </Card>
  );
}

function RankList({ title, rows, unit }: { title: string; rows: [string, number][]; unit: string }) {
  const max = Math.max(1, ...rows.map(([, v]) => v));
  return (
    <div>
      <h3 className="mb-2 font-semibold text-white">{title}</h3>
      {rows.length ? (
        <ul className="space-y-2 text-sm">
          {rows.map(([label, v]) => (
            <li key={label}>
              <div className="flex justify-between gap-2">
                <span className="truncate text-slate-200" title={label}>
                  {label || "(direct / unknown)"}
                </span>
                <span className="tabular-nums text-slate-400">
                  {int(v)} {unit}
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-grey-700">
                <div className="h-1.5 rounded-full bg-electric-500" style={{ width: `${(v / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-400">No data yet.</p>
      )}
    </div>
  );
}
