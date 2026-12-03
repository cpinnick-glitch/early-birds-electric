"use client";

import Link from "next/link";
import Image from "next/image";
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
    desc: "We respect your time. When we say 8 AM, we mean 8 AM — not a 4-hour window.",
  },
  {
    icon: Star,
    title: "5-Star Reputation",
    desc: "Every one of our Google and Facebook reviews is 5 stars, from real Oklahoma homeowners and builders.",
  },
  {
    icon: Award,
    title: "BBB A+ Rated",
    desc: "Rated A+ by the Better Business Bureau, earned honestly.",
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
    <section className="w-full py-40 bg-navy-950 relative overflow-hidden">
      <div className="absolute inset-0 electric-grid opacity-30" />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Centered section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-5">
            <div className="w-8 h-px bg-electric-500" />
            Why Early Birds?
            <div className="w-8 h-px bg-electric-500" />
          </div>
          <h2 className="text-5xl lg:text-6xl font-black text-white mb-6 leading-tight">
            We&apos;re the Electricians
            <br />
            <span className="gradient-text">Oklahoma Calls Back</span>
          </h2>
          <p className="text-slate-400 text-xl max-w-2xl leading-relaxed mx-auto">
            Chris Pinnick has been doing electrical work since 2002 and founded Early Birds Electric in 2013.
            Local, honest, and built to last.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-24 items-center">
          {/* Left: photo */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden">
              <Image
                src="/team/truck-front.jpg"
                alt="An Early Birds Electric service truck"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 to-transparent" />
              {/* Owner badge */}
              <div className="absolute bottom-6 left-6 right-6 bg-black/85 backdrop-blur-md border border-electric-500/30 rounded-2xl p-5">
                <div className="flex items-center gap-4">
                  <Image
                    src="/owner-headshot.png"
                    alt="Chris Pinnick, Owner"
                    width={64}
                    height={64}
                    className="w-16 h-16 rounded-xl object-cover flex-shrink-0 border-2 border-electric-500/40"
                  />
                  <div className="min-w-0">
                    <div className="text-electric-500 text-xs font-bold uppercase tracking-wider mb-0.5">Founder & Owner</div>
                    <div className="text-white font-black text-lg leading-tight">Chris Pinnick</div>
                    <div className="text-slate-400 text-sm">Licensed Electrician · Since 2002</div>
                  </div>
                </div>
              </div>
            </div>
            {/* Neon glow behind image */}
            <div className="absolute -inset-4 bg-electric-500/5 rounded-3xl blur-2xl -z-10" />
          </motion.div>

          {/* Right: reasons grid */}
          <div>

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
