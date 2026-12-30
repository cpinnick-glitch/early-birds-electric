"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, ChevronRight, ClipboardList, Lock, Minus, Plus, Search, Trash2, X } from "lucide-react";
import type { Coverage, EstimateItem, InvoiceLine, PbItem, Pricebook, SaveLine, TechInvoice } from "@/lib/tech/types";
import { indexItems, search, type Indexed } from "./search";
import { JobPhotos } from "./JobPhotos";
import { JobTimer } from "./JobTimer";
import { SignaturePad } from "./SignaturePad";
import { WrapUp } from "./WrapUp";

type Line = {
  key: string;
  itemId: number | null;
  skuId: number | null;
  name: string;
  desc: string;
  qty: number;
  price: number;
  pbPrice: number | null;
  reason: string;
  orig: { qty: number; price: number } | null; // as saved in ServiceTitan
  addedBy?: string | null;
};

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
let keySeq = 0;
const newKey = () => `k${++keySeq}`;

function toLines(inv: TechInvoice): Line[] {
  return inv.lines.map((l: InvoiceLine) => ({
    key: newKey(),
    itemId: l.itemId,
    skuId: l.skuId,
    name: l.name,
    desc: l.description,
    qty: l.quantity,
    price: l.price,
    pbPrice: l.pricebookPrice,
    addedBy: l.addedBy,
    reason: "",
    orig: { qty: l.quantity, price: l.price },
  }));
}

