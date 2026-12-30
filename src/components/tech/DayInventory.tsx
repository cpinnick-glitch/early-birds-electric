"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Check, RefreshCw } from "lucide-react";
import type { LoadItem, LoadList } from "@/lib/tech/types";

const TZ = "America/Chicago";
const timeFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
const dateFmt = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" });

/** Checks are kept on this phone for the day. If the quantity goes up later, the item shows unchecked again. */
type Checks = Record<string, number>;
const storeKey = (username: string) => `eb-inventory-${username}`;

function readChecks(username: string, date: string): Checks {
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey(username)) ?? "null") as { date?: string; checks?: Checks } | null;
    return saved?.date === date ? (saved.checks ?? {}) : {};
  } catch {
    return {};
  }
}

const amount = (i: { quantity: number; unit: LoadItem["unit"] }) => (i.unit === "ft" ? `${i.quantity} ft` : String(i.quantity));

export function DayInventory({ username }: { username: string }) {
  const [list, setList] = useState<LoadList | null>(null);
  const [checks, setChecks] = useState<Checks>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/tech/inventory", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/tech";
        return;
      }
      const data = (await res.json()) as LoadList & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Couldn't load today's inventory.");
      setChecks(readChecks(username, data.date));
      setList(data);
    } catch (e) {
      setError((e as Error).message || "Couldn't load today's inventory. Check your signal and try again.");
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    // Fetch the list when the page opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const isLoaded = (i: LoadItem) => (checks[i.skuId] ?? 0) >= i.quantity;
  const toggle = (i: LoadItem) => {
    if (!list) return;
    const next = { ...checks };
    if (isLoaded(i)) delete next[i.skuId];
    else next[i.skuId] = i.quantity;
    setChecks(next);
    try {
      localStorage.setItem(storeKey(username), JSON.stringify({ date: list.date, checks: next }));
    } catch {
      /* private browsing: checks still work until the page closes */
    }
  };

  const loaded = list?.items.filter(isLoaded).length ?? 0;
  const attention = list?.jobs.filter((j) => j.status !== "ok" || j.missing.length > 0) ?? [];

  return (
    <main className="mx-auto max-w-xl px-4 pb-16 pt-5">
      <div className="flex items-center justify-between gap-3">
        <Link href="/tech" className="flex min-h-14 items-center gap-2 text-xl font-bold underline underline-offset-4">
          <ArrowLeft className="h-7 w-7" /> My jobs
        </Link>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="flex min-h-14 items-center gap-2 rounded-xl border-[3px] border-black px-4 text-lg font-bold active:bg-lime disabled:opacity-50"
        >
          <RefreshCw className={`h-6 w-6 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      <h1 className="mt-3 text-3xl font-bold">Today&apos;s inventory</h1>
      {list && <p className="text-lg text-neutral-700">{dateFmt.format(new Date(`${list.date}T12:00:00Z`))}</p>}

      {error && (
        <p className="mt-5 rounded-xl border-[3px] border-black bg-red-100 p-4 text-xl font-semibold" role="alert">
          {error}
        </p>
      )}
      {loading && !list && <p className="mt-8 text-xl">Adding up today&apos;s material…</p>}
      {list && list.jobs.length === 0 && (
        <p className="mt-6 rounded-xl border-[3px] border-black bg-neutral-100 p-5 text-xl">
          No jobs assigned to you today. If that&apos;s wrong, call the office.
        </p>
      )}

      {list && list.jobs.length > 0 && (
        <p className="mt-5 rounded-xl border-[3px] border-black bg-amber-100 p-4 text-xl font-bold">
          Double-check your materials. This list isn&apos;t always 100% accurate.
        </p>
      )}

      {attention.length > 0 && (
        <section className="mt-6 rounded-2xl border-[3px] border-black bg-amber-100 p-4">
          <h2 className="text-xl font-bold">Not on this list</h2>
          <p className="text-lg">Read the job notes or call the office before you leave.</p>
          <ul className="mt-3 grid gap-3">
            {attention.map((j) => (
              <li key={j.jobId} className="text-lg">
                <div className="font-bold">
                  {timeFmt.format(new Date(j.start))} · {j.customer}
                </div>
                {j.status === "error" && <div>Couldn&apos;t read this job&apos;s parts. Tap Refresh.</div>}
                {j.status === "none" && !j.missing.length && <div>No parts listed on this job yet.</div>}
                {j.missing.map((m) => (
                  <div key={m}>No parts linked to {m}</div>
                ))}
              </li>
            ))}
          </ul>
        </section>
      )}

      {list && list.items.length > 0 && (
        <>
          <div className="mt-7 flex items-end justify-between gap-3">
            <h2 className="text-2xl font-bold">Load these</h2>
            <span className="text-lg font-bold tabular-nums" role="status">
              {loaded} of {list.items.length} loaded
            </span>
          </div>
          <p className="text-lg text-neutral-700">Check the truck and the shop first. Tap each one when it&apos;s on the truck.</p>
          <ul className="mt-3 grid gap-3">
            {list.items.map((i) => {
              const on = isLoaded(i);
              return (
                <li key={i.skuId}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => toggle(i)}
                    className={`flex w-full items-center gap-4 rounded-2xl border-[3px] border-black p-4 text-left ${on ? "bg-lime/40" : "bg-white"}`}
                  >
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-[3px] border-black ${on ? "bg-lime" : "bg-white"}`}>
                      {on && <Check className="h-7 w-7" strokeWidth={4} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-xl font-bold leading-tight">{i.name}</span>
                      <span className="mt-1 block text-base text-neutral-700">
                        {i.jobs.length === 1 ? i.jobs[0].customer : i.jobs.map((j) => `${j.customer}: ${amount({ quantity: j.quantity, unit: i.unit })}`).join(" · ")}
                      </span>
                    </span>
                    <span className="shrink-0 text-2xl font-extrabold tabular-nums">{amount(i)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-5 text-base text-neutral-700">Quantities are what the job was priced with. Call the office if the job needs something different.</p>
        </>
      )}
    </main>
  );
}
