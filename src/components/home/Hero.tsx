"use client";

import { useSyncedScroll } from "@/lib/useSyncedScroll";
import { useRef } from "react";
import Link from "next/link";
import { CalendarCheck, Phone, Star, ChevronDown } from "lucide-react";
import { motion, useTransform, useReducedMotion } from "framer-motion";
import { COMPANY } from "@/lib/data/company";
import { SceneVideo } from "@/components/scenes/SceneVideo";

/*
 * Opening scene. A sunrise over an Oklahoma street plays inside the giant EARLY BIRDS letters.
 * Scrolling pushes the camera through the letters until the sunrise fills the screen, and the
 * real headline and buttons land on top of it. The h1 is always in the page for search engines.
 */

const LINES = [
  { word: "EARLY", letters: [[-40, -60, -14], [20, 70, 10], [-10, -90, 8], [30, 50, -12], [-20, -40, 16]] },
  { word: "BIRDS", letters: [[10, 80, -9], [-30, -70, 14], [40, 60, -6], [-15, -80, 11], [25, 45, -15]] },
];

function Wordmark() {
  let n = 0;
  return (
    <p
      aria-hidden="true"
      className="font-display font-black uppercase text-ink leading-[0.78] tracking-[-0.02em] text-center select-none text-[34vw] md:text-[18.5vw] md:whitespace-nowrap"
    >
      {LINES.map((line, li) => (
        <span key={line.word} className="block md:inline">
          {line.word.split("").map((ch, i) => {
            const [x, y, r] = line.letters[i];
            const delay = n++ * 45;
            return (
              <span
                key={i}
                className="wordmark-letter inline-block"
                style={{ "--lx": `${x}px`, "--ly": `${y}px`, "--lr": `${r}deg`, animationDelay: `${delay}ms` } as React.CSSProperties}
              >
                {ch}
              </span>
            );
          })}
          {li === 0 && <span className="hidden md:inline-block w-[0.18em]" />}
        </span>
      ))}
    </p>
  );
}

function HeroCopy({ onDark }: { onDark: boolean }) {
  const tel = `tel:${COMPANY.phone.replace(/[^\d+]/g, "")}`;
  return (
    <div className={`max-w-2xl ${onDark ? "text-paper" : "text-ink"}`}>
      <h1 className="font-sans normal-case text-base sm:text-lg font-bold tracking-normal">
        Licensed electricians for the Oklahoma City metro
      </h1>
      <p className="mt-3 font-display font-black uppercase text-[3.4rem] sm:text-7xl lg:text-8xl leading-[0.86]">
        We say 8 AM.
        <br />
        We mean 8 AM.
      </p>
      <p className="mt-5 text-lg sm:text-xl leading-relaxed max-w-xl">
        Chris Pinnick and his crew have wired Oklahoma homes and businesses out of Choctaw since {COMPANY.founded}.
        Panel upgrades, rewires, generators, EV chargers and new builds, done right and on time.
      </p>
      <div className="mt-7 flex flex-col sm:flex-row gap-3">
        <Link href="/book" className="btn btn-lime btn-lg">
          <CalendarCheck className="w-5 h-5" aria-hidden="true" /> Book online
        </Link>
        <a href={tel} className="btn btn-paper btn-lg">
          <Phone className="w-5 h-5" aria-hidden="true" /> Call or text {COMPANY.phone}
        </a>
      </div>
      <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
        <li className="flex items-center gap-1.5">
          <span className="flex" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-beak text-beak" />
            ))}
          </span>
          Every Google review is 5 stars
        </li>
        <li>A+ with the BBB</li>
        <li>Licensed &amp; insured</li>
      </ul>
    </div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  const p = useSyncedScroll(ref, ["start start", "end end"]);

  const scale = useTransform(p, [0, 0.5], [1, 7]);
  const maskOpacity = useTransform(p, [0.28, 0.48], [1, 0]);
  const tagOpacity = useTransform(p, [0, 0.12], [1, 0]);
  const shade = useTransform(p, [0.35, 0.55], [0, 1]);
  const copyOpacity = useTransform(p, [0.46, 0.6], [0, 1]);
  const copyY = useTransform(p, [0.46, 0.62], [48, 0]);

  if (reduce) {
    return (
      <section className="relative border-b-[3px] border-ink" aria-label="Early Birds Electric">
        <div className="relative h-[70svh] overflow-hidden">
          <SceneVideo name="sunrise" eager />
          <div className="absolute inset-0 bg-paper mix-blend-screen flex items-center justify-center px-2">
            <Wordmark />
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-14">
          <HeroCopy onDark={false} />
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="relative h-[calc(300vh*var(--pin,1))] bg-ink" aria-label="Early Birds Electric">
      <div className="sticky top-20 h-[calc(100svh-5rem)] overflow-hidden">
        <SceneVideo name="sunrise" eager />
        <motion.div style={{ opacity: shade }} className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/45 to-ink/10" />

        {/* White sheet with black letters, blended so the letters show the video underneath */}
        <motion.div
          style={{ opacity: maskOpacity }}
          className="absolute inset-0 bg-paper mix-blend-screen flex items-center justify-center px-2 pointer-events-none"
        >
          <motion.div style={{ scale }} className="origin-[50%_46%] will-change-transform">
            <Wordmark />
          </motion.div>
        </motion.div>

        <motion.div
          style={{ opacity: tagOpacity }}
          className="absolute inset-x-0 bottom-6 sm:bottom-10 flex flex-col items-center gap-2 text-ink text-center px-5 pointer-events-none"
        >
          <p className="font-bold text-base sm:text-lg">Licensed electricians · Oklahoma City metro · Since {COMPANY.founded}</p>
          <ChevronDown className="w-6 h-6 animate-bounce" aria-hidden="true" />
        </motion.div>

        <motion.div style={{ opacity: copyOpacity, y: copyY }} className="absolute inset-0 flex items-center">
          <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
            <HeroCopy onDark />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
