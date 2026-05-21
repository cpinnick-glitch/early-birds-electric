"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Shield, Clock, Star, Award, Wrench, ThumbsUp } from "lucide-react";
import Image from "next/image";

const REASONS = [
  {
    icon: Shield,
    title: "Licensed & Fully Insured",
    desc: "Every technician is a licensed Oklahoma electrician. We carry full liability insurance so you're always protected.",
  },
  {
    icon: Clock,
    title: "On Time, Every Time",
    desc: "We respect your time. When we say 8 AM, we mean 8 AM — not a 4-hour window.",
  },
  {
    icon: Star,
    title: "4.9-Star Reputation",
    desc: "Dozens of verified 5-star reviews from real Oklahoma homeowners and businesses.",
  },
  {
    icon: Award,
    title: "BBB A+ Rated",
    desc: "Accredited through the Better Business Bureau with an A+ rating, earned honestly.",
  },
  {
    icon: Wrench,
    title: "Done Right the First Time",
    desc: "We don't cut corners or upsell unnecessary work. Honest diagnosis, clean fix.",
  },
  {
    icon: ThumbsUp,
    title: "Local Oklahoma Company",
    desc: "When you call Early Birds, you're talking to your neighbors — not a call center.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="py-40 bg-navy-950 relative overflow-hidden">
      <div className="absolute inset-0 electric-grid opacity-30" />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid lg:grid-cols-2 gap-24 items-center">
          {/* Left: photo */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="relative h-[600px] rounded-3xl overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=900&q=85&auto=format&fit=crop"
                alt="Licensed electrician at work"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              {/* Fleet badge */}
              <div className="absolute bottom-8 left-8 right-8 bg-black/85 backdrop-blur-md border border-electric-500/30 rounded-2xl p-5">
                <div className="flex items-center gap-4">
                  <img
                    src="/logo-bird.jpg"
                    alt="Early Birds Electric service van"
                    className="w-16 h-16 rounded-xl object-cover flex-shrink-0 border border-electric-500/40"
                  />
                  <div className="min-w-0">
                    <div className="text-electric-500 text-xs font-bold uppercase tracking-wider mb-1">Our Fleet</div>
                    <div className="text-white font-black text-lg leading-tight">Ready to Roll 24/7</div>
                    <div className="text-slate-400 text-sm">4.9 ★ · 47+ reviews · Since 2013</div>
                  </div>
                </div>
              </div>
            </div>
            {/* Neon glow behind image */}
            <div className="absolute -inset-4 bg-electric-500/5 rounded-3xl blur-2xl -z-10" />
          </motion.div>

          {/* Right: text + grid */}
          <div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="mb-14"
            >
              <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-5">
                <div className="w-8 h-px bg-electric-500" />
                Why Early Birds?
              </div>
              <h2 className="text-4xl lg:text-5xl font-black text-white mb-6 leading-tight">
                We're the Electricians
                <br />
                <span className="gradient-text">Oklahoma Calls Back</span>
              </h2>
              <p className="text-slate-400 text-lg leading-relaxed">
                Founded in 2013 by Chris Pinnick, Early Birds Electric has built its reputation
                one job at a time. Local, honest, and built to last.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {REASONS.map((reason, i) => (
                <motion.div
                  key={reason.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="bg-navy-800/80 border border-white/8 rounded-2xl p-6 hover:border-electric-500/30 transition-all"
                >
                  <div className="w-10 h-10 bg-electric-500/15 rounded-xl flex items-center justify-center mb-4">
                    <reason.icon className="w-5 h-5 text-electric-500" />
                  </div>
                  <h3 className="font-bold text-white text-sm mb-2">{reason.title}</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">{reason.desc}</p>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="flex gap-4 mt-10"
            >
              <Link
                href="/about"
                className="inline-flex items-center justify-center gap-2 bg-electric-500 hover:bg-electric-400 text-black font-bold px-6 py-3 rounded-xl transition-all hover:shadow-lg hover:shadow-electric-500/30"
              >
                Our Story
              </Link>
              <Link
                href="/reviews"
                className="inline-flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold px-6 py-3 rounded-xl transition-all"
              >
                Read Reviews
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
