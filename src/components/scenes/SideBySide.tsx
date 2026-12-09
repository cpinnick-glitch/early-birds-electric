"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { Pinned } from "./Pinned";
import { SceneVideo } from "./SceneVideo";

/*
 * Old fuse box on the left, a new breaker panel wipes across it as you scroll.
 * Both are illustrations of the kind of work, not photos of a specific job.
 */

function Inner({ p, still }: { p: MotionValue<number>; still: boolean }) {
  const wipe = useTransform(p, [0.15, 0.7], ["inset(0 0 0 100%)", "inset(0 0 0 0%)"]);
  const bar = useTransform(p, [0.15, 0.7], ["100%", "0%"]);
  const oldLabel = useTransform(p, [0.4, 0.55], [1, 0]);
  const newLabel = useTransform(p, [0.5, 0.65], [0, 1]);
  return (
    <div className="absolute inset-0 grid grid-rows-[42%_58%] lg:grid-rows-1 lg:grid-cols-12">
      <div className="relative lg:col-span-7 h-full overflow-hidden border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-ink">
        <SceneVideo name="panel-old" />
        <motion.div style={{ clipPath: still ? "inset(0 0 0 50%)" : wipe }} className="absolute inset-0">
          <SceneVideo name="panel-new" />
        </motion.div>
        {!still && (
          <motion.div style={{ left: bar }} className="absolute inset-y-0 w-[6px] -ml-[3px] bg-lime border-x-2 border-ink" aria-hidden="true" />
        )}
        <motion.span style={still ? undefined : { opacity: oldLabel }} className="sticker absolute left-4 top-4 bg-paper">Old fuse box</motion.span>
        <motion.span style={still ? undefined : { opacity: newLabel }} className="sticker absolute right-4 top-4 bg-lime">New breaker panel</motion.span>
      </div>
      <div className="relative lg:col-span-5 bg-concrete flex items-center overflow-y-auto">
        <div className="px-5 sm:px-8 lg:px-12 py-8">
          <p className="font-display font-black text-lime-deep text-2xl">Service upgrades</p>
          <h2 className="mt-1 text-5xl sm:text-6xl xl:text-7xl leading-[0.86]">Out with the fuse box.</h2>
          <p className="mt-4 text-lg leading-relaxed">
            Power comes off the utility line, down the mast and through your meter. If your home still runs on 100-amp
            service or less, we upgrade it to 200 amps, pull the permit and coordinate with the utility when needed.
          </p>
          <Link href="/services/panel-upgrades" className="mt-6 btn btn-ink">
            200-amp service upgrades <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function SideBySide() {
  return (
    <Pinned height={240} label="Fuse box to breaker panel" className="bg-concrete border-y-[3px] border-ink">
      {(p, still) => <Inner p={p} still={still} />}
    </Pinned>
  );
}
