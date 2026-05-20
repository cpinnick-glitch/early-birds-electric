"use client";

import Link from "next/link";
import { Star, Quote, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { REVIEWS } from "@/lib/data/reviews";

export function ReviewsSection() {
  const featured = REVIEWS.slice(0, 3);

  return (
    <section className="py-24 bg-navy-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-4">
            <div className="w-8 h-px bg-electric-500" />
            Real Reviews
            <div className="w-8 h-px bg-electric-500" />
          </div>
          <h2 className="text-4xl lg:text-5xl font-black text-white mb-4">
            What Oklahoma Customers Say
          </h2>
          {/* Star display */}
          <div className="flex items-center justify-center gap-2 mb-2">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-6 h-6 fill-electric-500 text-electric-500" />
            ))}
          </div>
          <p className="text-slate-400">4.9 average across 47+ verified reviews</p>
        </motion.div>

        {/* Review cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {featured.map((review, i) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-navy-800/60 border border-white/10 rounded-2xl p-8 relative hover:border-electric-500/30 transition-colors card-glow"
            >
              {/* Quote icon */}
              <Quote className="w-8 h-8 text-electric-500/30 absolute top-6 right-6" />

              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {[...Array(review.rating)].map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-electric-500 text-electric-500" />
                ))}
              </div>

              {/* Text */}
              <p className="text-slate-300 text-sm leading-relaxed mb-6 italic">
                "{review.text}"
              </p>

              {/* Author */}
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-white text-sm">{review.author}</div>
                  <div className="text-slate-500 text-xs">{review.location}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-electric-500 font-medium">{review.service}</div>
                  <div className="text-xs text-slate-600">{review.source}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center">
          <Link
            href="/reviews"
            className="inline-flex items-center gap-2 text-electric-400 font-semibold hover:text-electric-300 transition-colors"
          >
            Read All Reviews
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
