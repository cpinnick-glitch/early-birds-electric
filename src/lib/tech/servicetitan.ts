// ServiceTitan reads/writes for the tech invoicing tool. A tech only ever sees jobs they are assigned to.
import { stFetch } from "@/lib/servicetitan";
import { pricebookIndex } from "./pricebook";
import { WRAP_UP_ITEMS, type EstimateItem, type InvoiceLine, type SaveRequest, type TechInvoice, type TechJob, type WrapUpRequest } from "./types";
import { ST_TECHNICIANS } from "./roster";

const TECH_NAMES = new Map(ST_TECHNICIANS.map((t) => [t.id, t.name]));

type Page<T> = { data?: T[]; hasMore?: boolean };
type StAppt = { id: number; jobId: number; start: string; end?: string | null; status?: string };
type StAssign = { appointmentId: number; technicianId: number; jobId?: number; active?: boolean };
type StJob = { id: number; jobNumber?: string; customerId: number; locationId?: number; jobTypeId?: number; jobStatus?: string; summary?: string };
type StInvoiceItem = {
  id: number;
  skuId?: number | null;
  skuName?: string;
  displayName?: string;
  description?: string;
  quantity?: number | string;
  price?: number | string;
  technicianId?: number | null;
};
type StInvoice = {
  id: number;
  job?: { id: number; number?: string } | null;
  customer?: { id: number; name?: string } | null;
  items?: StInvoiceItem[];
  exportId?: string | null;
  batch?: { id?: number; number?: string } | null;
  active?: boolean;
};

