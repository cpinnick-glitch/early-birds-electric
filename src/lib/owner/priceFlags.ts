// Price changes techs made in the tech invoice tool. Each one leaves a pinned job note that starts with
// "PRICE CHANGED by" (see src/lib/tech/servicetitan.ts); this finds those notes on recently changed jobs.
import { stFetch } from "@/lib/servicetitan";

export type PriceFlag = { jobId: number; jobNumber: string; customer: string; at: string; text: string };

type Page<T> = { data?: T[]; hasMore?: boolean };
const DAYS = 14;
let cache: { at: number; flags: PriceFlag[] } | null = null;

export async function getPriceFlags(): Promise<PriceFlag[]> {
  if (cache && Date.now() - cache.at < 5 * 60 * 1000) return cache.flags;
  const since = new Date(Date.now() - DAYS * 86400000).toISOString();
  const jobs: { id: number; jobNumber?: string; customerId: number }[] = [];
  for (let page = 1; page <= 5; page++) {
    const res = await stFetch<Page<{ id: number; jobNumber?: string; customerId: number }>>(
      `/jpm/v2/tenant/{tenant}/jobs?modifiedOnOrAfter=${since}&pageSize=200&page=${page}`,
    );
    jobs.push(...(res.data ?? []));
    if (!res.hasMore) break;
  }
  const flags: PriceFlag[] = [];
  const queue = [...jobs];
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let j = queue.shift(); j; j = queue.shift()) {
        try {
          const res = await stFetch<Page<{ text?: string; createdOn?: string }>>(`/jpm/v2/tenant/{tenant}/jobs/${j.id}/notes?pageSize=50`);
          for (const n of res.data ?? []) {
            if ((n.text ?? "").startsWith("PRICE CHANGED by") && (n.createdOn ?? "") >= since) {
              flags.push({ jobId: j.id, jobNumber: j.jobNumber ?? String(j.id), customer: String(j.customerId), at: n.createdOn ?? "", text: n.text ?? "" });
            }
          }
        } catch {
          /* skip a job we can't read */
        }
      }
    }),
  );
  // Customer names
  const ids = [...new Set(flags.map((f) => f.customer))];
  if (ids.length) {
    try {
      const res = await stFetch<Page<{ id: number; name: string }>>(`/crm/v2/tenant/{tenant}/customers?ids=${ids.slice(0, 50).join(",")}&active=Any&pageSize=50`);
      const names = new Map((res.data ?? []).map((c) => [String(c.id), c.name]));
      for (const f of flags) f.customer = names.get(f.customer) ?? "";
    } catch {
      for (const f of flags) f.customer = "";
    }
  }
  flags.sort((a, b) => b.at.localeCompare(a.at));
  cache = { at: Date.now(), flags };
  return flags;
}
