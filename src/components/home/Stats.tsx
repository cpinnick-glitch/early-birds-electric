"use client";

import { motion } from "framer-motion";
import { COMPANY } from "@/lib/data/company";

// Numbers are rendered directly (no count-up animation) so visitors, Google,
// and ad reviewers always see the real values instead of "0".
const STATS = [
  { value: `${COMPANY.yearsInBusiness}+`, label: "Years in Business", description: `Serving Oklahoma since ${COMPANY.founded}` },
  { value: `${COMPANY.projectsCompleted}+`, label: "Projects Completed", description: "Homes & businesses across the OKC metro" },
  { value: `${COMPANY.rating}★`, label: "Google Rating", description: `From ${COMPANY.googleReviewCount} Google reviews` },
  { value: "A+", label: "BBB Rating", description: "Better Business Bureau" },
];

export function Stats() {
  return (
    <section className="bg-navy-800/60 border-y border-white/5 py-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-12">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-5xl lg:text-6xl font-black text-electric-500 mb-3 glow-text">
                {stat.value}
              </div>
              <div className="font-bold text-white mb-2">{stat.label}</div>
              <div className="text-slate-500 text-sm">{stat.description}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
