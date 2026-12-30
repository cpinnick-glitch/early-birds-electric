// "Today's inventory": the material a tech needs for all of today's jobs, added up into one list.
// Parts come live from ServiceTitan (the job's invoice, its sold estimates, and the materials linked to each flat rate).
import { getPricebook } from "./pricebook";
import { getTechInvoice, getTechJobs, readEstimateItems } from "./servicetitan";
import type { LoadItem, LoadJob, LoadList, PbItem, TechJob } from "./types";

const PER_FOOT = /\s*-?\s*\(?PER (FT|FOOT)\)?\.?\s*$/i;
const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(d);

export type JobWork = { job: TechJob; work: { skuId: number; quantity: number }[] | null }; // null = couldn't be read

export function buildLoadList(date: string, jobs: JobWork[], pb: Map<number, PbItem>): LoadList {
  const items = new Map<number, LoadItem>();
  const outJobs: LoadJob[] = [];
  for (const { job, work } of jobs) {
    const base = { jobId: job.jobId, jobNumber: job.jobNumber, start: job.start, customer: job.customer };
    if (!work) {
      outJobs.push({ ...base, status: "error", missing: [] });
      continue;
    }
    const need = new Map<number, number>();
    const add = (skuId: number, q: number) => need.set(skuId, (need.get(skuId) ?? 0) + q);
    const missing = new Set<string>();
    for (const w of work) {
      const sku = pb.get(w.skuId);
      if (!sku || !(w.quantity > 0)) continue;
      if (sku.t !== "S") add(sku.id, w.quantity);
      else if (sku.mats?.length) for (const m of sku.mats) add(m.skuId, m.quantity * w.quantity);
      else if (/^FR-(?!00)\d/i.test(sku.code)) missing.add(`${sku.code}: ${sku.name}`);
    }
    for (const [skuId, raw] of need) {
      const quantity = Math.round(raw * 100) / 100;
      const name = pb.get(skuId)?.name ?? "Part no longer in the pricebook (ask the office)";
      const item = items.get(skuId) ?? { skuId, name: name.replace(PER_FOOT, ""), quantity: 0, unit: PER_FOOT.test(name) ? "ft" : "each", jobs: [] };
      item.quantity = Math.round((item.quantity + quantity) * 100) / 100;
      item.jobs.push({ jobNumber: job.jobNumber, customer: job.customer, quantity });
      items.set(skuId, item);
    }
    outJobs.push({ ...base, status: need.size ? "ok" : "none", missing: [...missing] });
  }
  return { date, items: [...items.values()].sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true })), jobs: outJobs };
}

/** What's on the invoice, plus anything on a sold estimate that hasn't made it to the invoice yet. */
async function readWork(jobId: number): Promise<{ skuId: number; quantity: number }[]> {
  const [invoice, estimates] = await Promise.all([getTechInvoice(jobId), readEstimateItems(jobId)]);
  const work = (invoice?.lines ?? []).flatMap((l) => (l.skuId ? [{ skuId: l.skuId, quantity: l.quantity }] : []));
  const onInvoice = new Set(work.map((w) => w.skuId));
  for (const e of estimates) if (e.sold && !onInvoice.has(e.skuId)) work.push({ skuId: e.skuId, quantity: e.quantity });
  return work;
}

export async function getLoadList(stTechId: number): Promise<LoadList> {
  const date = dayKey(new Date());
  const [allJobs, pb] = await Promise.all([getTechJobs(stTechId), getPricebook()]);
  const today = allJobs.filter((j) => dayKey(new Date(j.start)) === date);
  const jobs = await Promise.all(
    today.map(async (job): Promise<JobWork> => {
      try {
        return { job, work: await readWork(job.jobId) };
      } catch (err) {
        console.error(`[tech] parts for job ${job.jobId} failed:`, (err as Error).message);
        return { job, work: null };
      }
    }),
  );
  return buildLoadList(date, jobs, new Map(pb.items.map((i) => [i.id, i])));
}
