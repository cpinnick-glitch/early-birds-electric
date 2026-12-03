"use client";

import { useEffect, useRef, useState } from "react";

type Point = { label: string; value: number };

/**
 * Single-series bar chart (one brand-green hue, so no legend; the card title names the series).
 * Hover or tap a bar to see its exact value. A text summary is provided for screen readers.
 */
export function BarChart({
  points,
  format,
  height = 220,
  ariaLabel,
  integer = false,
}: {
  points: Point[];
  format: (n: number) => string;
  height?: number;
  ariaLabel: string;
  integer?: boolean;
}) {
  const [active, setActive] = useState<number | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  // Draw at the real on-screen width so labels stay readable on phones.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0]?.contentRect.width ?? 800);
      if (w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (!points.length)
    return (
      <div ref={boxRef}>
        <p className="text-sm text-slate-400">Nothing in this date range.</p>
      </div>
    );

  const W = Math.max(280, width);
  const H = height;
  const padL = 56;
  const padR = 8;
  const padT = 12;
  const padB = 28;
  const max = Math.max(...points.map((p) => p.value), 0);
  let niceMax = niceCeil(max || 1);
  if (integer) {
    niceMax = Math.max(2, Math.ceil(niceMax));
    if (niceMax % 2) niceMax += 1; // keeps the middle gridline on a whole number
  }
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const slot = plotW / points.length;
  const gap = Math.min(6, slot * 0.25);
  const barW = Math.max(1, slot - gap);
  const y = (v: number) => padT + plotH - (v / niceMax) * plotH;
  const ticks = [0, niceMax / 2, niceMax];
  const labelEvery = Math.ceil(points.length / Math.max(3, Math.floor(plotW / 70)));
  const total = points.reduce((s, p) => s + p.value, 0);

  return (
    <div className="relative" ref={boxRef}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block w-full h-auto" role="img" aria-label={`${ariaLabel}. Total ${format(total)}.`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke="#2a2a2a" strokeWidth={1} />
            <text x={padL - 8} y={y(t) + 4} textAnchor="end" fontSize={12} fill="#9ca3af">
              {format(t)}
            </text>
          </g>
        ))}
        {points.map((p, i) => {
          const x = padL + i * slot + gap / 2;
          const top = y(p.value);
          const h = Math.max(0, padT + plotH - top);
          const r = Math.min(4, barW / 2, h);
          return (
            <g key={i}>
              {h > 0 && (
                <path
                  d={`M${x},${padT + plotH} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${padT + plotH} Z`}
                  fill={active === i ? "#95D44A" : "#78C829"}
                />
              )}
              {i % labelEvery === 0 && (
                <text x={x + barW / 2} y={H - 8} textAnchor="middle" fontSize={12} fill="#9ca3af">
                  {p.label}
                </text>
              )}
              {/* Hit target taller and wider than the bar */}
              <rect
                x={padL + i * slot}
                y={padT}
                width={slot}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onClick={() => setActive(i)}
              />
            </g>
          );
        })}
      </svg>
      {active !== null && points[active] && (
        <div
          className="pointer-events-none absolute top-0 rounded-lg border border-grey-500 bg-navy-900 px-3 py-2 text-sm shadow-xl"
          style={{
            left: `${Math.min(80, Math.max(0, ((padL + active * slot) / W) * 100 - 5))}%`,
          }}
        >
          <div className="text-slate-400">{points[active].label}</div>
          <div className="font-bold text-white">{format(points[active].value)}</div>
        </div>
      )}
    </div>
  );
}

function niceCeil(n: number): number {
  const exp = Math.pow(10, Math.floor(Math.log10(n)));
  const f = n / exp;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nice * exp;
}
