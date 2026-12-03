"use client";

import { AlertTriangle, ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { ReactNode } from "react";

export function Card({ id, title, subtitle, right, children }: { id?: string; title: string; subtitle?: ReactNode; right?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-36 rounded-2xl border border-grey-600 bg-navy-800 p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}

export function Tile({
  label,
  value,
  sub,
  delta,
  goodWhenUp = true,
  highlight = false,
}: {
  label: string;
  value: string;
  sub?: ReactNode;
  delta?: { text: string; dir: "up" | "down" | "flat" } | null;
  goodWhenUp?: boolean;
  highlight?: boolean;
}) {
  const good = delta && delta.dir !== "flat" && (delta.dir === "up") === goodWhenUp;
  const bad = delta && delta.dir !== "flat" && !good;
  return (
    <div className={`rounded-xl border p-4 ${highlight ? "border-electric-500/50 bg-electric-500/5" : "border-grey-600 bg-navy-900"}`}>
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</div>
      <div className="mt-1 text-2xl sm:text-3xl font-extrabold text-white tabular-nums">{value}</div>
      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
        {delta && (
          <span
            className={`inline-flex items-center gap-0.5 font-semibold ${good ? "text-electric-400" : bad ? "text-red-400" : "text-slate-400"}`}
            title="Compared with the previous period"
          >
            {delta.dir === "up" ? <ArrowUpRight className="w-3.5 h-3.5" /> : delta.dir === "down" ? <ArrowDownRight className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
            {delta.text}
          </span>
        )}
        {sub}
      </div>
    </div>
  );
}

export function SectionError({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-yellow-500/40 bg-yellow-500/10 p-4 text-sm text-yellow-100">
      <AlertTriangle className="mt-0.5 w-4 h-4 flex-shrink-0 text-yellow-400" aria-label="Warning" />
      <p>{message}</p>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-grey-500 p-4 text-sm text-slate-400">{children}</p>;
}

export function Table({ head, children, minWidth = 640 }: { head: ReactNode[]; children: ReactNode; minWidth?: number }) {
  return (
    <div className="-mx-4 sm:mx-0 overflow-x-auto">
      <table className="w-full text-sm" style={{ minWidth }}>
        <thead>
          <tr className="border-b border-grey-600 text-left text-xs uppercase tracking-wide text-slate-400">
            {head.map((h, i) => (
              <th key={i} className={`px-3 py-2 font-semibold ${i === 0 ? "pl-4 sm:pl-3" : ""}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-grey-700">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className = "", first = false }: { children: ReactNode; className?: string; first?: boolean }) {
  return <td className={`px-3 py-2.5 align-top text-slate-200 ${first ? "pl-4 sm:pl-3" : ""} ${className}`}>{children}</td>;
}

export function Badge({ tone, children }: { tone: "green" | "yellow" | "red" | "gray"; children: ReactNode }) {
  const tones = {
    green: "bg-electric-500/15 text-electric-400 border-electric-500/30",
    yellow: "bg-yellow-500/10 text-yellow-300 border-yellow-500/30",
    red: "bg-red-500/10 text-red-300 border-red-500/30",
    gray: "bg-grey-700 text-slate-300 border-grey-500",
  };
  return <span className={`inline-block whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}
