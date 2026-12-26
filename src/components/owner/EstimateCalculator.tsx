"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Copy, Plus, Save, Search, Trash2 } from "lucide-react";
import {
  EDITIONS,
  JURIS_CHOICES,
  calculate,
  editionNote,
  legacyJuris,
  num,
  resolveJurisdiction,
  type CatalogItem,
  type Edition,
  type EstimateInput,
  type UnitKey,
} from "@/lib/owner/estimate";

const SAVED_KEY = "ebe-owner-estimates";
const DRAFT_KEY = "ebe-owner-estimate-draft";

const usd = (x: number, d = 0) =>
  (x < 0 ? "−" : "") + "$" + Math.abs(x).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

const inputCls =
  "mt-1 w-full min-h-11 rounded-lg border border-grey-500 bg-navy-900 px-3 py-2 text-base text-white [color-scheme:dark] focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/40";
const smallInputCls =
  "w-24 min-h-9 rounded-md border border-grey-500 bg-navy-900 px-2 py-1 text-right text-sm text-white focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/40";

/** A number box that lets you type freely ("1.", "") and reports the parsed number. */
function NumBox({ value, onChange, className, step = "any", label, id }: { value: number; onChange: (n: number) => void; className?: string; step?: string; label?: string; id?: string }) {
  // Remounted (new key) whenever a job is loaded, so it starts from the loaded value.
  const [text, setText] = useState(String(value));
  return (
    <input
      id={id}
      type="number"
      inputMode="decimal"
      step={step}
      min={0}
      aria-label={label}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(num(e.target.value));
      }}
      className={className ?? inputCls}
    />
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-semibold text-slate-200">
      {label}
      {hint && <span className="block text-xs font-normal text-slate-400">{hint}</span>}
      {children}
    </label>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (b: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-slate-200">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-electric-500" />
      {label}
    </label>
  );
}

