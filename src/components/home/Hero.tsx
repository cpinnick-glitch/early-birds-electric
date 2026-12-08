"use client";

import Link from "next/link";
import Image from "next/image";
import { Phone, ArrowRight, Shield, Star, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { COMPANY } from "@/lib/data/company";

export function Hero() {
  return (
    <section className="relative -mt-20 overflow-hidden">
      {/* Background: deep black with a brand-green glow (no photo) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% 28%, rgba(120,200,41,0.16) 0%, rgba(120,200,41,0.05) 35%, rgba(0,0,0,0) 70%), linear-gradient(180deg, #050505 0%, #0b0b0b 55%, #080808 100%)",
        }}
      />
      {/* Grid overlay, fading out toward the edges */}
      <div
        className="absolute inset-0 electric-grid opacity-70"
        style={{
          maskImage: "radial-gradient(ellipse 80% 70% at 50% 40%, black 30%, transparent 85%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 50% 40%, black 30%, transparent 85%)",
        }}
      />
      {/* Thin green light line along the top */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[70%] h-px bg-gradient-to-r from-transparent via-electric-500/50 to-transparent" />

      {/* Neon glow orbs */}
      <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-electric-500/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-electric-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-32 pb-0 lg:pt-40">
        <div className="max-w-6xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="flex justify-center mb-8"
          >
            <div className="inline-flex items-center gap-2 bg-electric-500/15 border border-electric-500/40 text-electric-400 text-xs sm:text-sm font-bold px-4 py-2 rounded-full">
              <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-electric-400 flex-shrink-0" />
              <span>Locally Owned · Oklahoma City</span>
            </div>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-black text-white leading-[0.92] tracking-tight mb-3"
          >
            Early Birds{" "}
            <span className="block lg:inline gradient-text glow-text">Electric</span>{" "}
            <span className="block text-2xl lg:text-3xl font-bold tracking-normal leading-snug text-white mt-6">
              Oklahoma City&apos;s Trusted Electricians
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl lg:text-2xl text-slate-300 max-w-4xl mx-auto mb-10 leading-relaxed"
          >
            Licensed, insured, and working in the OKC metro since 2013. Panel upgrades,
            rewires, EV chargers, generators, and new construction.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-10"
          >
            <a
              href={`tel:${COMPANY.phone}`}
              className="group inline-flex items-center justify-center gap-3 font-black text-lg h-16 px-8 sm:w-80 rounded-2xl transition-all duration-200 active:scale-95 whitespace-nowrap bg-electric-500 hover:bg-electric-400 text-black hover:shadow-2xl hover:shadow-electric-500/20"
            >
              <Phone className="w-5 h-5 flex-shrink-0" />
              {COMPANY.phone}
            </a>
            <Link
              href="/quote"
              className="group inline-flex items-center justify-center gap-3 font-black text-lg h-16 px-8 sm:w-80 rounded-2xl transition-all duration-200 active:scale-95 whitespace-nowrap bg-white/5 hover:bg-white/10 border border-white/20 text-white hover:border-electric-500/50 backdrop-blur-sm"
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
            className="flex flex-wrap justify-center gap-3 sm:gap-4"
          >
            {[
              { icon: Shield, text: "Licensed & Insured" },
              { icon: Star, text: "5-Star Rated on Google" },
              { icon: Clock, text: "Text or Call Us" },
            ].map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-center gap-2.5 rounded-full bg-black/70 backdrop-blur-sm border border-white/15 pl-2 pr-4 py-1.5 shadow-lg shadow-black/40"
              >
                <div className="w-7 h-7 bg-electric-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-black" />
                </div>
                <span className="text-sm font-bold text-white whitespace-nowrap">{text}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Full-width crew photo. It starts behind the buttons (ladders/sky only),
          darkened at the top for the text; every face sits below the text. */}
      <div className="relative z-0 -mt-[19.75vw] sm:-mt-[21.75vw] lg:-mt-[25.75vw] pointer-events-none select-none">
        <Image
          src="/team/hero-crew-tall.jpg"
          alt="The Early Birds Electric crew with their work truck"
          width={1920}
          height={1418}
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className="block w-full max-w-[1920px] mx-auto h-auto"
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.18) 10%, rgba(0,0,0,0.45) 20%, rgba(0,0,0,0.8) 28%, black 34%, black 90%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.18) 10%, rgba(0,0,0,0.45) 20%, rgba(0,0,0,0.8) 28%, black 34%, black 90%, transparent 100%)",
          }}
        />
      </div>

    </section>
  );
}
