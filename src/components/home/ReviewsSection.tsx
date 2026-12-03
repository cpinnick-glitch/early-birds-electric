"use client";

import Link from "next/link";
import { Star, Quote, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { REVIEWS } from "@/lib/data/reviews";

export function ReviewsSection() {
  const featured = REVIEWS.slice(0, 3);

  return (
    <section className="py-40 bg-navy-900">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-5">
            <div className="w-8 h-px bg-electric-500" />
            Real Reviews
            <div className="w-8 h-px bg-electric-500" />
          </div>
          <h2 className="text-5xl lg:text-6xl font-black text-white mb-6">
            What Oklahoma Customers Say
          </h2>
          <div className="flex items-center justify-center gap-2 mb-3">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-7 h-7 fill-electric-500 text-electric-500" />
            ))}
          </div>
          <p className="text-slate-400 text-lg">5-star rated on Google &amp; Facebook</p>
        </motion.div>

        {/* Review cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {featured.map((review, i) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-navy-800/70 border border-white/8 rounded-3xl p-10 relative hover:border-electric-500/30 transition-all card-glow"
            >
              <Quote className="w-10 h-10 text-electric-500/20 absolute top-8 right-8" />
              <div className="flex gap-1 mb-6">
                {[...Array(review.rating)].map((_, j) => (
                  <Star key={j} className="w-5 h-5 fill-electric-500 text-electric-500" />
                ))}
              </div>
              <p className="text-slate-300 leading-relaxed mb-8 italic text-base">
                &quot;{review.text}&quot;
              </p>
              <div className="flex items-center justify-between border-t border-white/5 pt-6">
                <div>
                  <div className="font-bold text-white">{review.author}</div>
                  <div className="text-slate-500 text-sm">{review.location}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-electric-500 font-medium">{review.service}</div>
                  <div className="text-xs text-slate-600">{review.source}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center">
          <Link
            href="/reviews"
            className="inline-flex items-center gap-2 text-electric-400 font-semibold hover:text-electric-300 transition-colors text-lg"
          >
            Read All Reviews
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
