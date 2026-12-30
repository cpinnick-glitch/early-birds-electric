"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ChevronRight, ClipboardList, MapPin, RefreshCw } from "lucide-react";
import type { TechJob } from "@/lib/tech/types";

const TZ = "America/Chicago";
const dayFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "long", month: "short", day: "numeric" });
const keyFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });
const timeFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });

function dayLabel(iso: string): string {
  const k = keyFmt.format(new Date(iso));
  const today = keyFmt.format(new Date());
  const yesterday = keyFmt.format(new Date(Date.now() - 86400000));
  const tomorrow = keyFmt.format(new Date(Date.now() + 86400000));
  if (k === today) return "Today";
  if (k === yesterday) return "Yesterday";
  if (k === tomorrow) return "Tomorrow";
  return dayFmt.format(new Date(iso));
}

export async function signOut() {
  await fetch("/api/tech/logout", { method: "POST" }).catch(() => null);
  window.location.href = "/tech";
}

export function TechJobs({ name }: { name: string }) {
  const [jobs, setJobs] = useState<TechJob[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/tech/jobs", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/tech";
        return;
      }
      const data = (await res.json()) as { jobs?: TechJob[]; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Couldn't load your jobs.");
      setJobs(data.jobs ?? []);
    } catch (e) {
      setError((e as Error).message || "Couldn't load your jobs. Check your signal and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Fetch the job list when the page opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const groups: { label: string; jobs: TechJob[] }[] = [];
  for (const j of jobs ?? []) {
    const label = dayLabel(j.start);
    const g = groups.find((x) => x.label === label);
    if (g) g.jobs.push(j);
    else groups.push({ label, jobs: [j] });
  }

  return (
    <main className="mx-auto max-w-xl px-4 pb-16 pt-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-lg text-neutral-600">Signed in as</div>
          <h1 className="text-3xl font-bold">{name}</h1>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="flex min-h-14 items-center gap-2 rounded-xl border-[3px] border-black px-4 text-lg font-bold active:bg-lime disabled:opacity-50"
        >
          <RefreshCw className={`h-6 w-6 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      <Link
        href="/tech/inventory"
        className="mt-6 flex min-h-20 items-center gap-4 rounded-2xl border-[3px] border-black bg-lime p-4 shadow-[5px_5px_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[3px_3px_0_#000]"
      >
        <ClipboardList className="h-9 w-9 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-2xl font-bold leading-tight">Today&apos;s inventory</span>
          <span className="block text-lg">Material for all of today&apos;s jobs</span>
        </span>
        <ChevronRight className="h-9 w-9 shrink-0" />
      </Link>

      <h2 className="mt-8 text-2xl font-bold">Pick your job</h2>
      <p className="text-lg text-neutral-700">Your visits from the last 7 days and tomorrow.</p>

      {error && (
        <p className="mt-5 rounded-xl border-[3px] border-black bg-red-100 p-4 text-xl font-semibold" role="alert">
          {error}
        </p>
      )}
      {loading && !jobs && <p className="mt-8 text-xl">Loading your jobs…</p>}
      {jobs && jobs.length === 0 && !error && (
        <p className="mt-8 rounded-xl border-[3px] border-black bg-neutral-100 p-5 text-xl">
          No jobs assigned to you right now. If that&apos;s wrong, call the office.
        </p>
      )}

      {groups.map((g) => (
        <section key={g.label} className="mt-7">
          <h3 className="mb-3 text-xl font-extrabold uppercase tracking-wide">{g.label}</h3>
          <div className="grid gap-4">
            {g.jobs.map((j) => (
              <Link
                key={j.jobId}
                href={`/tech/job/${j.jobId}`}
                className="block rounded-2xl border-[3px] border-black bg-white p-5 shadow-[5px_5px_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:bg-lime active:shadow-[3px_3px_0_#000]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-lg font-semibold text-neutral-700">
                      {timeFmt.format(new Date(j.start))} · Job #{j.jobNumber}
                    </div>
                    <div className="mt-1 text-2xl font-bold leading-tight">{j.customer}</div>
                    {(j.address || j.city) && (
                      <div className="mt-1 flex items-center gap-1.5 text-lg">
                        <MapPin className="h-5 w-5 shrink-0" /> {[j.address, j.city].filter(Boolean).join(", ")}
                      </div>
                    )}
                    {j.jobType && <div className="mt-1 text-lg text-neutral-700">{j.jobType}</div>}
                  </div>
                  <ChevronRight className="mt-6 h-9 w-9 shrink-0" />
                </div>
                <div className="mt-4 rounded-xl bg-lime px-4 py-3 text-center text-xl font-bold">Open invoice</div>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <button type="button" onClick={() => void signOut()} className="mt-12 text-lg font-semibold underline underline-offset-4">
        Sign out
      </button>
    </main>
  );
}