export function InvoiceBuilder({ jobId, techName }: { jobId: number; techName: string }) {
  const [invoice, setInvoice] = useState<TechInvoice | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [removed, setRemoved] = useState<Line[]>([]);
  const [estimateItems, setEstimateItems] = useState<EstimateItem[]>([]);
  const [pb, setPb] = useState<Pricebook | null>(null);
  const [pbError, setPbError] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [picker, setPicker] = useState(false);
  const [toast, setToast] = useState("");
  const [priceFor, setPriceFor] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      const [invRes, pbRes] = await Promise.all([
        fetch(`/api/tech/invoice?jobId=${jobId}`, { cache: "no-store" }),
        pb ? Promise.resolve(null) : fetch("/api/tech/pricebook"),
      ]);
      if (invRes.status === 401) {
        window.location.href = "/tech";
        return;
      }
      const invData = (await invRes.json()) as { invoice?: TechInvoice; estimateItems?: EstimateItem[]; error?: string };
      if (!invRes.ok || !invData.invoice) throw new Error(invData.error ?? "Couldn't load the invoice.");
      setInvoice(invData.invoice);
      setLines(toLines(invData.invoice));
      setEstimateItems(invData.estimateItems ?? []);
      setRemoved([]);
      if (pbRes) {
        if (pbRes.ok) {
          setPb((await pbRes.json()) as Pricebook);
          setPbError(false);
        } else setPbError(true);
      }
    } catch (e) {
      setLoadError((!(e instanceof TypeError) && (e as Error).message) || "Couldn't load the invoice. Check your signal and try again.");
    }
  }, [jobId, pb]);

  useEffect(() => {
    // Fetch the invoice + pricebook once when the page opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const locked = invoice?.locked ?? false;
  const dirty = removed.length > 0 || lines.some((l) => !l.orig || l.orig.qty !== l.qty || l.orig.price !== l.price);
  const total = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const editable = (l: Line) => !locked && l.skuId !== null;

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const flash = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  };

  const qtyOf = (skuId: number) => lines.filter((l) => l.skuId === skuId).reduce((s, l) => s + l.qty, 0);

  const addItem = (item: PbItem) => {
    if (locked) return;
    setSavedAt(null);
    // Same item already on the invoice at the normal price? Bump its quantity instead of a new line.
    const existing = lines.find((l) => l.skuId === item.id && Math.abs(l.price - item.price) < 0.005);
    if (existing) {
      setLines((ls) => ls.map((l) => (l.key === existing.key ? { ...l, qty: l.qty + 1 } : l)));
      flash(`${item.name}: now ${existing.qty + 1}`);
      return;
    }
    const back = removed.find((r) => r.skuId === item.id);
    if (back) {
      setRemoved((rs) => rs.filter((r) => r.key !== back.key));
      setLines((ls) => [...ls, { ...back, qty: 1 }]);
    } else {
      setLines((ls) => [
        ...ls,
        { key: newKey(), itemId: null, skuId: item.id, name: item.name, desc: item.desc, qty: 1, price: item.price, pbPrice: item.price, reason: "", orig: null },
      ]);
    }
    flash(`Added ${item.name}`);
  };

  const setQty = (key: string, qty: number) => {
    setSavedAt(null);
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(9999, Math.round(qty * 100) / 100)) } : l)));
  };

  const decItem = (skuId: number) => {
    const l = [...lines].reverse().find((x) => x.skuId === skuId);
    if (!l) return;
    if (l.qty > 1) setQty(l.key, l.qty - 1);
    else removeLine(l.key);
  };

  const removeLine = (key: string) => {
    setSavedAt(null);
    const l = lines.find((x) => x.key === key);
    if (!l) return;
    setLines((ls) => ls.filter((x) => x.key !== key));
    if (l.itemId) setRemoved((rs) => [...rs, l]);
    setConfirmRemove(null);
    flash(`Removed ${l.name}`);
  };

  const save = async () => {
    if (!invoice || !dirty || saving) return;
    const missingReason = lines.find((l) => l.pbPrice !== null && Math.abs(l.price - l.pbPrice) > 0.009 && (!l.orig || l.orig.price !== l.price) && l.reason.trim().length < 3);
    if (missingReason) {
      setSaveError(`Type a reason for the price change on "${missingReason.name}".`);
      setPriceFor(missingReason.key);
      return;
    }
    setSaving(true);
    setSaveError("");
    const payload: SaveLine[] = lines
      .filter((l) => l.skuId !== null && (!l.orig || l.orig.qty !== l.qty || l.orig.price !== l.price))
      .map((l) => ({ itemId: l.itemId, skuId: l.skuId as number, quantity: l.qty, price: l.price, priceReason: l.reason || undefined }));
    try {
      const res = await fetch("/api/tech/invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId, lines: payload, removeItemIds: removed.map((r) => r.itemId).filter(Boolean) }),
      });
      if (res.status === 401) {
        window.location.href = "/tech";
        return;
      }
      const data = (await res.json()) as { invoice?: TechInvoice; error?: string };
      if (!res.ok || !data.invoice) throw new Error(data.error ?? "Saving didn't work. Try again.");
      setInvoice(data.invoice);
      setLines(toLines(data.invoice));
      setRemoved([]);
      setSavedAt(Date.now());
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setSaveError((!(e instanceof TypeError) && (e as Error).message) || "Saving didn't work. Check your signal and try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loadError && !invoice) {
    return (
      <main className="mx-auto max-w-xl px-4 pt-6">
        <BackLink dirty={false} />
        <p className="mt-6 rounded-xl border-[3px] border-black bg-red-100 p-5 text-xl font-semibold" role="alert">
          {loadError}
        </p>
        <button type="button" onClick={() => void load()} className="mt-5 min-h-16 w-full rounded-xl border-[3px] border-black bg-lime text-2xl font-bold">
          Try again
        </button>
      </main>
    );
  }
  if (!invoice) return <main className="mx-auto max-w-xl px-4 pt-10 text-2xl">Loading the invoice…</main>;

  const covered = pb ? coveredWork(pb, lines, estimateItems) : [];
  const priceLine = lines.find((l) => l.key === priceFor) ?? null;

  return (
    <main className="mx-auto max-w-xl px-4 pb-44 pt-5">
      <BackLink dirty={dirty} />
      <div className="mt-3">
        <div className="text-lg font-semibold text-neutral-700">Job #{invoice.jobNumber}</div>
        <h1 className="text-3xl font-bold leading-tight">{invoice.customer || "Invoice"}</h1>
      </div>

      <JobTimer jobId={jobId} />

      {locked && (
        <p className="mt-4 flex gap-3 rounded-xl border-[3px] border-black bg-amber-100 p-4 text-xl font-semibold">
          <Lock className="mt-1 h-6 w-6 shrink-0" /> {invoice.lockedReason}
        </p>
      )}
      {savedAt && !dirty && (
        <p className="mt-4 flex items-center gap-3 rounded-xl border-[3px] border-black bg-lime p-4 text-xl font-bold" role="status">
          <Check className="h-7 w-7 shrink-0" strokeWidth={3} /> Saved to ServiceTitan. You can still add or change things.
        </p>
      )}

      {covered.length > 0 && <JobCovers items={covered} />}

      <div className="mt-6 flex items-end justify-between">
        <h2 className="text-2xl font-bold">On this invoice</h2>
        <span className="text-lg text-neutral-700">{lines.length} item{lines.length === 1 ? "" : "s"}</span>
      </div>

      {lines.length === 0 && (
        <p className="mt-3 rounded-xl border-[3px] border-dashed border-black p-5 text-xl text-neutral-700">Nothing on it yet. Tap “Add items” below.</p>
      )}

      <ul className="mt-3 grid gap-4">
        {lines.map((l) => {
          const changedPrice = l.pbPrice !== null && Math.abs(l.price - l.pbPrice) > 0.009;
          return (
            <li key={l.key} className="rounded-2xl border-[3px] border-black bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xl font-bold leading-tight">{l.name}</div>
                  {l.desc && l.desc.toLowerCase() !== l.name.toLowerCase() && <div className="mt-1 text-base text-neutral-700">{l.desc}</div>}
                  {!l.orig && <span className="mt-2 inline-block rounded-full bg-black px-3 py-0.5 text-sm font-bold text-white">NEW, NOT SAVED</span>}
                  {l.orig && l.addedBy && <div className="mt-1 text-base text-neutral-600">Added by {l.addedBy}</div>}
                  {l.skuId === null && <div className="mt-1 text-base font-semibold text-neutral-600">Added in ServiceTitan. Change it there.</div>}
                </div>
                {editable(l) && (
                  <button
                    type="button"
                    onClick={() => setConfirmRemove(l.key)}
                    aria-label={`Remove ${l.name}`}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-[3px] border-black active:bg-red-200"
                  >
                    <Trash2 className="h-6 w-6" />
                  </button>
                )}
              </div>

              {confirmRemove === l.key && (
                <div className="mt-3 flex items-center gap-3 rounded-xl bg-red-100 p-3">
                  <span className="flex-1 text-lg font-bold">Remove this item?</span>
                  <button type="button" onClick={() => removeLine(l.key)} className="min-h-12 rounded-xl border-[3px] border-black bg-red-600 px-4 text-lg font-bold text-white">
                    Remove
                  </button>
                  <button type="button" onClick={() => setConfirmRemove(null)} className="min-h-12 rounded-xl border-[3px] border-black bg-white px-4 text-lg font-bold">
                    Keep
                  </button>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <QtyStepper value={l.qty} disabled={!editable(l)} onChange={(q) => setQty(l.key, q)} />
                <div className="ml-auto text-right">
                  <div className="text-2xl font-extrabold tabular-nums">{money(l.qty * l.price)}</div>
                  <div className="text-base text-neutral-700 tabular-nums">{money(l.price)} each</div>
                </div>
              </div>
              {changedPrice && (
                <div className="mt-2 rounded-lg bg-amber-100 px-3 py-2 text-base font-semibold">
                  Price changed (pricebook {money(l.pbPrice!)}){l.reason ? `: ${l.reason}` : ""}
                </div>
              )}
              {editable(l) && (
                <button type="button" onClick={() => setPriceFor(l.key)} className="mt-3 text-lg font-semibold underline underline-offset-4">
                  Change price
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {!locked && (
        <button
          type="button"
          onClick={() => setPicker(true)}
          disabled={!pb}
          className="mt-6 flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl border-[3px] border-black bg-white text-2xl font-bold shadow-[5px_5px_0_#000] active:bg-lime disabled:opacity-50"
        >
          <Plus className="h-8 w-8" /> {pb ? "Add items" : pbError ? "Pricebook didn't load" : "Loading pricebook…"}
        </button>
      )}

      {pbError && !pb && !locked && (
        <button type="button" onClick={() => void load()} className="mt-3 w-full text-lg font-semibold underline underline-offset-4">
          Tap to try loading the pricebook again
        </button>
      )}

      <JobPhotos jobId={jobId} />
      <SignaturePad jobId={jobId} jobNumber={invoice.jobNumber} customer={invoice.customer} total={invoice.total} dirty={dirty} />
      <WrapUp
        jobId={jobId}
        total={total}
        dirty={dirty}
        plannedHours={covered.filter((c) => c.committed).reduce((s, c) => s + (c.covers.hours ?? 0) * c.qty, 0)}
      />

      {/* Sticky total + save */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t-[3px] border-black bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto max-w-xl">
          {saveError && (
            <p className="mb-2 rounded-lg bg-red-100 px-3 py-2 text-lg font-semibold" role="alert">
              {saveError}
            </p>
          )}
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-base text-neutral-700">Total (before tax)</div>
              <div className="text-3xl font-extrabold tabular-nums">{money(total)}</div>
            </div>
            {!locked && (
              <button
                type="button"
                onClick={() => void save()}
                disabled={!dirty || saving}
                className="min-h-16 rounded-2xl border-[3px] border-black bg-lime px-5 text-xl font-extrabold disabled:bg-neutral-200 disabled:text-neutral-500"
              >
                {saving ? "Saving…" : dirty ? "Save to ServiceTitan" : "Saved"}
              </button>
            )}
          </div>
        </div>
      </div>

      {toast && (
        <div className="pointer-events-none fixed inset-x-4 bottom-28 z-50 mx-auto max-w-md rounded-xl border-[3px] border-black bg-black px-4 py-3 text-center text-lg font-bold text-white" role="status">
          {toast}
        </div>
      )}

      {picker && pb && (
        <Picker
          pb={pb}
          qtyOf={qtyOf}
          onAdd={addItem}
          onDec={decItem}
          onClose={() => setPicker(false)}
          count={lines.length}
        />
      )}

      {priceLine && (
        <PriceDialog
          line={priceLine}
          techName={techName}
          onCancel={() => setPriceFor(null)}
          onSave={(price, reason) => {
            setSavedAt(null);
            setLines((ls) => ls.map((x) => (x.key === priceLine.key ? { ...x, price, reason } : x)));
            setPriceFor(null);
            setSaveError("");
          }}
        />
      )}
    </main>
  );
}

type CoveredItem = { skuId: number; name: string; qty: number; from: string; committed: boolean; covers: Coverage };

/** Flat rates on this job's invoice (saved or not) plus its open and sold estimates, each listed once. */
function coveredWork(pb: Pricebook, lines: Line[], estimateItems: EstimateItem[]): CoveredItem[] {
  const byId = new Map(pb.items.map((i) => [i.id, i]));
  const out = new Map<number, CoveredItem>();
  for (const l of lines) {
    const item = l.skuId ? byId.get(l.skuId) : undefined;
    if (!item?.covers) continue;
    const prev = out.get(item.id);
    if (prev) prev.qty += l.qty;
    else out.set(item.id, { skuId: item.id, name: item.name, qty: l.qty, from: "On the invoice", committed: true, covers: item.covers });
  }
  for (const e of [...estimateItems].sort((a, b) => Number(b.sold) - Number(a.sold))) {
    const item = byId.get(e.skuId);
    if (!item?.covers || out.has(item.id)) continue;
    out.set(item.id, { skuId: item.id, name: item.name, qty: e.quantity, from: `${e.sold ? "Sold estimate" : "Estimate, not sold yet"}: ${e.estimate}`, committed: e.sold, covers: item.covers });
  }
  return [...out.values()];
}

function JobCovers({ items }: { items: CoveredItem[] }) {
  return (
    <section aria-label="What this job covers" className="mt-6 rounded-2xl border-[3px] border-black bg-lime/25 p-4">
      <h2 className="flex items-center gap-2 text-2xl font-bold">
        <ClipboardList className="h-7 w-7 shrink-0" /> What this job covers
      </h2>
      <p className="mt-1 text-base text-neutral-700">For techs only. These parts are already in the price, so don&apos;t add them again.</p>
      <ul className="mt-3 grid gap-3">
        {items.map((i) => (
          <li key={i.skuId} className="rounded-xl border-[3px] border-black bg-white p-4">
            <div className="text-xl font-bold leading-tight">
              {i.covers.code}: {i.name}
            </div>
            <div className="mt-1 text-base text-neutral-700">{i.from}</div>
            {i.qty > 1 && <div className="mt-1 text-base font-bold">{i.qty} of these. The list below is for each one.</div>}
            <CoverageDetails covers={i.covers} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function CoverageDetails({ covers }: { covers: Coverage }) {
  return (
    <div className="mt-3 text-lg">
      <div className="font-bold">Already included</div>
      <ul className="mt-1 list-disc pl-6">
        <li>All labor{covers.hours ? ` (planned for ${covers.hours} hour${covers.hours === 1 ? "" : "s"} for the whole crew)` : ""}</li>
        {covers.parts.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      {covers.parts.length === 0 && covers.code !== "FR-00" && <p className="mt-1 text-base text-neutral-700">No parts are linked to this one in ServiceTitan. Ask the office if you&apos;re not sure.</p>}
      {covers.note && (
        <>
          <div className="mt-3 font-bold">Good to know</div>
          <p className="mt-1">{covers.note}</p>
        </>
      )}
    </div>
  );
}

function BackLink({ dirty }: { dirty: boolean }) {
  return (
    <Link
      href="/tech"
      onClick={(e) => {
        if (dirty && !window.confirm("You have changes that aren't saved. Leave anyway?")) e.preventDefault();
      }}
      className="inline-flex min-h-12 items-center gap-2 text-xl font-bold"
    >
      <ArrowLeft className="h-7 w-7" /> My jobs
    </Link>
  );
}

function QtyStepper({ value, onChange, disabled }: { value: number; onChange: (n: number) => void; disabled?: boolean }) {
  const [editing, setEditing] = useState<string | null>(null);
  const text = editing ?? String(value);
  const setText = (t: string) => setEditing(t);
  return (
    <div className="flex items-center gap-2" aria-label="Quantity">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= 1}
        aria-label="One less"
        className="flex h-14 w-14 items-center justify-center rounded-xl border-[3px] border-black bg-white active:bg-lime disabled:opacity-30"
      >
        <Minus className="h-8 w-8" strokeWidth={3} />
      </button>
      <input
        inputMode="decimal"
        value={text}
        disabled={disabled}
        onChange={(e) => setText(e.target.value.replace(/[^\d.]/g, "").slice(0, 7))}
        onBlur={() => {
          const n = Number(text);
          if (Number.isFinite(n) && n > 0) onChange(n);
          setEditing(null);
        }}
        onFocus={(e) => e.target.select()}
        aria-label="Quantity"
        className="h-14 w-20 rounded-xl border-[3px] border-black text-center text-2xl font-extrabold tabular-nums disabled:bg-neutral-100"
      />
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={disabled}
        aria-label="One more"
        className="flex h-14 w-14 items-center justify-center rounded-xl border-[3px] border-black bg-lime active:bg-lime-300 disabled:opacity-30"
      >
        <Plus className="h-8 w-8" strokeWidth={3} />
      </button>
    </div>
  );
}

function PriceDialog({ line, onCancel, onSave }: { line: Line; techName: string; onCancel: () => void; onSave: (price: number, reason: string) => void }) {
  const [price, setPrice] = useState(line.price.toFixed(2));
  const [reason, setReason] = useState(line.reason);
  const [err, setErr] = useState("");
  const normal = line.pbPrice;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center" role="dialog" aria-modal="true" aria-label="Change price">
      <div className="w-full max-w-xl rounded-t-3xl border-t-[3px] border-black bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:rounded-3xl sm:border-[3px]">
        <h2 className="text-2xl font-bold">Change price</h2>
        <div className="mt-1 text-lg">{line.name}</div>
        {normal !== null && <div className="mt-1 text-lg text-neutral-700">Pricebook price: {money(normal)} each</div>}
        <label className="mt-5 block text-lg font-bold" htmlFor="new-price">
          New price (each)
        </label>
        <div className="mt-1 flex items-center rounded-xl border-[3px] border-black px-3 focus-within:ring-4 focus-within:ring-lime">
          <span className="text-2xl font-bold">$</span>
          <input
            id="new-price"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, "").slice(0, 10))}
            onFocus={(e) => e.target.select()}
            className="h-14 w-full px-2 text-2xl font-bold outline-none focus-visible:outline-none"
          />
        </div>
        <label className="mt-4 block text-lg font-bold" htmlFor="price-reason">
          Why? (the office sees this)
        </label>
        <textarea
          id="price-reason"
          value={reason}
          onChange={(e) => setReason(e.target.value.slice(0, 300))}
          rows={3}
          placeholder="Example: customer bought the fixture, longer run than normal"
          className="mt-1 w-full rounded-xl border-[3px] border-black p-3 text-xl outline-none"
        />
        {err && (
          <p className="mt-2 text-lg font-semibold text-red-700" role="alert">
            {err}
          </p>
        )}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button type="button" onClick={onCancel} className="min-h-14 rounded-xl border-[3px] border-black bg-white text-xl font-bold">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              const n = Math.round(Number(price) * 100) / 100;
              if (!Number.isFinite(n) || n < 0) return setErr("Enter a price, like 45.00");
              const back = normal !== null && Math.abs(n - normal) < 0.005;
              if (!back && reason.trim().length < 3) return setErr("Type why the price is different.");
              onSave(n, back ? "" : reason.trim());
            }}
            className="min-h-14 rounded-xl border-[3px] border-black bg-lime text-xl font-extrabold"
          >
            Use this price
          </button>
        </div>
        {normal !== null && Math.abs(line.price - normal) > 0.009 && (
          <button type="button" onClick={() => onSave(normal, "")} className="mt-4 w-full text-lg font-semibold underline underline-offset-4">
            Put it back to the pricebook price ({money(normal)})
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------------- Add items: search the whole pricebook, most used, or browse ---------------- */

type CatNode = { id: number; name: string; children: CatNode[]; items: PbItem[]; count: number };

function buildTree(pb: Pricebook): CatNode[] {
  const nodes = new Map<number, CatNode>();
  for (const [id, c] of Object.entries(pb.categories)) {
    if (c.active === false) continue;
    nodes.set(Number(id), { id: Number(id), name: c.name, children: [], items: [], count: 0 });
  }
  for (const item of pb.items) for (const c of item.cats) nodes.get(c)?.items.push(item);
  const roots: CatNode[] = [];
  for (const [id, n] of nodes) {
    const parent = pb.categories[String(id)]?.parent;
    const p = parent ? nodes.get(parent) : undefined;
    if (p) p.children.push(n);
    else roots.push(n);
  }
  const count = (n: CatNode): number => (n.count = n.items.length + n.children.reduce((s, c) => s + count(c), 0));
  roots.forEach(count);
  const prune = (list: CatNode[]): CatNode[] =>
    list
      .filter((n) => n.count > 0)
      .map((n) => ({ ...n, children: prune(n.children), items: [...n.items].sort((a, b) => a.name.localeCompare(b.name)) }))
      .sort((a, b) => a.name.localeCompare(b.name));
  return prune(roots);
}

function Picker({
  pb,
  qtyOf,
  onAdd,
  onDec,
  onClose,
  count,
}: {
  pb: Pricebook;
  qtyOf: (skuId: number) => number;
  onAdd: (i: PbItem) => void;
  onDec: (skuId: number) => void;
  onClose: () => void;
  count: number;
}) {
  const [q, setQ] = useState("");
  const [path, setPath] = useState<CatNode[]>([]);
  const index = useMemo<Indexed[]>(() => indexItems(pb.items), [pb]);
  const tree = useMemo(() => buildTree(pb), [pb]);
  const byId = useMemo(() => new Map(pb.items.map((i) => [i.id, i])), [pb]);
  const boost = useMemo(() => new Set(pb.mostUsed), [pb]);
  const mostUsed = useMemo(() => pb.mostUsed.map((id) => byId.get(id)).filter((x): x is PbItem => !!x).slice(0, 25), [pb, byId]);
  const results = useMemo(() => (q.trim() ? search(index, q, boost, 60) : []), [index, q, boost]);
  const here = path[path.length - 1];
  const listRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    listRef.current?.scrollTo({ top: 0 });
  }, [path, q]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const row = (item: PbItem) => <ItemRow key={item.id} item={item} qty={qtyOf(item.id)} onAdd={() => onAdd(item)} onDec={() => onDec(item.id)} />;

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-white" role="dialog" aria-modal="true" aria-label="Add items">
      <div className="border-b-[3px] border-black px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">Add items</h2>
          <button type="button" onClick={onClose} className="flex min-h-14 items-center gap-2 rounded-xl border-[3px] border-black bg-lime px-5 text-xl font-extrabold">
            <Check className="h-7 w-7" /> Done ({count})
          </button>
        </div>
        <div className="mx-auto mt-3 flex max-w-xl items-center gap-2 rounded-xl border-[3px] border-black px-3 focus-within:ring-4 focus-within:ring-lime">
          <Search className="h-7 w-7 shrink-0" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search: gfci, 20 amp breaker, 12/2…"
            className="h-14 w-full text-xl outline-none focus-visible:outline-none"
            enterKeyHint="search"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="p-2">
              <X className="h-7 w-7" />
            </button>
          )}
        </div>
      </div>

      <div ref={listRef} className="flex-1 overflow-y-auto overscroll-contain px-4 pb-16">
        <div className="mx-auto max-w-xl">
          {q.trim() ? (
            <>
              <div className="mt-4 text-lg font-semibold text-neutral-700">
                {results.length ? `${results.length === 60 ? "Top 60" : results.length} result${results.length === 1 ? "" : "s"}` : "Nothing found. Try fewer or different words."}
              </div>
              <ul className="mt-2 grid gap-3">{results.map(row)}</ul>
            </>
          ) : here ? (
            <>
              <button type="button" onClick={() => setPath((p) => p.slice(0, -1))} className="mt-4 inline-flex min-h-12 items-center gap-2 text-xl font-bold">
                <ArrowLeft className="h-7 w-7" /> {path.length > 1 ? path[path.length - 2].name : "All categories"}
              </button>
              <h3 className="mt-2 text-2xl font-extrabold">{here.name}</h3>
              {here.children.length > 0 && (
                <div className="mt-3 grid gap-3">
                  {here.children.map((c) => (
                    <CatButton key={c.id} node={c} onClick={() => setPath((p) => [...p, c])} />
                  ))}
                </div>
              )}
              {here.items.length > 0 && <ul className="mt-4 grid gap-3">{here.items.map(row)}</ul>}
            </>
          ) : (
            <>
              {mostUsed.length > 0 && (
                <>
                  <h3 className="mt-5 text-xl font-extrabold uppercase tracking-wide">Most used</h3>
                  <ul className="mt-2 grid gap-3">{mostUsed.map(row)}</ul>
                </>
              )}
              <h3 className="mt-8 text-xl font-extrabold uppercase tracking-wide">Browse the pricebook</h3>
              <div className="mt-2 grid gap-3">
                {tree.map((c) => (
                  <CatButton key={c.id} node={c} onClick={() => setPath([c])} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function CatButton({ node, onClick }: { node: CatNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-16 w-full items-center justify-between gap-3 rounded-xl border-[3px] border-black bg-white px-4 text-left active:bg-lime">
      <span className="text-xl font-bold">{node.name}</span>
      <span className="flex items-center gap-1 text-lg text-neutral-600">
        {node.count} <ChevronRight className="h-7 w-7 text-black" />
      </span>
    </button>
  );
}

function ItemRow({ item, qty, onAdd, onDec }: { item: PbItem; qty: number; onAdd: () => void; onDec: () => void }) {
  return (
    <li className={`rounded-xl border-[3px] border-black p-3 ${qty ? "bg-lime/25" : "bg-white"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xl font-bold leading-tight">{item.name}</div>
          {item.desc && item.desc.toLowerCase() !== item.name.toLowerCase() && <div className="mt-0.5 text-base text-neutral-700">{item.desc}</div>}
        </div>
        <div className="shrink-0 text-xl font-extrabold tabular-nums">{money(item.price)}</div>
      </div>
      {item.covers && (
        <details className="mt-2">
          <summary className="min-h-12 cursor-pointer py-2 text-lg font-semibold underline underline-offset-4">What&apos;s included</summary>
          <CoverageDetails covers={item.covers} />
        </details>
      )}
      <div className="mt-3 flex items-center justify-end gap-2">
        {qty > 0 ? (
          <>
            <span className="mr-auto text-lg font-bold">On invoice: {qty}</span>
            <button type="button" onClick={onDec} aria-label={`One less ${item.name}`} className="flex h-14 w-14 items-center justify-center rounded-xl border-[3px] border-black bg-white">
              <Minus className="h-8 w-8" strokeWidth={3} />
            </button>
            <button type="button" onClick={onAdd} aria-label={`One more ${item.name}`} className="flex h-14 w-14 items-center justify-center rounded-xl border-[3px] border-black bg-lime">
              <Plus className="h-8 w-8" strokeWidth={3} />
            </button>
          </>
        ) : (
          <button type="button" onClick={onAdd} className="flex min-h-14 items-center gap-2 rounded-xl border-[3px] border-black bg-lime px-5 text-xl font-extrabold">
            <Plus className="h-7 w-7" strokeWidth={3} /> Add
          </button>
        )}
      </div>
    </li>
  );
}
