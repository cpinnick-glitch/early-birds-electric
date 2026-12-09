"use client";

import { useRef } from "react";
import { motion, useTransform, useReducedMotion } from "framer-motion";
import { useSyncedScroll } from "@/lib/useSyncedScroll";

/*
 * One giant word cut out of a panel full of wiring. The wiring slides inside the letters
 * as you scroll, and the word itself drifts the other way.
 */
export function WiredWord() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const p = useSyncedScroll(ref, ["start end", "end start"]);
  const bgY = useTransform(p, [0, 1], ["0%", "100%"]);
  const x = useTransform(p, [0, 1], ["6%", "-6%"]);
  return (
    <section ref={ref} className="bg-paper border-b-[3px] border-ink py-14 sm:py-20 overflow-hidden" aria-labelledby="wired-heading">
      <motion.p
        aria-hidden="true"
        style={
          reduce
            ? { backgroundImage: "url(/scenes/wired.jpg)" }
            : { backgroundImage: "url(/scenes/wired.jpg)", backgroundPositionY: bgY, x }
        }
        className="wired-word font-display font-black uppercase text-center leading-[0.8] tracking-[-0.02em] text-[33vw] select-none"
      >
        Wired.
      </motion.p>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 mt-6 sm:mt-10 grid md:grid-cols-12 gap-6 items-end">
        <h2 id="wired-heading" className="md:col-span-6 text-5xl sm:text-6xl lg:text-7xl leading-[0.86]">Wired right. Inspected. On time.</h2>
        <p className="md:col-span-6 text-lg sm:text-xl leading-relaxed">
          Every job is run by a licensed Oklahoma electrician, with full liability coverage. We handle the permit and
          schedule the inspection, so the work holds up when you sell.
        </p>
      </div>
    </section>
  );
}
