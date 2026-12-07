"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Plug, Zap, Check, Phone, Snowflake } from "lucide-react";
import { COMPANY } from "@/lib/data/company";
import { isHolidaySeason } from "@/lib/holidaySeason";

const SPECIALS = [
  {
    icon: Plug,
    title: "Holiday Lighting Plugs",
    blurb:
      "Stop running extension cords across the yard. We install safe, weatherproof outdoor outlets right where your Christmas lights need power.",
    features: [
      "Weatherproof GFCI outdoor outlets",
      "Roofline & eave outlets for lights",
      "Switched or timer-controlled outlets",
      "Fix breakers that trip when lights are on",
    ],
  },
  {
    icon: Zap,
    title: "Generator Tune-Ups & Inspections",
    blurb:
      "Make sure your generator starts when an Oklahoma ice storm knocks the power out. We inspect it, tune it up, and test it under load.",
    features: [
      "Standby & portable generators",
      "Transfer switch & connection inspection",
      "Battery and start-up testing",
      "Load test so it's ready for winter",
    ],
  },
];

export function HolidaySpecials() {
  if (!isHolidaySeason()) return null;
  const tel = `tel:${COMPANY.phone.replace(/[^\d+]/g, "")}`;
  return (
    <section id="holiday-services" className="relative overflow-hidden py-24 bg-[#0a0a0a]">
      <div className="absolute inset-0 electric-grid opacity-30" />
      <div className="absolute -top-20 left-1/4 w-[420px] h-[420px] bg-red-600/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-20 right-1/4 w-[420px] h-[420px] bg-electric-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-red-500/50 bg-red-600/15 px-4 py-1.5 text-sm font-bold text-red-300 mb-5">
            <Snowflake className="w-4 h-4" /> Holiday Services
          </span>
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">
            Get Your Home <span className="text-red-500">Holiday</span>{" "}
            <span className="text-electric-500">Ready</span>
          </h2>
          <p className="text-lg text-slate-400">
            Safe power for your Christmas lights and a generator you can count on all winter.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {SPECIALS.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-8"
            >
              <div className="absolute inset-x-0 top-0 h-1.5 candy-stripe" />
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-electric-500/15 border border-electric-500/40">
                <s.icon className="w-7 h-7 text-electric-400" />
              </div>
              <h3 className="text-2xl font-black text-white mb-3">{s.title}</h3>
              <p className="text-slate-400 mb-6">{s.blurb}</p>
              <ul className="space-y-3 mb-8">
                {s.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-slate-200">
                    <Check className="mt-0.5 w-5 h-5 flex-shrink-0 text-electric-500" />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={tel}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 font-black text-white hover:bg-red-500 transition"
                >
                  <Phone className="w-5 h-5" /> {COMPANY.phone}
                </a>
                <Link
                  href="/quote"
                  className="inline-flex items-center justify-center rounded-xl border border-white/20 px-6 py-3.5 font-bold text-white hover:border-electric-500 hover:text-electric-400 transition"
                >
                  Get a Quote
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
