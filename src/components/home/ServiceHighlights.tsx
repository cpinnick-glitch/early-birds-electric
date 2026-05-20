"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Home, Building2, Cpu, Wrench, Zap, Car,
  Lightbulb, Search, Cable, AlertTriangle, ArrowRight,
} from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  Home, Building2, Cpu, Wrench, Zap, Car, Lightbulb, Search, Cable, AlertTriangle,
};

const FEATURED_SERVICES = [
  {
    icon: "Cpu",
    title: "Panel Upgrades",
    desc: "200-amp service upgrades done right. Protect your home with a modern electrical panel.",
    href: "/services#panel-upgrades",
    accent: false,
  },
  {
    icon: "AlertTriangle",
    title: "24/7 Emergency",
    desc: "Electrical emergency? We respond fast — day or night, weekends included.",
    href: "/services#emergency",
    accent: true,
  },
  {
    icon: "Cable",
    title: "Home Rewiring",
    desc: "Full rewires for older homes. Knob-and-tube, aluminum wiring replaced safely.",
    href: "/services#rewiring",
    accent: false,
  },
  {
    icon: "Car",
    title: "EV Charger Install",
    desc: "Level 2 EV charging stations wired and permitted. Charge your car overnight at home.",
    href: "/services#ev-charger",
    accent: false,
  },
  {
    icon: "Zap",
    title: "Generator Hookup",
    desc: "Oklahoma weather demands backup power. We install and wire standby generators.",
    href: "/services#generator",
    accent: false,
  },
  {
    icon: "Home",
    title: "Residential Services",
    desc: "All things residential — from outlet installation to brand-new home wiring.",
    href: "/services#residential",
    accent: false,
  },
];

export function ServiceHighlights() {
  return (
    <section className="py-24 bg-navy-900 relative">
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
            What We Do
            <div className="w-8 h-px bg-electric-500" />
          </div>
          <h2 className="text-4xl lg:text-5xl font-black text-white mb-4">
            Electrical Services Done Right
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            From simple repairs to complete rewires — we handle every electrical job with the
            same care, precision, and professional guarantee.
          </p>
        </motion.div>

        {/* Service grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURED_SERVICES.map((service, i) => {
            const Icon = ICON_MAP[service.icon] || Zap;
            return (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              >
                <Link
                  href={service.href}
                  className={`group block p-8 rounded-2xl border transition-all duration-300 card-glow h-full ${
                    service.accent
                      ? "bg-electric-500/10 border-electric-500/40 hover:border-electric-500"
                      : "bg-navy-800/50 border-white/10 hover:border-electric-500/40"
                  }`}
                >
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 transition-colors ${
                    service.accent
                      ? "bg-electric-500/20 group-hover:bg-electric-500/30"
                      : "bg-electric-500/10 group-hover:bg-electric-500/20"
                  }`}>
                    <Icon className="w-7 h-7 text-electric-500" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3 group-hover:text-electric-400 transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-4">{service.desc}</p>
                  <div className="flex items-center gap-1 text-electric-500 text-sm font-semibold">
                    Learn More
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* View all CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="text-center mt-12"
        >
          <Link
            href="/services"
            className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/20 hover:border-electric-500/50 text-white font-bold px-8 py-4 rounded-2xl transition-all duration-200"
          >
            View All Services
            <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
