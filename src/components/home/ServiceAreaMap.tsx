"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, ArrowRight } from "lucide-react";
import { SERVICE_AREAS } from "@/lib/data/serviceAreas";
import { COMPANY } from "@/lib/data/company";

export function ServiceAreaMap() {
  return (
    <section className="py-24 bg-navy-800/30 relative overflow-hidden">
      <div className="absolute inset-0 electric-grid opacity-30" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-4">
            <div className="w-8 h-px bg-electric-500" />
            Where We Work
            <div className="w-8 h-px bg-electric-500" />
          </div>
          <h2 className="text-4xl lg:text-5xl font-black text-white mb-4">
            Serving the Oklahoma City Metro
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Based in Choctaw, we serve the entire OKC metro area and surrounding communities.
            If you&apos;re in central Oklahoma, we&apos;ve got you covered.
          </p>
        </motion.div>

        {/* Area grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-12">
          {SERVICE_AREAS.map((area, i) => (
            <motion.div
              key={area.slug}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="bg-navy-800/60 border border-white/10 rounded-xl p-4 hover:border-electric-500/40 hover:bg-navy-800/80 transition-all group relative"
            >
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-electric-500 flex-shrink-0 mt-0.5" />
                <div>
                  <Link href={`/service-areas/${area.slug}`} className="font-bold text-white text-sm group-hover:text-electric-400 transition-colors after:absolute after:inset-0">
                    {area.name}
                  </Link>
                  <div className="text-slate-500 text-xs">{area.county}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA + "Not listed?" */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <p className="text-slate-400 mb-6">
            Don&apos;t see your city?{" "}
            <a href={`tel:${COMPANY.phone}`} className="text-electric-400 font-semibold hover:underline">
              Call us
            </a>{" "}
            — we likely cover your area.
          </p>
          <Link
            href="/service-areas"
            className="inline-flex items-center gap-2 bg-electric-500 hover:bg-electric-400 text-navy-900 font-bold px-8 py-4 rounded-2xl transition-all hover:shadow-lg hover:shadow-electric-500/30"
          >
            View Full Service Area
            <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
