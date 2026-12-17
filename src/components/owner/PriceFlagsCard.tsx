"use client";

import { useEffect, useState } from "react";
import type { PriceFlag } from "@/lib/owner/priceFlags";
import { Card, Empty, SectionError } from "./ui";
import { dateTime } from "./format";

/** Price changes techs made in the tech invoice tool (earlybirdselectric.com/tech), last 14 days. */
export function PriceFlagsCard() {
  const [flags, setFlags] = useState<PriceFlag[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    fetch("/api/owner/price-flags", { cache: "no-store" })
      .then(async (r) => {
        const d = (await r.json()) as { flags?: PriceFlag[]; error?: string };
        if (!alive) return;
        if (!r.ok) setError(d.error ?? "Couldn't check for price changes.");
        else setFlags(d.flags ?? []);
      })
      .catch(() => alive && setError("Couldn't check for price changes."));
    return () => {
      alive = false;
    };
  }, []);
  return (
    <Card id="price-changes" title="Price changes by techs" subtitle="Lines where a tech changed the pricebook price in the tech invoice tool (last 14 days). Each one also has a pinned note on the job in ServiceTitan.">
      {error ? (
        <SectionError message={error} />
      ) : !flags ? (
        <p className="text-sm text-slate-400">Checking…</p>
      ) : flags.length === 0 ? (
        <Empty>No price changes in the last 14 days.</Empty>
      ) : (
        <ul className="grid gap-3">
          {flags.map((f, i) => (
            <li key={`${f.jobId}-${i}`} className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
              <div className="text-sm text-slate-300">
                Job #{f.jobNumber}
                {f.customer ? ` · ${f.customer}` : ""} · {f.at ? dateTime(f.at) : ""}
              </div>
              <pre className="mt-1 whitespace-pre-wrap font-sans text-sm text-white">{f.text}</pre>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