const num = (v: unknown) => {
  const n = typeof v === "number" ? v : Number(String(v ?? "").replace(/[$,]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const round2 = (n: number) => Math.round(n * 100) / 100;
const strip = (s: unknown) => String(s ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

const DAY = 24 * 60 * 60 * 1000;

let jobTypeCache: { at: number; map: Map<number, string> } | null = null;
async function jobTypeNames(): Promise<Map<number, string>> {
  if (jobTypeCache && Date.now() - jobTypeCache.at < 60 * 60 * 1000) return jobTypeCache.map;
  const map = new Map<number, string>();
  try {
    const res = await stFetch<Page<{ id: number; name: string }>>(`/jpm/v2/tenant/{tenant}/job-types?active=Any&pageSize=500`);
    for (const t of res.data ?? []) map.set(t.id, t.name);
  } catch {
    /* names are nice-to-have */
  }
  jobTypeCache = { at: Date.now(), map };
  return map;
}

/** Best number for the visit: the location's own contact first, then the customer's. Empty if there isn't one. */
async function contactPhone(locationId: number | undefined, customerId: number): Promise<string> {
  const paths = [locationId ? `locations/${locationId}` : "", `customers/${customerId}`].filter(Boolean);
  for (const path of paths) {
    try {
      const res = await stFetch<Page<{ type?: string; value?: string; active?: boolean }>>(`/crm/v2/tenant/{tenant}/${path}/contacts?pageSize=50`);
      const phones = (res.data ?? []).filter((c) => c.active !== false && /phone/i.test(c.type ?? "") && (c.value ?? "").replace(/\D/g, "").length >= 10);
      const best = phones.find((c) => /mobile/i.test(c.type ?? "")) ?? phones[0];
      if (best?.value) return best.value.trim();
    } catch (err) {
      console.error("[tech] contact read failed:", (err as Error).message);
    }
  }
  return "";
}

/** Visits assigned to this tech from 7 days ago through tomorrow, newest-relevant first. */
export async function getTechJobs(stTechId: number): Promise<TechJob[]> {
  const now = Date.now();
  const from = new Date(now - 7 * DAY).toISOString();
  const to = new Date(now + 2 * DAY).toISOString();
  const appts: StAppt[] = [];
  for (let page = 1; page <= 5; page++) {
    const res = await stFetch<Page<StAppt>>(
      `/jpm/v2/tenant/{tenant}/appointments?startsOnOrAfter=${from}&startsBefore=${to}&pageSize=200&page=${page}`,
    );
    appts.push(...(res.data ?? []));
    if (!res.hasMore) break;
  }
  const live = appts.filter((a) => a.status !== "Canceled");
  const mine = new Set<number>();
  for (let i = 0; i < live.length; i += 50) {
    const ids = live.slice(i, i + 50).map((a) => a.id);
    const res = await stFetch<Page<StAssign>>(
      `/dispatch/v2/tenant/{tenant}/appointment-assignments?appointmentIds=${ids.join(",")}&pageSize=200`,
    );
    for (const a of res.data ?? []) if (a.active !== false && a.technicianId === stTechId) mine.add(a.appointmentId);
  }
  const myAppts = live.filter((a) => mine.has(a.id));
  if (!myAppts.length) return [];

  // One row per job: keep the visit closest to now.
  const byJob = new Map<number, StAppt>();
  for (const a of myAppts) {
    const prev = byJob.get(a.jobId);
    if (!prev || Math.abs(Date.parse(a.start) - now) < Math.abs(Date.parse(prev.start) - now)) byJob.set(a.jobId, a);
  }
  const jobIds = [...byJob.keys()];
  const jobs = new Map<number, StJob>();
  for (let i = 0; i < jobIds.length; i += 50) {
    const res = await stFetch<Page<StJob>>(`/jpm/v2/tenant/{tenant}/jobs?ids=${jobIds.slice(i, i + 50).join(",")}&pageSize=50`);
    for (const j of res.data ?? []) jobs.set(j.id, j);
  }
  const custIds = [...new Set([...jobs.values()].map((j) => j.customerId))];
  const locIds = [...new Set([...jobs.values()].map((j) => j.locationId ?? 0).filter(Boolean))];
  const [customers, locations, types] = await Promise.all([
    (async () => {
      const m = new Map<number, string>();
      for (let i = 0; i < custIds.length; i += 50) {
        try {
          const r = await stFetch<Page<{ id: number; name: string }>>(`/crm/v2/tenant/{tenant}/customers?ids=${custIds.slice(i, i + 50).join(",")}&active=Any&pageSize=50`);
          for (const c of r.data ?? []) m.set(c.id, c.name);
        } catch {
          /* optional */
        }
      }
      return m;
    })(),
    (async () => {
      const m = new Map<number, { street: string; city: string; state: string }>();
      for (let i = 0; i < locIds.length; i += 50) {
        try {
          const r = await stFetch<Page<{ id: number; address?: { street?: string; city?: string; state?: string } }>>(
            `/crm/v2/tenant/{tenant}/locations?ids=${locIds.slice(i, i + 50).join(",")}&active=Any&pageSize=50`,
          );
          for (const l of r.data ?? []) m.set(l.id, { street: l.address?.street ?? "", city: l.address?.city ?? "", state: l.address?.state ?? "" });
        } catch {
          /* optional */
        }
      }
      return m;
    })(),
    jobTypeNames(),
  ]);

  const out: TechJob[] = [];
  for (const [jobId, a] of byJob) {
    const j = jobs.get(jobId);
    if (!j || j.jobStatus === "Canceled") continue;
    const loc = locations.get(j.locationId ?? 0);
    out.push({
      jobId,
      jobNumber: j.jobNumber ?? String(jobId),
      start: a.start,
      end: a.end ?? null,
      customer: customers.get(j.customerId) ?? "Customer",
      address: loc?.street ?? "",
      city: loc?.city ?? "",
      state: loc?.state ?? "",
      phone: "",
      jobType: types.get(j.jobTypeId ?? 0) ?? "",
      summary: strip(j.summary).slice(0, 1200),
      status: j.jobStatus ?? "",
    });
  }
  // Today's visits first (in time order), then the rest newest first.
  const dayKey = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date(iso));
  const today = dayKey(new Date().toISOString());
  const tomorrow = dayKey(new Date(now + DAY).toISOString());
  await Promise.all(
    out
      .filter((j) => [today, tomorrow].includes(dayKey(j.start)))
      .map(async (j) => {
        const st = jobs.get(j.jobId);
        if (st) j.phone = await contactPhone(st.locationId, st.customerId);
      }),
  );
  return out.sort((x, y) => {
    const xt = dayKey(x.start) === today ? 0 : 1;
    const yt = dayKey(y.start) === today ? 0 : 1;
    if (xt !== yt) return xt - yt;
    return xt === 0 ? x.start.localeCompare(y.start) : y.start.localeCompare(x.start);
  });
}

/** True if this tech is assigned to any visit on the job (checked before every read/write). */
export async function techOwnsJob(stTechId: number, jobId: number): Promise<boolean> {
  const appts = await stFetch<Page<StAppt>>(`/jpm/v2/tenant/{tenant}/appointments?jobId=${jobId}&pageSize=50`);
  const ids = (appts.data ?? []).map((a) => a.id);
  if (!ids.length) return false;
  const res = await stFetch<Page<StAssign>>(`/dispatch/v2/tenant/{tenant}/appointment-assignments?appointmentIds=${ids.join(",")}&pageSize=200`);
  return (res.data ?? []).some((a) => a.active !== false && a.technicianId === stTechId);
}

async function findInvoice(jobId: number): Promise<StInvoice | null> {
  const res = await stFetch<Page<StInvoice>>(`/accounting/v2/tenant/{tenant}/invoices?jobId=${jobId}&pageSize=10`);
  const list = (res.data ?? []).filter((i) => i.active !== false);
  return list[0] ?? null;
}

export async function getTechInvoice(jobId: number): Promise<TechInvoice | null> {
  const inv = await findInvoice(jobId);
  if (!inv) return null;
  const pb = await pricebookIndex();
  const lines: InvoiceLine[] = (inv.items ?? []).map((it) => {
    const sku = it.skuId ? pb.get(it.skuId) : undefined;
    return {
      itemId: it.id,
      skuId: it.skuId ?? null,
      name: strip(sku?.name || it.skuName || it.displayName || it.description || "Item"), // live pricebook name first
      description: strip(it.description || sku?.desc || ""),
      quantity: num(it.quantity),
      price: round2(num(it.price)),
      pricebookPrice: sku ? sku.price : null,
      addedBy: it.technicianId ? (TECH_NAMES.get(it.technicianId) ?? "Another tech") : null,
    };
  });
  const exported = Boolean(inv.exportId);
  return {
    invoiceId: inv.id,
    jobId,
    jobNumber: inv.job?.number ?? String(jobId),
    customer: inv.customer?.name ?? "",
    locked: exported,
    lockedReason: exported ? "This invoice was already sent to QuickBooks, so it can't be changed here. Call the office to fix it." : null,
    lines,
    total: round2(lines.reduce((s, l) => s + l.quantity * l.price, 0)),
  };
}

type StEstimate = {
  name?: string;
  active?: boolean;
  status?: { name?: string } | string | null;
  items?: { sku?: { id?: number } | null; qty?: number | string }[];
};

/** Items on the job's open and sold estimates. */
export async function readEstimateItems(jobId: number): Promise<EstimateItem[]> {
  const res = await stFetch<Page<StEstimate>>(`/sales/v2/tenant/{tenant}/estimates?jobId=${jobId}&active=True&pageSize=50`);
  const out: EstimateItem[] = [];
  for (const e of res.data ?? []) {
    const status = (typeof e.status === "string" ? e.status : e.status?.name) ?? "";
    if (e.active === false || /dismiss/i.test(status)) continue;
    for (const it of e.items ?? []) {
      if (it.sku?.id) out.push({ skuId: it.sku.id, quantity: num(it.qty), estimate: strip(e.name) || "Estimate", sold: /sold/i.test(status) });
    }
  }
  return out;
}

/** Same, but never throws: the invoice still loads if estimates can't be read. */
export async function getEstimateItems(jobId: number): Promise<EstimateItem[]> {
  try {
    return await readEstimateItems(jobId);
  } catch (err) {
    console.error("[tech] estimates read failed:", (err as Error).message);
    return [];
  }
}

export class SaveError extends Error {}

/**
 * Applies a tech's edits to the job's invoice: updates changed lines, adds new ones (one line per item,
 * duplicates merged), removes deleted ones. Prices come from the pricebook unless the tech gave a reason.
 * Returns the price changes so they can be noted on the job for the office.
 */
export async function saveTechInvoice(
  req: SaveRequest,
  tech: { stTechId: number; name: string },
): Promise<{
  priceChanges: { name: string; from: number; to: number; qty: number; reason: string }[];
  activity: string[];
  expect: { prevItemIds: number[]; addedSkuIds: number[]; removedIds: number[] };
}> {
  const inv = await findInvoice(req.jobId);
  if (!inv) throw new SaveError("This job doesn't have an invoice yet in ServiceTitan.");
  if (inv.exportId) throw new SaveError("This invoice was already sent to QuickBooks, so it can't be changed here. Call the office.");
  const pb = await pricebookIndex();
  const existing = new Map((inv.items ?? []).map((i) => [i.id, i]));

  // Merge duplicate new lines for the same item into one line.
  const merged = new Map<string, (typeof req.lines)[number]>();
  for (const l of req.lines) {
    const key = l.itemId ? `item:${l.itemId}` : `sku:${l.skuId}:${round2(l.price)}`;
    const prev = merged.get(key);
    if (prev && !l.itemId) prev.quantity += l.quantity;
    else merged.set(key, { ...l });
  }

  const priceChanges: { name: string; from: number; to: number; qty: number; reason: string }[] = [];
  const items: Record<string, unknown>[] = [];
  const activity: string[] = [];
  const itemName = (sku: { name: string } | undefined, ex?: StInvoiceItem) => strip(sku?.name || ex?.skuName || ex?.description || "Item");
  for (const l of merged.values()) {
    const qty = Math.round(Number(l.quantity) * 100) / 100;
    if (!(qty > 0) || qty > 10000) throw new SaveError("Every quantity has to be at least 1.");
    const sku = pb.get(l.skuId);
    const ex = l.itemId ? existing.get(l.itemId) : undefined;
    if (l.itemId && !ex) continue; // removed in ServiceTitan meanwhile
    if (!sku && !ex) throw new SaveError("One of the items isn't in the pricebook anymore. Remove it and add it again.");
    const pbPrice = sku ? sku.price : num(ex?.price);
    const price = round2(Number(l.price));
    if (!(price >= 0) || price > 1_000_000) throw new SaveError("A price isn't valid.");
    const oldPrice = ex ? round2(num(ex.price)) : pbPrice;
    const changed = Math.abs(price - pbPrice) > 0.009 && Math.abs(price - oldPrice) > 0.009;
    if (changed) {
      const reason = String(l.priceReason ?? "").trim();
      if (reason.length < 3) throw new SaveError(`Type a reason for the price change on "${sku?.name ?? "an item"}".`);
      priceChanges.push({ name: sku?.name ?? strip(ex?.skuName), from: pbPrice, to: price, qty, reason: reason.slice(0, 300) });
    }
    if (ex) {
      if (round2(num(ex.quantity)) === qty && round2(num(ex.price)) === price) continue; // unchanged
      const was = round2(num(ex.quantity));
      activity.push(`Changed ${itemName(sku, ex)}: qty ${was} -> ${qty}${round2(num(ex.price)) !== price ? `, $${round2(num(ex.price)).toFixed(2)} -> $${price.toFixed(2)} each` : ""}`);
      items.push({ id: ex.id, quantity: qty, unitPrice: price, description: ex.description ?? sku?.desc ?? sku?.name ?? "" });
    } else {
      items.push({ skuId: l.skuId, quantity: qty, unitPrice: price, description: sku!.desc || sku!.name, technicianId: tech.stTechId });
      activity.push(`Added ${itemName(sku)} x${qty} @ $${price.toFixed(2)}`);
    }
  }

  for (const id of req.removeItemIds) {
    const ex = existing.get(id);
    if (!ex) continue;
    activity.push(`Removed ${itemName(ex.skuId ? pb.get(ex.skuId) : undefined, ex)} x${round2(num(ex.quantity))}`);
    await stFetch(`/accounting/v2/tenant/{tenant}/invoices/${inv.id}/items/${id}`, { method: "DELETE" });
  }
  if (items.length) {
    await stFetch(`/accounting/v2/tenant/{tenant}/invoices/${inv.id}`, { method: "PATCH", body: JSON.stringify({ items }) });
  }
  return {
    priceChanges,
    activity,
    expect: {
      prevItemIds: [...existing.keys()],
      addedSkuIds: items.filter((i) => !("id" in i)).map((i) => Number(i.skuId)),
      removedIds: req.removeItemIds.filter((id) => existing.has(id)),
    },
  };
}

/**
 * ServiceTitan can take a few seconds to show a save. Re-read until the invoice shows it (up to ~6 s),
 * so the tech never sees an item they just added "disappear".
 */
export async function readInvoiceAfterSave(
  jobId: number,
  expect: { prevItemIds: number[]; addedSkuIds: number[]; removedIds: number[] },
): Promise<TechInvoice | null> {
  const prev = new Set(expect.prevItemIds);
  let inv: TechInvoice | null = null;
  for (const wait of [0, 800, 1200, 1600, 2400]) {
    if (wait) await new Promise((r) => setTimeout(r, wait));
    inv = await getTechInvoice(jobId);
    if (!inv) return inv;
    const ids = new Set(inv.lines.map((l) => l.itemId));
    const removedGone = expect.removedIds.every((id) => !ids.has(id));
    const fresh = inv.lines.filter((l) => l.itemId !== null && !prev.has(l.itemId)).map((l) => l.skuId);
    const addedThere = expect.addedSkuIds.every((sku) => fresh.includes(sku));
    if (removedGone && addedThere) return inv;
  }
  return inv;
}

/** Leaves an office-only note on the job saying which tech changed the invoice and what they did. */
export async function noteInvoiceActivity(jobId: number, techName: string, activity: string[]): Promise<boolean> {
  if (!activity.length) return true;
  const text = `INVOICE UPDATED by ${techName} (tech invoice tool):\n` + activity.map((a) => `- ${a}`).join("\n");
  try {
    await stFetch(`/jpm/v2/tenant/{tenant}/jobs/${jobId}/notes`, { method: "POST", body: JSON.stringify({ text: text.slice(0, 3900), pinToTop: false }) });
    return true;
  } catch (err) {
    console.error("[tech] couldn't add invoice activity note:", (err as Error).message);
    return false;
  }
}

/** Saves the tech's "Before you leave" checklist as an office-only note on the job. Throws if it can't be saved. */
export async function saveWrapUp(req: WrapUpRequest, techName: string): Promise<void> {
  const inv = await findInvoice(req.jobId);
  const total = round2((inv?.items ?? []).reduce((s, i) => s + num(i.quantity) * num(i.price), 0));
  const zeroReason = req.zeroReason.trim();
  const timeReason = req.timeReason.trim();
  if (total <= 0 && zeroReason.length < 3) throw new SaveError("This invoice is $0. Add what's missing and save it, or type why it should be $0.");
  if (req.time !== "on" && timeReason.length < 3) throw new SaveError("Type a quick reason for the time.");
  const done = new Set(req.done);
  const missed = WRAP_UP_ITEMS.filter((i) => !done.has(i.key));
  const time = { on: "Time: about what was planned", long: "RAN LONG", short: "RAN SHORT" }[req.time];
  const text = [
    `JOB WRAP-UP by ${techName}:`,
    `- ${time}${req.time !== "on" ? `. Reason: ${timeReason}` : ""}`,
    `- Invoice before tax: $${total.toFixed(2)}${total <= 0 ? `. Why it's $0: ${zeroReason}` : ""}`,
    missed.length ? `- NOT CHECKED OFF: ${missed.map((i) => i.label).join("; ")}` : "- Everything on the checklist is done",
  ].join("\n");
  await stFetch(`/jpm/v2/tenant/{tenant}/jobs/${req.jobId}/notes`, { method: "POST", body: JSON.stringify({ text: text.slice(0, 3900), pinToTop: false }) });
}

/** Leaves an internal note on the job (office only, not the customer) for every price change. */
export async function notePriceChanges(
  jobId: number,
  techName: string,
  changes: { name: string; from: number; to: number; qty: number; reason: string }[],
): Promise<boolean> {
  if (!changes.length) return true;
  const money = (n: number) => `$${n.toFixed(2)}`;
  const text =
    `PRICE CHANGED by ${techName} (tech invoice tool):\n` +
    changes.map((c) => `- ${c.name} x${c.qty}: ${money(c.from)} -> ${money(c.to)}. Reason: ${c.reason}`).join("\n");
  try {
    await stFetch(`/jpm/v2/tenant/{tenant}/jobs/${jobId}/notes`, { method: "POST", body: JSON.stringify({ text, pinToTop: true }) });
    return true;
  } catch (err) {
    console.error("[tech] couldn't add price-change note:", (err as Error).message);
    return false;
  }
}

/** Office-only note on a job. False if ServiceTitan didn't take it. */
export async function addJobNote(jobId: number, text: string): Promise<boolean> {
  try {
    await stFetch(`/jpm/v2/tenant/{tenant}/jobs/${jobId}/notes`, { method: "POST", body: JSON.stringify({ text: text.slice(0, 3900), pinToTop: false }) });
    return true;
  } catch (err) {
    console.error("[tech] couldn't add a job note:", (err as Error).message);
    return false;
  }
}
