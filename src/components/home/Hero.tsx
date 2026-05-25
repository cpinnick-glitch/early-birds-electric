"use client";

import Link from "next/link";
import { Phone, ArrowRight, Shield, Star, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { COMPANY } from "@/lib/data/company";

export function Hero() {
  return (
    <section className="relative -mt-20 min-h-screen flex items-center overflow-hidden">
      {/* Background photo — company truck */}
      <div
        className="absolute inset-0 bg-center bg-cover bg-no-repeat"
        style={{ backgroundImage: `url('/ebe_van.jpg')` }}
      />
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/88" />
      {/* Grid overlay */}
      <div className="absolute inset-0 electric-grid opacity-60" />

      {/* Neon glow orbs */}
      <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-electric-500/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-electric-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-36 pb-28 lg:pt-48 lg:pb-40">
        <div className="max-w-4xl mx-auto text-center">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex justify-center mb-8"
          >
            <div className="inline-block bg-white rounded-2xl p-3 shadow-2xl shadow-electric-500/20">
              <img src="/birds-logo.jpg" alt="Early Birds Electric" className="w-24 h-24 sm:w-32 sm:h-32 object-contain" />
            </div>
          </motion.div>

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="flex justify-center mb-8"
          >
            <div className="inline-flex items-center gap-2 bg-electric-500/15 border border-electric-500/40 text-electric-400 text-xs sm:text-sm font-bold px-4 py-2 rounded-full">
              <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-electric-400 flex-shrink-0" />
              <span>4.9 Stars · Oklahoma's Trusted Electricians</span>
            </div>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-black text-white leading-[0.92] tracking-tight mb-8"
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
            className="text-xl lg:text-2xl text-slate-300 max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            Licensed, insured, and local since 2013. From panel upgrades to full rewires —
            Early Birds Electric gets it done right the first time.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-5 justify-center mb-20"
          >
            <a
              href={`tel:${COMPANY.phone}`}
              className="group inline-flex items-center justify-center gap-3 bg-electric-500 hover:bg-electric-400 text-black font-black text-sm sm:text-base px-6 sm:px-8 py-4 sm:py-5 rounded-2xl transition-all duration-200 hover:shadow-2xl hover:shadow-electric-500/40 active:scale-95 whitespace-nowrap"
            >
              <Phone className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
              {COMPANY.phone}
            </a>
            <Link
              href="/quote"
              className="group inline-flex items-center justify-center gap-3 bg-white/5 hover:bg-white/10 border border-white/20 text-white font-bold text-lg sm:text-xl px-7 sm:px-10 py-5 sm:py-6 rounded-2xl transition-all duration-200 hover:border-electric-500/50 active:scale-95 backdrop-blur-sm whitespace-nowrap"
            >
              Get Virtual Estimate
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform flex-shrink-0" />
            </Link>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap justify-center gap-6 sm:gap-8"
          >
            {[
              { icon: Shield, text: "Licensed & Insured" },
              { icon: Star, text: "4.9 Stars · 47+ Reviews" },
              { icon: Clock, text: "24/7 Emergency Service" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-slate-400">
                <div className="w-8 h-8 bg-electric-500/15 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-electric-500" />
                </div>
                <span className="text-sm font-medium whitespace-nowrap">{text}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-navy-900 to-transparent pointer-events-none" />
    </section>
  );
}
