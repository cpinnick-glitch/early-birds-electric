"use client";

import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";

const ITEMS = [
  "Panel upgrades",
  "Whole-home surge protection",
  "Generators",
  "EV chargers",
  "Rewiring",
  "New construction",
  "Commercial",
  "Emergency service",
];

function Bolt() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7 sm:w-9 sm:h-9 flex-shrink-0 fill-lime" aria-hidden="true">
      <path d="M13.5 1 4 14h6.5L9 23l11-14h-6.8L13.5 1z" />
    </svg>
  );
}

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="flex items-center gap-6 sm:gap-8 pr-6 sm:pr-8" aria-hidden={hidden || undefined}>
      {ITEMS.map((item) => (
        <li key={item} className="flex items-center gap-6 sm:gap-8 whitespace-nowrap">
          <span className="font-display uppercase font-extrabold text-[2.4rem] sm:text-6xl leading-none text-paper">{item}</span>
          <Bolt />
        </li>
      ))}
    </ul>
  );
}

/** Black band of service names. Drifts slowly, and slides faster as you scroll. */
export function ServiceTicker() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const x = useTransform(scrollY, (v) => -v * 0.35);

  return (
    <section aria-label="Services we offer" className="bg-ink border-b-[3px] border-ink overflow-hidden py-5 sm:py-7">
      <motion.div style={reduce ? undefined : { x }} className="will-change-transform">
        <div className="ticker-track flex w-max">
          <Row />
          <Row hidden />
          <Row hidden />
          <Row hidden />
        </div>
      </motion.div>
    </section>
  );
}
