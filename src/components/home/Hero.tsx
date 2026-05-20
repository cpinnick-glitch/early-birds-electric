"use client";

import Link from "next/link";
import { Phone, ArrowRight, Shield, Star, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { COMPANY } from "@/lib/data/company";

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden electric-grid">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800" />

      {/* Electric glow orbs */}
      <div className="absolute top-1/4 -right-40 w-96 h-96 bg-electric-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 -left-40 w-80 h-80 bg-orange-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Lightning bolt watermark */}
      <div className="absolute right-0 top-0 bottom-0 w-1/2 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
        <svg viewBox="0 0 200 400" className="w-full h-full max-w-2xl" fill="#f5c800">
          <polygon points="120,0 40,200 100,200 20,400 180,160 110,160 200,0" />
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 lg:pt-36 lg:pb-28">
        <div className="max-w-4xl">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-electric-500/10 border border-electric-500/30 text-electric-400 text-sm font-semibold px-4 py-2 rounded-full mb-8"
          >
            <Star className="w-4 h-4 fill-electric-400" />
            Oklahoma City's #1 Rated Electricians — 4.9 Stars
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-black text-white leading-[0.95] tracking-tight mb-6"
          >
            Oklahoma's
            <span className="block gradient-text glow-text">Trusted</span>
            Electricians.
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-slate-300 max-w-2xl mb-10 leading-relaxed"
          >
            Licensed, insured, and local since 2013. From panel upgrades to full rewires —
            Early Birds Electric gets it done right the first time. Serving OKC, Choctaw,
            Edmond, Norman, and surrounding areas.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 mb-14"
          >
            <a
              href={`tel:${COMPANY.phone}`}
              className="group inline-flex items-center justify-center gap-3 bg-electric-500 hover:bg-electric-400 text-navy-900 font-black text-lg px-8 py-5 rounded-2xl transition-all duration-200 hover:shadow-2xl hover:shadow-electric-500/40 active:scale-95"
            >
              <Phone className="w-6 h-6" />
              {COMPANY.phone}
            </a>
            <Link
              href="/quote"
              className="group inline-flex items-center justify-center gap-3 bg-white/5 hover:bg-white/10 border border-white/20 text-white font-bold text-lg px-8 py-5 rounded-2xl transition-all duration-200 hover:border-electric-500/50 active:scale-95"
            >
              Get Free Estimate
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap gap-6"
          >
            {[
              { icon: Shield, text: "Licensed & Insured" },
              { icon: Star, text: "4.9 Stars / 47+ Reviews" },
              { icon: Clock, text: "24/7 Emergency Service" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-slate-400 text-sm">
                <Icon className="w-4 h-4 text-electric-500" />
                <span>{text}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-navy-900 to-transparent pointer-events-none" />
    </section>
  );
}
