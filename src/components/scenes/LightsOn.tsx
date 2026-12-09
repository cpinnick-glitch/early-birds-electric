"use client";

import Link from "next/link";
import Image from "next/image";
import { CalendarCheck, Phone } from "lucide-react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { COMPANY } from "@/lib/data/company";
import { Pinned } from "./Pinned";
import { SceneVideo } from "./SceneVideo";

/* Finale: the street lights up, then the lime truck-wrap panel slides up with the booking buttons. */

function Inner({ p, still }: { p: MotionValue<number>; still: boolean }) {
  const tel = `tel:${COMPANY.phone.replace(/[^\d+]/g, "")}`;
  const word = useTransform(p, [0.05, 0.3], [0.85, 1]);
  const wordOpacity = useTransform(p, [0.05, 0.2, 0.45, 0.55], [0, 1, 1, 0]);
  const panelY = useTransform(p, [0.45, 0.75], ["100%", "0%"]);
  return (
    <>
      <SceneVideo name="lights-on" loop={false} />
      <div className="absolute inset-0 bg-ink/25" />
      {!still && (
        <motion.p
          aria-hidden="true"
          style={{ scale: word, opacity: wordOpacity }}
          className="absolute inset-0 grid place-items-center font-display font-black uppercase text-paper text-[24vw] md:text-[16vw] leading-none drop-shadow-[0_6px_0_rgba(0,0,0,0.6)]"
        >
          Lights on.
        </motion.p>
      )}
      <motion.div
        style={still ? undefined : { y: panelY }}
        className={`${still ? "relative" : "absolute inset-0"} bg-lime border-t-[3px] border-ink flex items-center`}
      >
        <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p aria-hidden="true" className="font-display font-black uppercase leading-[0.8] text-[22vw] sm:text-[15vw] lg:text-[11rem]">Early Birds</p>
            <h2 className="mt-4 text-4xl sm:text-5xl">Pick a day. We&apos;ll be there on time.</h2>
            <p className="mt-3 text-lg max-w-xl">
              Book online and we&apos;ll call or text to confirm your arrival window. {COMPANY.hours.weekdays}.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link href="/book" className="btn btn-ink btn-lg"><CalendarCheck className="w-5 h-5" aria-hidden="true" /> Book online</Link>
              <a href={tel} className="btn btn-paper btn-lg"><Phone className="w-5 h-5" aria-hidden="true" /> {COMPANY.phone}</a>
            </div>
          </div>
          <div className="hidden lg:block lg:col-span-5">
            <div className="rounded-[14px] border-[3px] border-ink shadow-[10px_10px_0_#000] overflow-hidden rotate-2 bg-ink">
              <Image src="/team/truck-side.jpg" alt="The lime green Early Birds Electric service truck" width={1200} height={900} className="block w-full h-auto" sizes="40vw" />
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}

export function LightsOn() {
  return (
    <Pinned height={260} label="Book Early Birds Electric" className="bg-ink border-t-[3px] border-ink">
      {(p, still) => <Inner p={p} still={still} />}
    </Pinned>
  );
}
