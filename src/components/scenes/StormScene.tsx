"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { Pinned } from "./Pinned";
import { SceneVideo } from "./SceneVideo";

const WORDS = ["The", "grid", "goes", "down."];

function Word({ w, i, p }: { w: string; i: number; p: MotionValue<number> }) {
  const start = 0.04 + i * 0.07;
  const y = useTransform(p, [start, start + 0.12], ["110%", "0%"]);
  return (
    <span className="inline-block overflow-hidden align-bottom pr-[0.18em] pb-[0.08em]">
      <motion.span style={{ y }} className="inline-block">{w}</motion.span>
    </span>
  );
}

function Inner({ p, still }: { p: MotionValue<number>; still: boolean }) {
  const genOpacity = useTransform(p, [0.42, 0.56], [0, 1]);
  const headOut = useTransform(p, [0.38, 0.47], [1, 0]);
  const copyOpacity = useTransform(p, [0.48, 0.6], [0, 1]);
  const copyY = useTransform(p, [0.48, 0.62], [40, 0]);
  return (
    <>
      <SceneVideo name="storm" />
      <motion.div style={{ opacity: still ? 1 : genOpacity }} className="absolute inset-0">
        <SceneVideo name="generator" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-ink/20" />

      {!still && (
        <motion.p
          style={{ opacity: headOut }}
          aria-hidden="true"
          className="absolute inset-x-0 bottom-[12%] px-5 sm:px-10 font-display font-black uppercase text-paper text-[17vw] md:text-[11vw] leading-[0.82]"
        >
          {WORDS.map((w, i) => <Word key={w} w={w} i={i} p={p} />)}
        </motion.p>
      )}

      <motion.div
        style={still ? undefined : { opacity: copyOpacity, y: copyY }}
        className="absolute inset-0 flex items-end"
      >
        <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pb-12 sm:pb-16 text-paper">
          <p className="font-display font-black text-beak text-2xl">Generators &amp; surge protection</p>
          <h2 className="mt-2 text-paper text-6xl sm:text-7xl lg:text-8xl max-w-4xl leading-[0.86]">
            The grid goes down. Yours doesn&apos;t.
          </h2>
          <p className="mt-5 text-lg sm:text-xl leading-relaxed max-w-2xl">
            Oklahoma storms and ice can knock the power out for days, and the surge when it comes back can fry anything
            with a circuit board. We install standby generators, transfer switches and whole-home surge protection at the panel.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/services/generator-installation" className="btn btn-lime">Generators <ArrowRight className="w-5 h-5" aria-hidden="true" /></Link>
            <Link href="/services/surge-protection" className="btn btn-paper">Surge protection <ArrowRight className="w-5 h-5" aria-hidden="true" /></Link>
          </div>
        </div>
      </motion.div>
    </>
  );
}

export function StormScene() {
  return (
    <Pinned height={320} label="Storms and backup power" className="bg-ink">
      {(p, still) => <Inner p={p} still={still} />}
    </Pinned>
  );
}
