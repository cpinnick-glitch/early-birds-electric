"use client";

import { Phone, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { COMPANY } from "@/lib/data/company";

export function EmergencyBanner() {
  return (
    <section className="relative overflow-hidden py-20">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-electric-600 via-electric-500 to-amber-400" />
      {/* Grid overlay */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: "linear-gradient(rgba(0,0,0,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.3) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      {/* Lightning bolt watermark */}
      <div className="absolute right-8 top-1/2 -translate-y-1/2 opacity-10">
        <svg viewBox="0 0 100 200" className="w-32 h-64 fill-white">
          <polygon points="60,0 20,100 50,100 10,200 90,80 55,80 100,0" />
        </svg>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-center lg:text-left"
          >
            <div className="flex items-center gap-3 justify-center lg:justify-start mb-3">
              <Zap className="w-8 h-8 text-navy-900" />
              <span className="text-navy-900 font-black text-lg uppercase tracking-wider">
                24/7 Emergency Electrical Service
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-navy-900 leading-tight">
              Electrical Emergency?
              <br />
              <span className="underline decoration-navy-900/30">We Answer the Phone.</span>
            </h2>
            <p className="text-navy-800 mt-3 text-lg max-w-xl">
              Blown fuse, sparking outlets, power outage — call us now. We respond fast,
              work safe, and restore your power. No job too small, no hour too late.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-col items-center gap-4"
          >
            <a
              href={`tel:${COMPANY.phone}`}
              className="group flex items-center gap-4 bg-navy-900 hover:bg-navy-800 text-white font-black text-2xl lg:text-3xl px-10 py-6 rounded-2xl transition-all hover:shadow-2xl hover:shadow-navy-900/60 active:scale-95 whitespace-nowrap"
            >
              <Phone className="w-8 h-8 text-electric-500 group-hover:animate-pulse" />
              {COMPANY.phone}
            </a>
            <span className="text-navy-800 text-sm font-medium">
              Live answer — not a recording
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
