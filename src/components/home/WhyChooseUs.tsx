"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Shield, Clock, Star, Award, Wrench, ThumbsUp } from "lucide-react";

const REASONS = [
  {
    icon: Shield,
    title: "Licensed & Fully Insured",
    desc: "Every technician is a licensed Oklahoma electrician. We carry full liability insurance so you're always protected.",
  },
  {
    icon: Clock,
    title: "On Time, Every Time",
    desc: "We respect your time. When we say 8 AM, we mean 8 AM — not a 4-hour window. Period.",
  },
  {
    icon: Star,
    title: "4.9-Star Reputation",
    desc: "Dozens of verified 5-star reviews from real Oklahoma homeowners and businesses. Our work speaks for itself.",
  },
  {
    icon: Award,
    title: "BBB A+ Rated",
    desc: "Accredited through the Better Business Bureau with an A+ rating. We've earned our reputation the honest way.",
  },
  {
    icon: Wrench,
    title: "Done Right the First Time",
    desc: "We don't cut corners or upsell unnecessary work. You get an honest diagnosis and a clean, code-compliant fix.",
  },
  {
    icon: ThumbsUp,
    title: "Local Oklahoma Company",
    desc: "We live and work here. When you call Early Birds, you're talking to your neighbors — not a call center.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="py-24 bg-navy-950/80 relative overflow-hidden">
      {/* Background accent */}
      <div className="absolute inset-0 electric-grid opacity-40" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-full bg-gradient-to-b from-electric-500/20 via-transparent to-transparent" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-4">
              <div className="w-8 h-px bg-electric-500" />
              Why Early Birds?
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-white mb-6 leading-tight">
              We're the Electricians Oklahoma{" "}
              <span className="gradient-text">Calls Back</span>
            </h2>
            <p className="text-slate-400 text-lg leading-relaxed mb-8">
              Founded in 2013 by Chris Pinnick, Early Birds Electric has built its reputation
              one job at a time. We're not a big franchise — we're a local Oklahoma company
              that takes pride in doing honest work at fair prices.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/about"
                className="inline-flex items-center justify-center gap-2 bg-electric-500 hover:bg-electric-400 text-navy-900 font-bold px-6 py-3 rounded-xl transition-all hover:shadow-lg hover:shadow-electric-500/30"
              >
                Our Story
              </Link>
              <Link
                href="/reviews"
                className="inline-flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/20 text-white font-bold px-6 py-3 rounded-xl transition-all"
              >
                Read Reviews
              </Link>
            </div>
          </motion.div>

          {/* Right: Reasons grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {REASONS.map((reason, i) => (
              <motion.div
                key={reason.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="bg-navy-800/60 border border-white/8 rounded-2xl p-6 hover:border-electric-500/30 transition-colors"
              >
                <div className="w-10 h-10 bg-electric-500/15 rounded-xl flex items-center justify-center mb-4">
                  <reason.icon className="w-5 h-5 text-electric-500" />
                </div>
                <h3 className="font-bold text-white text-sm mb-2">{reason.title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">{reason.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
