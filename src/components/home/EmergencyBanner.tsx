"use client";

import { Phone, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { COMPANY } from "@/lib/data/company";

export function EmergencyBanner() {
  return (
    <section className="relative overflow-hidden py-32">
      {/* Background photo */}
      <div
        className="absolute inset-0 bg-center bg-cover"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1567446537708-ac4aa75c9c28?w=1280&q=70&auto=format&fit=crop')`,
        }}
      />
      <div className="absolute inset-0 bg-black/75" />
      <div className="absolute inset-0 electric-grid opacity-40" />

      {/* Neon glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-electric-500/10 rounded-full blur-[80px]" />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-16">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-center lg:text-left"
          >
            <div className="flex items-center gap-3 justify-center lg:justify-start mb-5">
              <div className="w-10 h-10 bg-electric-500/20 border border-electric-500/40 rounded-xl flex items-center justify-center">
                <Zap className="w-5 h-5 text-electric-500" />
              </div>
              <span className="text-electric-500 font-bold text-sm uppercase tracking-widest">
                Emergency Electrical Service · Text or Call Us
              </span>
            </div>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight mb-5">
              Electrical Emergency?
              <br />
              <span className="gradient-text glow-text">We Answer the Phone.</span>
            </h2>
            <p className="text-slate-300 text-xl max-w-xl leading-relaxed">
              Blown fuse, sparking outlets, no power — call us now. We respond fast,
              work safe, and restore your power. No job too small, no hour too late.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-col items-center gap-5 flex-shrink-0"
          >
            <a
              href={`tel:${COMPANY.phone}`}
              className="group flex items-center gap-4 bg-electric-500 hover:bg-electric-400 text-black font-black text-2xl lg:text-3xl px-12 py-7 rounded-2xl transition-all hover:shadow-2xl hover:shadow-electric-500/40 active:scale-95 whitespace-nowrap"
            >
              <Phone className="w-8 h-8 group-hover:animate-pulse" />
              {COMPANY.phone}
            </a>
            <span className="text-slate-400 text-sm">Text or call (405) 615-8414</span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
