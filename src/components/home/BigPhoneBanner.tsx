"use client";

import { Phone } from "lucide-react";
import { motion } from "framer-motion";
import { COMPANY } from "@/lib/data/company";

/** Large, attention-grabbing phone number strip shown right under the hero. */
export function BigPhoneBanner() {
  const tel = `tel:${COMPANY.phone.replace(/[^\d+]/g, "")}`;
  return (
    <section className="relative overflow-hidden bg-red-700">
      <div className="absolute inset-x-0 top-0 h-2 candy-stripe" />
      <div className="absolute inset-x-0 bottom-0 h-2 candy-stripe" />
      <div className="relative max-w-7xl mx-auto px-6 py-10 sm:py-12 text-center">
        <p className="text-sm sm:text-base font-bold uppercase tracking-[0.25em] text-white/85 mb-3">
          Call or text Early Birds Electric
        </p>
        <motion.a
          href={tel}
          initial={{ scale: 0.95, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          className="inline-flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 text-white hover:text-electric-400 transition-colors"
        >
          <span className="flex h-14 w-14 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-white text-red-700 shadow-xl">
            <Phone className="w-7 h-7 sm:w-10 sm:h-10" />
          </span>
          <span className="whitespace-nowrap text-[2.6rem] leading-none sm:text-7xl lg:text-8xl font-black tracking-tight drop-shadow-lg">
            {COMPANY.phone}
          </span>
        </motion.a>
        <p className="mt-4 text-white/85 font-semibold">{COMPANY.hours.emergency}</p>
      </div>
    </section>
  );
}