function Block({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-grey-600 bg-navy-800 p-4 sm:p-6">
      <h2 className="text-lg font-bold text-white">{title}</h2>
      {sub && <p className="mt-0.5 text-sm text-slate-400">{sub}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

const grid = "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3";

type Saved = { s: EstimateInput; quote: number; at: number };

/** Bring an older saved estimate up to date (new fields, new options, old city keys). */
function upgrade(x: Partial<EstimateInput>, blank: EstimateInput): EstimateInput {
  const b = JSON.parse(JSON.stringify(blank)) as EstimateInput;
  const out = { ...b, ...x } as EstimateInput;
  out.juris = legacyJuris(String(out.juris ?? ""));
  out.units = { ...b.units, ...(x.units ?? {}) };
  out.opts = { ...b.opts, ...(x.opts ?? {}) };
  return out;
}

const GROUP_ORDER = (catalog: CatalogItem[]) => Array.from(new Set(catalog.map((c) => c.group)));

export function EstimateCalculator({ name, blank, presets, catalog }: { name: string; blank: EstimateInput; presets: EstimateInput[]; catalog: CatalogItem[] }) {
  const fresh = () => JSON.parse(JSON.stringify(blank)) as EstimateInput;
  const [optQuery, setOptQuery] = useState("");
  const [cityText, setCityText] = useState<string | null>(null);
  const [s, setS] = useState<EstimateInput>(() => JSON.parse(JSON.stringify(presets[0] ?? blank)));
  const [loadKey, setLoadKey] = useState(0);
  const [msg, setMsg] = useState("");
  const [saved, setSaved] = useState<Saved[]>([]);

  // Put back the last draft and the saved list (this browser only).
  useEffect(() => {
    try {
      const d = localStorage.getItem(DRAFT_KEY);
      if (d) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- restore the draft once on mount (browser only)
        setS(upgrade(JSON.parse(d), blank));
        setLoadKey((k) => k + 1);
      }
      setSaved(JSON.parse(localStorage.getItem(SAVED_KEY) || "[]"));
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(s));
    } catch {}
  }, [s]);

  const c = useMemo(() => calculate(s), [s]);
  const j = resolveJurisdiction(s.juris);
  const applyCity = (value: string) => {
    const r = resolveJurisdiction(value);
    setS((p) => ({ ...p, juris: value, ed: r.status === "custom" ? p.ed : r.ed, local: r.local.map((x) => ({ ...x })) }));
    setCityText(null);
    setLoadKey((k) => k + 1);
  };
  const setOpt = (id: string, k: "q" | "m" | "h", v: number) =>
    setS((p) => ({ ...p, opts: { ...p.opts, [id]: { ...p.opts[id], [k]: v } } }));
  const picked = catalog.filter((it) => num(s.opts[it.id]?.q) !== 0);
  const set = <K extends keyof EstimateInput>(k: K, v: EstimateInput[K]) => setS((p) => ({ ...p, [k]: v }));
  const say = (m: string) => {
    setMsg(m);
    window.setTimeout(() => setMsg(""), 4000);
  };
  const load = (x: EstimateInput, label: string) => {
    setS(upgrade(JSON.parse(JSON.stringify(x)), blank));
    setCityText(null);
    setLoadKey((k) => k + 1);
    say(`Loaded ${label}.`);
  };

  const n = (k: keyof EstimateInput, step = "any") => (
    <NumBox key={`${String(k)}-${loadKey}`} value={s[k] as number} onChange={(v) => set(k, v as never)} step={step} />
  );

  const codeNote = editionNote(s.ed);

  const own = c.yours > 0;
  const belowFloor = c.quote > 0 && c.quote < c.floorPrice;
  const other = c.codeTotal + c.wire + c.local + c.site + c.addOns + c.permit;
  const parts = [
    { l: "Labor", v: c.labor, cls: "bg-sky-500" },
    { l: "Materials", v: Math.max(0, c.materials - c.fixtureCut), cls: "bg-sky-300" },
    { l: "Code, wire, local, site, options, add-ons, permit", v: other + c.optMaterial, cls: "bg-slate-400" },
    { l: "Profit", v: Math.max(0, c.profit), cls: "bg-electric-500" },
  ];
  const partsTotal = parts.reduce((a, p) => a + p.v, 0) || 1;

  const copy = async () => {
    const lines = [
      `${s.name || "Estimate"} — ${j.label}, NEC ${s.ed}`,
      `${num(s.sf).toLocaleString()} sq ft · ${j.county ? `${j.county} County` : "location typed in"}`,
      `Price: ${usd(c.quote)} (${c.sf ? usd(c.quote / c.sf, 2) : "—"}/sq ft), margin ${(c.margin * 100).toFixed(1)}%`,
      `Recommended ${usd(c.rec)} · floor ${usd(c.floorPrice)} · builder supplies fixtures ${usd(c.recBuilder)}`,
      `Cost ${usd(c.cost, 2)}: labor ${usd(c.labor)}, materials ${usd(c.materials)}, permit ${usd(c.permit)}, code ${usd(c.codeTotal)}, A/C wire ${usd(c.wire)}, local ${usd(c.local)}, site ${usd(c.site)}, add-ons ${usd(c.addOns)}${c.fixtureCut ? `, fixtures −${usd(c.fixtureCut)}` : ""}`,
      `Max tech hrs for ${num(s.target)}%: ${c.maxHrs.toFixed(1)} · Billing: ${usd((c.quote * s.rough) / 100)} rough / ${usd((c.quote * (100 - s.rough)) / 100)} final`,
      ...(picked.length
        ? ["Options:", ...picked.map((it) => {
            const o = s.opts[it.id];
            return `  ${o.q} × ${it.n}: ${usd(num(o.q) * num(o.m))} material, ${(num(o.q) * num(o.h)).toFixed(1)} hrs`;
          })]
        : []),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      say("Summary copied.");
    } catch {
      say("The browser blocked copying.");
    }
  };
  const save = () => {
    const next = [{ s: JSON.parse(JSON.stringify(s)), quote: c.quote, at: Date.now() }, ...saved].slice(0, 30);
    setSaved(next);
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      say("Saved in this browser.");
    } catch {
      say("This browser blocked saving.");
    }
  };
  const removeSaved = (i: number) => {
    const next = saved.filter((_, k) => k !== i);
    setSaved(next);
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {}
  };

  const kv: [string, React.ReactNode][] = [
    [`Recommended (${num(s.target)}%)`, usd(c.rec)],
    ["If we supply fixtures", usd(c.recUs)],
    ["If builder supplies fixtures", usd(c.recBuilder)],
    [`Floor (${num(s.floor)}%)`, usd(c.floorPrice)],
  ];
  const kvPrice: [string, React.ReactNode][] = [
    ["Margin", <span key="m" className={belowFloor ? "text-red-400" : undefined}>{(c.margin * 100).toFixed(1)}%{belowFloor ? " · below floor" : ""}</span>],
    ["Profit", usd(c.profit)],
    ["Markup on cost", c.cost > 0 ? `${((c.quote / c.cost - 1) * 100).toFixed(1)}%` : "—"],
    [`Max tech hrs to hit ${num(s.target)}%`, c.maxHrs.toFixed(1)],
    [`Rough-in bill (${num(s.rough)}%)`, usd((c.quote * s.rough) / 100)],
    ["Final bill", usd((c.quote * (100 - s.rough)) / 100)],
  ];
  const kvCost: [string, React.ReactNode][] = [
    [`Labor (${c.totalHours.toFixed(1)} tech-hrs)`, usd(c.labor)],
    ["Materials", usd(c.materials)],
    ["Permit", usd(c.permit)],
    ["Code package", usd(c.codeTotal)],
    ["6/2 A/C wire", usd(c.wire)],
    ["Local rules", usd(c.local)],
    ["Site items", usd(c.site)],
    [`Options (${picked.length} picked, ${c.optHours.toFixed(1)} hrs in labor)`, usd(c.optMaterial)],
    ["Add-ons", usd(c.addOns)],
    ["Fixtures (builder supplies)", c.fixtureCut ? usd(-c.fixtureCut) : "$0"],
  ];

  return (
    <div className="min-h-screen pb-16">
      <header className="border-b border-grey-600 bg-navy-950/95">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Image src="/eb-logo-white.png" alt="Early Birds Electric logo" width={340} height={369} className="h-11 w-auto" />
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-white sm:text-lg">New construction estimate calculator</h1>
              <p className="truncate text-xs text-slate-400">Signed in as {name} · owner only, shows our costs and margins</p>
            </div>
          </div>
          <Link href="/owner/dashboard" className="inline-flex items-center gap-2 rounded-lg border border-grey-500 px-3 py-2 text-sm font-semibold text-slate-200 hover:border-electric-500 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 pt-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* ---------- Price panel ---------- */}
        <aside className="lg:order-2">
          <div className="space-y-4 lg:sticky lg:top-4">
            <div className="rounded-2xl border border-electric-500/50 bg-navy-800 p-5">
              <div className="text-sm text-slate-300">{own ? "Your price" : `Recommended price at ${num(s.target)}% margin`}</div>
              <div className="mt-1 text-4xl font-extrabold tabular-nums text-electric-400 sm:text-5xl">{usd(c.quote)}</div>
              <div className="mt-1 font-semibold text-white">{c.sf > 0 ? `${usd(c.quote / c.sf, 2)} per sq ft` : "Enter square feet for $/sq ft"}</div>
              {[["Prices", kv], [`At ${own ? "your price" : "recommended price"}`, kvPrice], ["Cost breakdown", kvCost]].map(([h, rows]) => (
                <div key={h as string} className="mt-4 border-t border-grey-600 pt-3">
                  <div className="mb-1 text-sm font-bold text-white">{h as string}</div>
                  <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm">
                    {(rows as [string, React.ReactNode][]).map(([k, v]) => (
                      <div key={k} className="contents">
                        <dt className="text-slate-300">{k}</dt>
                        <dd className="text-right font-semibold tabular-nums text-white">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
              <div className="mt-2 flex items-baseline justify-between border-t border-grey-600 pt-3">
                <span className="font-bold text-white">Total cost</span>
                <span className="text-lg font-extrabold tabular-nums text-white">{usd(c.cost, 2)}</span>
              </div>
              <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-navy-900" aria-hidden>
                {parts.map((p) => (
                  <span key={p.l} className={p.cls} style={{ width: `${(p.v / partsTotal) * 100}%` }} />
                ))}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-400">
                {parts.map((p) => (
                  <span key={p.l} className="inline-flex items-center gap-1">
                    <i className={`inline-block h-2.5 w-2.5 rounded-sm ${p.cls}`} />
                    {p.l}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={copy} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-electric-500 px-4 py-2 text-sm font-bold text-black hover:bg-electric-400">
                <Copy className="h-4 w-4" /> Copy summary
              </button>
              <button onClick={save} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-grey-500 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-electric-500 hover:text-white">
                <Save className="h-4 w-4" /> Save
              </button>
              <button onClick={() => load(fresh(), "a blank job")} className="min-h-11 rounded-lg border border-grey-500 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-electric-500 hover:text-white">
                Clear
              </button>
            </div>
            <p className="min-h-5 text-sm text-electric-400" role="status">{msg}</p>
            <div className="rounded-2xl border border-grey-600 bg-navy-800 p-4">
              <div className="text-sm font-bold text-white">Saved in this browser</div>
              {saved.length === 0 ? (
                <p className="mt-1 text-sm text-slate-400">Nothing saved yet.</p>
              ) : (
                <ul className="mt-2 divide-y divide-grey-600 text-sm">
                  {saved.map((x, i) => (
                    <li key={x.at} className="flex items-center justify-between gap-2 py-1.5">
                      <span className="truncate text-slate-200">{x.s.name || "Untitled"} · {usd(x.quote)}</span>
                      <span className="flex shrink-0 gap-2">
                        <button onClick={() => load({ ...fresh(), ...x.s }, x.s.name || "the estimate")} className="text-electric-400 hover:underline">Open</button>
                        <button onClick={() => removeSaved(i)} className="text-slate-400 hover:text-red-400" aria-label="Delete saved estimate"><Trash2 className="h-4 w-4" /></button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </aside>

        {/* ---------- Inputs ---------- */}
        <main className="space-y-6 lg:order-1">
          <Block title="Load a job" sub="The five December bids are built in. Load one to check the math, or start blank.">
            <div className="flex flex-wrap gap-2">
              {presets.map((p) => (
                <button key={p.name} onClick={() => load(p, p.name)} className="min-h-11 rounded-full border border-grey-500 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-electric-500 hover:text-white">
                  {p.name}
                </button>
              ))}
              <button onClick={() => load(fresh(), "a blank job")} className="min-h-11 px-3 text-sm font-semibold text-electric-400 hover:underline">Blank job</button>
            </div>
          </Block>

          <Block title="Job and house">
            <div className={grid}>
              <Field label="Job name">
                <input type="text" value={s.name} onChange={(e) => set("name", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Square feet" hint="As on the plans (frame / under roof)">{n("sf", "1")}</Field>
              <Field label="Bedrooms">{n("beds", "1")}</Field>
              <Field label="Bathrooms">{n("baths", "0.5")}</Field>
              <Field label="Stories">{n("stories", "1")}</Field>
            </div>
            <button
              onClick={() => {
                if (!s.beds && !s.baths) return say("Enter bedrooms and bathrooms first.");
                setS((p) => ({ ...p, afci: p.beds + 7, df: 5, gfr: Math.ceil(p.baths) * 2 + 6 }));
                setLoadKey((k) => k + 1);
                say(`Set AFCI ${s.beds + 7} (bedrooms + 7), dual-function 5, GFCI receptacles ${Math.ceil(s.baths) * 2 + 6} (2 per bath + 6). Check against the plans.`);
              }}
              className="mt-4 min-h-11 rounded-lg border border-grey-500 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-electric-500 hover:text-white"
            >
              Suggest breaker counts from bedrooms and baths
            </button>
          </Block>

          <Block title="Code and city" sub="The city sets the code edition and local rules. You can change the edition by hand.">
            <div className={grid}>
              <Field label="City, town or county" hint="All 597 Oklahoma cities and towns, plus unincorporated county areas. Type to search, or type any place.">
                <input
                  type="text"
                  list="ok-places"
                  value={cityText ?? s.juris}
                  onChange={(e) => {
                    const v = e.target.value;
                    setCityText(v);
                    if (JURIS_CHOICES.some((x) => x.value === v)) applyCity(v);
                  }}
                  onBlur={() => {
                    if (cityText !== null && cityText.trim() && cityText !== s.juris) applyCity(cityText.trim());
                    else setCityText(null);
                  }}
                  className={inputCls}
                  autoComplete="off"
                />
                <datalist id="ok-places">
                  {JURIS_CHOICES.map((x) => (
                    <option key={x.value} value={x.value} label={x.label} />
                  ))}
                </datalist>
              </Field>
              <Field label="NEC edition" hint="Set by the city. Change it if the inspector says otherwise.">
                <select value={s.ed} onChange={(e) => set("ed", e.target.value as Edition)} className={inputCls}>
                  {EDITIONS.map((e) => (
                    <option key={e} value={e}>NEC {e}</option>
                  ))}
                </select>
              </Field>
            </div>
            <div className={`mt-4 rounded-xl border p-4 text-sm ${j.status !== "researched" ? "border-yellow-500/40 bg-yellow-500/10 text-yellow-100" : "border-grey-600 bg-navy-900 text-slate-300"}`}>
              <div className="font-bold text-white">
                {j.label}
                {j.county ? ` · ${j.county} County` : ""}
                <span className="ml-2 text-xs font-semibold text-slate-300">
                  {j.status === "researched" ? "City code on file" : j.status === "state" ? "State minimum — verify with the city" : "Typed in — set the code by hand"}
                </span>
              </div>
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {j.notes.map((x) => <li key={x}>{x}</li>)}
                {j.ed !== s.ed && j.status !== "custom" && <li>This location&apos;s default is NEC {j.ed}. You have set {s.ed} by hand.</li>}
              </ul>
              {j.source && <p className="mt-2 text-xs text-slate-400">Source: {j.source}</p>}
            </div>
          </Block>

          <Block title="Code package" sub="Quantities come from the counts here. Unit costs are the extra over standard parts and are editable.">
            <div className={grid}>
              <Field label="AFCI breakers" hint="Bedrooms, living, halls, closets">{n("afci", "1")}</Field>
              <Field label="Dual-function breakers" hint="Kitchen counters, dishwasher, laundry">{n("df", "1")}</Field>
              <Field label="GFCI receptacles" hint="Garage, exterior, baths, sprinkler">{n("gfr", "1")}</Field>
              <Field label="A/C condensers" hint="One 6/2 coil and one A/C GFCI each">{n("ac", "1")}</Field>
              <Check label="Electric dryer" checked={s.dryerE} onChange={(b) => set("dryerE", b)} />
              <Check label="Electric range" checked={s.rangeE} onChange={(b) => set("rangeE", b)} />
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b border-grey-600 text-left text-xs text-slate-400">
                    <th className="py-2 pr-2 font-semibold">Item</th>
                    <th className="py-2 px-2 text-right font-semibold">Qty</th>
                    <th className="py-2 px-2 text-right font-semibold">Unit</th>
                    <th className="py-2 pl-2 text-right font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {c.code.map((x) => (
                    <tr key={x.key} className="border-b border-grey-700">
                      <td className="py-2 pr-2 text-slate-200">
                        {x.n}
                        <span className="block text-xs text-slate-400">NEC {x.ref}</span>
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums text-slate-200">{x.q}</td>
                      <td className="py-2 px-2 text-right">
                        {x.editable ? (
                          <NumBox
                            key={`${x.key}-${loadKey}`}
                            value={s.units[x.key as UnitKey]}
                            onChange={(v) => setS((p) => ({ ...p, units: { ...p.units, [x.key]: v } }))}
                            className={smallInputCls}
                            label={`${x.n} unit cost`}
                          />
                        ) : (
                          <span className="tabular-nums text-slate-200">{usd(x.u)}</span>
                        )}
                      </td>
                      <td className="py-2 pl-2 text-right font-semibold tabular-nums text-white">{usd(x.t)}</td>
                    </tr>
                  ))}
                  <tr>
                    <td className="py-2 font-bold text-white" colSpan={3}>Code package total</td>
                    <td className="py-2 text-right font-bold tabular-nums text-white">{usd(c.codeTotal)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 rounded-xl border border-grey-600 bg-navy-900 p-3 text-sm text-slate-300">{codeNote}</p>
          </Block>

          <Block title="Labor" sub="Both crews on one house: 5 techs × 10 hrs × 2.5 days = 125 tech-hrs. Current plan is 120.">
            <div className={grid}>
              <Field label="Tech hours">{n("hrs", "1")}</Field>
              <Field label="Loaded rate ($ per tech-hr)" hint="Wages + tax $26.56, overhead, owner pay">{n("rate", "0.01")}</Field>
              <Field label="Crew speed (%)" hint="100 = as planned, 90 = 10% faster">{n("speed", "1")}</Field>
            </div>
          </Block>

          <Block title="Materials, permit and wire">
            <div className={grid}>
              <Field label="Materials ($ per sq ft)" hint="Manchester Green actuals; includes fixtures">{n("mat", "0.01")}</Field>
              <Field label="Permit ($)">{n("permit", "1")}</Field>
              <Field label="6/2 NM-B coil, 125 ft ($)" hint="One per A/C condenser">{n("coil", "1")}</Field>
            </div>
          </Block>

          <Block title="Light fixtures" sub="Materials already include fixtures. If the builder or owner supplies them, their cost comes off.">
            <div className={grid}>
              <Field label="Who supplies fixtures">
                <select value={s.fix} onChange={(e) => set("fix", e.target.value as "us" | "builder")} className={inputCls}>
                  <option value="us">We supply</option>
                  <option value="builder">Builder or owner supplies</option>
                </select>
              </Field>
              <Field label="Disc lights (count)">{n("disc", "1")}</Field>
              <Field label="Disc light ($ each)">{n("discU", "0.01")}</Field>
              <Field label="Other fixtures (count)" hint="Vanity, porch, flush, closet">{n("oth", "1")}</Field>
              <Field label="Other fixture ($ each)">{n("othU", "0.01")}</Field>
            </div>
          </Block>

          <Block title="Local rules" sub="Loaded from the city. Edit, remove or add lines for anything the city or builder requires.">
            {s.local.length === 0 && <p className="text-sm text-slate-400">No local extras for this location.</p>}
            <ul className="space-y-2">
              {s.local.map((x, i) => (
                <li key={`local-${i}-${loadKey}`} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 text-sm">
                  <input
                    type="text"
                    value={x.n}
                    aria-label="Local rule"
                    onChange={(e) => setS((p) => ({ ...p, local: p.local.map((y, k) => (k === i ? { ...y, n: e.target.value } : y)) }))}
                    className="min-h-9 w-full rounded-md border border-grey-500 bg-navy-900 px-2 py-1 text-sm text-white focus:border-electric-500 focus:outline-none"
                  />
                  <NumBox value={x.c} label={`${x.n} cost`} className={smallInputCls} onChange={(v) => setS((p) => ({ ...p, local: p.local.map((y, k) => (k === i ? { ...y, c: v } : y)) }))} />
                  <button onClick={() => setS((p) => ({ ...p, local: p.local.filter((_, k) => k !== i) }))} className="p-2 text-slate-400 hover:text-red-400" aria-label="Remove local rule">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setS((p) => ({ ...p, local: [...p.local, { n: "", c: 0 }] }))}
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg border border-grey-500 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-electric-500 hover:text-white"
            >
              <Plus className="h-4 w-4" /> Add a local rule
            </button>
          </Block>

          <Block
            title="Options and extras"
            sub={`${catalog.length} items beyond the standard house: service, appliances, HVAC, lighting, low voltage, EV, generator, pool, site and job costs. Set a quantity to include one. Material cost and tech-hours are editable; hours are added to labor.`}
          >
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <input
                type="search"
                value={optQuery}
                onChange={(e) => setOptQuery(e.target.value)}
                placeholder="Search options (e.g. EV, generator, fan, data)"
                aria-label="Search options"
                className={`${inputCls} !mt-0 pl-9`}
              />
            </label>
            <div className="mt-4 space-y-3">
              {GROUP_ORDER(catalog).map((g) => {
                const items = catalog.filter((it) => it.group === g && (!optQuery || `${it.n} ${it.note ?? ""} ${it.group}`.toLowerCase().includes(optQuery.toLowerCase())));
                if (!items.length) return null;
                const used = items.filter((it) => num(s.opts[it.id]?.q) !== 0);
                const groupCost = used.reduce((a, it) => a + num(s.opts[it.id].q) * (num(s.opts[it.id].m) + num(s.opts[it.id].h) * num(s.rate) * (num(s.speed) / 100)), 0);
                return (
                  <details key={g} open={!!optQuery || used.length > 0} className="rounded-xl border border-grey-600 bg-navy-900">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 font-semibold text-white">
                      <span>{g}</span>
                      <span className="text-sm font-normal text-slate-400">{used.length ? `${used.length} picked · ${usd(groupCost)} with labor` : `${items.length} item${items.length === 1 ? "" : "s"}`}</span>
                    </summary>
                    <div className="overflow-x-auto px-2 pb-2">
                      <table className="w-full min-w-[620px] text-sm">
                        <thead>
                          <tr className="border-b border-grey-600 text-left text-xs text-slate-400">
                            <th className="py-2 pr-2 font-semibold">Item</th>
                            <th className="px-1 py-2 text-right font-semibold">Qty</th>
                            <th className="px-1 py-2 text-right font-semibold">Material each</th>
                            <th className="px-1 py-2 text-right font-semibold">Hrs each</th>
                            <th className="py-2 pl-1 text-right font-semibold">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((it) => {
                            const o = s.opts[it.id] ?? { q: 0, m: it.m, h: it.h };
                            const total = num(o.q) * (num(o.m) + num(o.h) * num(s.rate) * (num(s.speed) / 100));
                            return (
                              <tr key={it.id} className={`border-b border-grey-700 ${num(o.q) ? "bg-electric-500/5" : ""}`}>
                                <td className="py-2 pr-2 text-slate-200">
                                  {it.n} <span className="text-xs text-slate-400">({it.unit})</span>
                                  {it.note && <span className="block text-xs text-slate-400">{it.note}</span>}
                                </td>
                                <td className="px-1 py-2 text-right">
                                  <NumBox key={`${it.id}-q-${loadKey}`} value={o.q} label={`${it.n} quantity`} className={`${smallInputCls} !w-16`} onChange={(v) => setOpt(it.id, "q", v)} />
                                </td>
                                <td className="px-1 py-2 text-right">
                                  <NumBox key={`${it.id}-m-${loadKey}`} value={o.m} label={`${it.n} material each`} className={smallInputCls} onChange={(v) => setOpt(it.id, "m", v)} />
                                </td>
                                <td className="px-1 py-2 text-right">
                                  <NumBox key={`${it.id}-h-${loadKey}`} value={o.h} label={`${it.n} hours each`} className={`${smallInputCls} !w-20`} onChange={(v) => setOpt(it.id, "h", v)} />
                                </td>
                                <td className="py-2 pl-1 text-right font-semibold tabular-nums text-white">{usd(total)}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </details>
                );
              })}
            </div>
            <p className="mt-3 text-sm text-slate-400">
              Picked: {picked.length} · material {usd(c.optMaterial)} · {c.optHours.toFixed(1)} tech-hrs ({usd(c.optLabor)} labor). Prices marked HD were checked at Home Depot in Dec 2026; the rest are starting estimates.
            </p>
          </Block>

          <Block title="Site items" sub="Trenching is excluded unless you add it under add-ons.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Check label="Well pump circuit" checked={s.well} onChange={(b) => set("well", b)} />
              <Field label="Well pump ($)">{n("wellC", "1")}</Field>
              <Check label="Aerobic septic circuit" checked={s.aer} onChange={(b) => set("aer", b)} />
              <Field label="Aerobic septic ($)">{n("aerC", "1")}</Field>
            </div>
          </Block>

          <Block title="Add-ons" sub="Anything else: EV charger, generator inlet, extra circuits, trenching. Each line adds qty × unit cost.">
            {s.add.length === 0 && <p className="text-sm text-slate-400">No add-ons yet.</p>}
            <ul className="space-y-2">
              {s.add.map((x, i) => (
                <li key={`${i}-${loadKey}`} className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto_auto] items-center gap-2 text-sm">
                  <input
                    type="text"
                    value={x.n}
                    placeholder="Item"
                    aria-label="Add-on item"
                    onChange={(e) => setS((p) => ({ ...p, add: p.add.map((y, k) => (k === i ? { ...y, n: e.target.value } : y)) }))}
                    className="min-h-9 w-full rounded-md border border-grey-500 bg-navy-900 px-2 py-1 text-sm text-white focus:border-electric-500 focus:outline-none"
                  />
                  <NumBox value={x.q} label="Qty" className={`${smallInputCls} !w-16`} onChange={(v) => setS((p) => ({ ...p, add: p.add.map((y, k) => (k === i ? { ...y, q: v } : y)) }))} />
                  <NumBox value={x.u} label="Unit cost" className={smallInputCls} onChange={(v) => setS((p) => ({ ...p, add: p.add.map((y, k) => (k === i ? { ...y, u: v } : y)) }))} />
                  <span className="w-20 text-right font-semibold tabular-nums text-white">{usd(num(x.q) * num(x.u))}</span>
                  <button onClick={() => setS((p) => ({ ...p, add: p.add.filter((_, k) => k !== i) }))} className="p-2 text-slate-400 hover:text-red-400" aria-label="Remove add-on">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setS((p) => ({ ...p, add: [...p.add, { n: "", q: 1, u: 0 }] }))}
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg border border-grey-500 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-electric-500 hover:text-white"
            >
              <Plus className="h-4 w-4" /> Add a line
            </button>
          </Block>

          <Block title="Margin and your price">
            <div className={grid}>
              <Field label="Target margin (%)">{n("target", "0.5")}</Field>
              <Field label="Floor margin (%)" hint="Lowest price to go">{n("floor", "0.5")}</Field>
              <Field label="Your price ($)" hint="Leave blank or 0 to use the recommended price">{n("price", "1")}</Field>
              <Field label="Billed at rough-in (%)" hint="Rest at final">{n("rough", "1")}</Field>
            </div>
          </Block>
        </main>
      </div>
    </div>
  );
}
