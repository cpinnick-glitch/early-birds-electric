"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { COMPANY } from "@/lib/data/company";

const STATS = [
  { value: COMPANY.yearsInBusiness, suffix: "+", label: "Years in Business", description: "Serving Oklahoma since 2013" },
  { value: 500, suffix: "+", label: "Projects Completed", description: "Homes & businesses wired right" },
  { value: 5, suffix: ".0★", label: "Star Rating", description: "Across Google & Facebook" },
  { value: 100, suffix: "%", label: "Licensed & Insured", description: "Every tech, every job" },
];

function AnimatedNumber({ target, suffix, duration = 1800 }: { target: number; suffix: string; duration?: number }) {
  const [current, setCurrent] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const isDecimal = target % 1 !== 0;

  useEffect(() => {
    if (!inView) return;
    const steps = 60;
    const increment = target / steps;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      setCurrent(Math.min(step * increment, target));
      if (step >= steps) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [inView, target, duration]);

  return (
    <span ref={ref}>
      {isDecimal ? current.toFixed(1) : Math.floor(current)}
      {suffix}
    </span>
  );
}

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
                <AnimatedNumber target={stat.value} suffix={stat.suffix} />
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
