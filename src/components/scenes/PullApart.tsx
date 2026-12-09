"use client";

import { useSyncedScroll } from "@/lib/useSyncedScroll";
import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useTransform, useReducedMotion, useMotionValue, type MotionValue } from "framer-motion";

/*
 * An isometric house that pulls apart into its electrical layers as it scrolls into view.
 * Numbers on the drawing match the list, and every list item links to its service page.
 */

const S = 26;
const W = 8;
const D = 6;
const iso = (x: number, y: number, z: number, base: number) =>
  `${(300 + (x - y) * 0.866 * S).toFixed(1)},${(base + (x + y) * 0.5 * S - z * S).toFixed(1)}`;
const poly = (pts: [number, number, number][], base: number) => pts.map(([x, y, z]) => iso(x, y, z, base)).join(" ");

function Box({ x0 = 0, y0 = 0, w = W, d = D, h, base, top, left, right }: {
  x0?: number; y0?: number; w?: number; d?: number; h: number; base: number; top: string; left: string; right: string;
}) {
  const x1 = x0 + w, y1 = y0 + d;
  return (
    <g stroke="#000" strokeWidth="2.5" strokeLinejoin="round">
      <polygon points={poly([[x0, y1, h], [x1, y1, h], [x1, y1, 0], [x0, y1, 0]], base)} fill={left} />
      <polygon points={poly([[x1, y0, h], [x1, y1, h], [x1, y1, 0], [x1, y0, 0]], base)} fill={right} />
      <polygon points={poly([[x0, y0, h], [x1, y0, h], [x1, y1, h], [x0, y1, h]], base)} fill={top} />
    </g>
  );
}

function Badge({ n, x, y, z, base }: { n: number; x: number; y: number; z: number; base: number }) {
  const [cx, cy] = iso(x, y, z, base).split(",").map(Number);
  return (
    <g>
      <circle cx={cx} cy={cy} r="15" fill="#8cd43b" stroke="#000" strokeWidth="3" />
      <text x={cx} y={cy + 6} textAnchor="middle" fontSize="17" fontWeight="900" fontFamily="var(--font-display), sans-serif">{n}</text>
    </g>
  );
}

const LAYERS = [
  {
    n: 1, title: "Roof to rafters: new builds", href: "/services/new-construction-wiring",
    body: "Wiring for new homes and additions, from rough-in to final.",
  },
  {
    n: 2, title: "Lights and ceiling fans", href: "/services/lighting-installation",
    body: "Recessed lights, fixtures and fans, on the right circuit and switched where you want them.",
  },
  {
    n: 3, title: "Outlets, switches and the panel", href: "/services/home-rewiring",
    body: "Every run in the walls back to a clean, labeled panel. Rewires, repairs and upgrades.",
  },
  {
    n: 4, title: "A Level 2 EV charger", href: "/services/ev-charger-installation",
    body: "Installed in the garage on a dedicated 240-volt circuit.",
  },
  {
    n: 5, title: "Standby generator out back", href: "/services/generator-installation",
    body: "Sized for your home and wired in with a transfer switch.",
  },
];

function Layer({ i, p, children }: { i: number; p: MotionValue<number>; children: React.ReactNode }) {
  // Layer 0 is the roof (top). Higher layers lift further; the base stays put.
  const lift = (4 - i) * 46;
  const y = useTransform(p, [0, 1], [0, -lift]);
  return <motion.g style={{ y }}>{children}</motion.g>;
}

