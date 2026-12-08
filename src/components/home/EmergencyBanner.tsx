"use client";

import { useRef } from "react";
import Link from "next/link";
import { MessageSquare, CalendarCheck } from "lucide-react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { COMPANY } from "@/lib/data/company";

/** The one big call-us moment on the page. The number grows as it scrolls into view. */
export function EmergencyBanner() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.78, 1]);
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");

  return (
    <section ref={ref} className="bg-ink text-paper border-b-[3px] border-ink py-16 sm:py-24 overflow-hidden" aria-labelledby="call-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <h2 id="call-heading" className="text-5xl sm:text-6xl lg:text-7xl max-w-4xl">
          Lights out? Breaker won&apos;t reset? Outlet sparking?
        </h2>
        <p className="mt-5 text-lg sm:text-xl max-w-2xl text-paper/85">
          Call or text and a real person on the crew answers, weekends included.
        </p>

        <motion.a
          href={`tel:${digits}`}
          style={reduce ? undefined : { scale }}
          className="mt-10 sm:mt-12 block origin-left font-display font-extrabold leading-[0.85] text-lime hover:text-paper transition-colors whitespace-nowrap text-[clamp(3.6rem,15.5vw,13rem)]"
          aria-label={`Call Early Birds Electric at ${COMPANY.phone}`}
        >
          {COMPANY.phone}
        </motion.a>

        <div className="mt-10 flex flex-col sm:flex-row gap-3 sm:gap-4">
          <a href={`sms:${digits}`} className="btn btn-lime btn-lg">
            <MessageSquare className="w-5 h-5" aria-hidden="true" />
            Text us
          </a>
          <Link href="/book" className="btn btn-paper btn-lg">
            <CalendarCheck className="w-5 h-5" aria-hidden="true" />
            Book online
          </Link>
        </div>
      </div>
    </section>
  );
}