function House({ p }: { p: MotionValue<number> }) {
  // assembled bases (screen y of the z=0 corner) for each layer, bottom to top
  const yard = 470, floor = 457, walls = 447, ceil = 390, roof = 382;
  return (
    <svg viewBox="110 150 450 560" className="w-full h-auto" role="img" aria-label="An illustrated house pulled apart into its electrical layers: roof, lights, walls and panel, garage with EV charger, and a generator in the yard">
      {/* 5: yard + generator */}
      <Layer i={4} p={p}>
        <Box x0={-1} y0={-1} w={W + 2} d={D + 2} h={0.5} base={yard} top="#8cd43b" left="#356e0c" right="#2a5a09" />
        <Box x0={W - 0.2} y0={D + 0.1} w={1.1} d={0.8} h={1} base={yard - 13} top="#ecefe7" left="#fff" right="#d6dad0" />
        <Badge n={5} x={W + 0.6} y={D + 0.6} z={1.8} base={yard - 13} />
      </Layer>
      {/* 4: garage floor + car + charger */}
      <Layer i={3} p={p}>
        <Box h={0.35} base={floor} top="#ecefe7" left="#c9cdc4" right="#b5b9b0" />
        <Box x0={4.6} y0={2.2} w={2.6} d={1.5} h={0.75} base={floor - 9} top="#1a1a1a" left="#000" right="#111" />
        <Box x0={4.9} y0={2.4} w={1.6} d={1.1} h={1.2} base={floor - 9} top="#47c2f2" left="#2a9fd0" right="#1f86b3" />
        <Box x0={7.6} y0={2.6} w={0.25} d={0.5} h={1.3} base={floor - 9} top="#8cd43b" left="#8cd43b" right="#356e0c" />
        <Badge n={4} x={7.8} y={2.6} z={2.4} base={floor - 9} />
      </Layer>
      {/* 3: walls with outlets, wire and panel */}
      <Layer i={2} p={p}>
        <Box x0={0} y0={0} w={W} d={0.25} h={2.2} base={walls} top="#fff" left="#ecefe7" right="#d6dad0" />
        <Box x0={0} y0={0} w={0.25} d={D} h={2.2} base={walls} top="#fff" left="#fff" right="#d6dad0" />
        <polyline points={poly([[1, 0.26, 0.5], [1, 0.26, 1.9], [6.5, 0.26, 1.9], [6.5, 0.26, 0.5]], walls)} fill="none" stroke="#8cd43b" strokeWidth="5" />
        <polyline points={poly([[0.26, 1.2, 1.9], [0.26, 4.8, 1.9], [0.26, 4.8, 0.5]], walls)} fill="none" stroke="#8cd43b" strokeWidth="5" />
        <polygon points={poly([[3.2, 0.26, 0.8], [4.4, 0.26, 0.8], [4.4, 0.26, 1.9], [3.2, 0.26, 1.9]], walls)} fill="#1a1a1a" stroke="#000" strokeWidth="2.5" />
        {[1, 6.5].map((x) => (
          <polygon key={x} points={poly([[x - 0.25, 0.26, 0.35], [x + 0.25, 0.26, 0.35], [x + 0.25, 0.26, 0.7], [x - 0.25, 0.26, 0.7]], walls)} fill="#fff" stroke="#000" strokeWidth="2" />
        ))}
        <polygon points={poly([[0.26, 4.55, 0.35], [0.26, 5.05, 0.35], [0.26, 5.05, 0.7], [0.26, 4.55, 0.7]], walls)} fill="#fff" stroke="#000" strokeWidth="2" />
        <Badge n={3} x={3.8} y={0.3} z={2.7} base={walls} />
      </Layer>
      {/* 2: ceiling with lights */}
      <Layer i={1} p={p}>
        <Box h={0.3} base={ceil} top="#fff" left="#ecefe7" right="#d6dad0" />
        {[[2, 2], [5.5, 2], [2, 4.5], [5.5, 4.5]].map(([x, y]) => {
          const [cx, cy] = iso(x, y, 0.3, ceil).split(",").map(Number);
          return <ellipse key={`${x}${y}`} cx={cx} cy={cy} rx="17" ry="9" fill="#f7a823" stroke="#000" strokeWidth="2.5" />;
        })}
        <Badge n={2} x={W} y={D} z={1} base={ceil} />
      </Layer>
      {/* 1: roof */}
      <Layer i={0} p={p}>
        <g stroke="#000" strokeWidth="2.5" strokeLinejoin="round">
          <polygon points={poly([[0, 0, 0], [W, 0, 0], [W, D / 2, 2.4], [0, D / 2, 2.4]], roof)} fill="#356e0c" />
          <polygon points={poly([[W, 0, 0], [W, D, 0], [W, D / 2, 2.4]], roof)} fill="#fff" />
          <polygon points={poly([[0, D, 0], [W, D, 0], [W, D / 2, 2.4], [0, D / 2, 2.4]], roof)} fill="#8cd43b" />
        </g>
        <Badge n={1} x={W / 2} y={D / 2} z={3.4} base={roof} />
      </Layer>
    </svg>
  );
}

export function PullApart() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const scrollYProgress = useSyncedScroll(ref, ["start 0.85", "center 0.5"]);
  const done = useMotionValue(1);
  const p = reduce ? done : scrollYProgress;
  return (
    <section ref={ref} className="bg-paper border-b-[3px] border-ink py-16 sm:py-24" aria-labelledby="apart-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 order-2 lg:order-1 max-w-2xl mx-auto w-full">
          <House p={p} />
        </div>
        <div className="lg:col-span-5 order-1 lg:order-2">
          <h2 id="apart-heading" className="text-6xl sm:text-7xl lg:text-8xl leading-[0.85]">Pull one apart.</h2>
          <p className="mt-4 text-lg leading-relaxed">Every system in the house, roof to yard, handled by one licensed crew.</p>
          <ol className="mt-8 space-y-5">
            {LAYERS.map((l) => (
              <li key={l.n} className="flex gap-4">
                <span className="flex-none w-9 h-9 rounded-full bg-lime border-[3px] border-ink grid place-items-center font-display font-black text-lg">{l.n}</span>
                <div>
                  <h3 className="font-display font-black uppercase text-2xl leading-none">
                    <Link href={l.href} className="link-ink inline-flex items-center gap-1.5">{l.title} <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
                  </h3>
                  <p className="mt-1 leading-relaxed">{l.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
