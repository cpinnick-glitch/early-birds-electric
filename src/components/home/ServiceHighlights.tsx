"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Home, Building2, Cpu, Wrench, Zap, Car,
  Lightbulb, Search, Cable, AlertTriangle, ArrowRight, HardHat, ShieldCheck, Fuel,
} from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  Home, Building2, Cpu, Wrench, Zap, Car, Lightbulb, Search, Cable, AlertTriangle, HardHat, ShieldCheck, Fuel,
};

type FeaturedService = {
  icon: string;
  title: string;
  desc: string;
  href: string;
  image?: string; // real job photo; cards without one show a branded icon panel instead
  accent: boolean;
  fullWidth: boolean;
};

const FEATURED_SERVICES: FeaturedService[] = [
  {
    icon: "ShieldCheck",
    title: "Whole-Home Surge Protection",
    desc: "One surge protector at your panel guards your HVAC, appliances and electronics from storm and outage surges.",
    href: "/services/surge-protection",
    accent: false,
    fullWidth: false,
  },
  {
    icon: "Fuel",
    title: "Generator Tune-Ups",
    desc: "Make sure your standby generator actually starts this winter. Service and repairs for most brands.",
    href: "/services/generator-maintenance",
    accent: false,
    fullWidth: false,
  },
  {
    icon: "Cpu",
    title: "Panel Upgrades",
    desc: "200-amp service upgrades and replacements for outdated panels.",
    href: "/services/panel-upgrades",
    image: "/jobs/panel-upgrade-labeled.jpg",
    accent: false,
    fullWidth: false,
  },
  {
    icon: "AlertTriangle",
    title: "Emergency Service",
    desc: "Lost power, a sparking outlet, or a breaker that won't reset? Text or call us, weekends included.",
    href: "/services/emergency-electrician",
    image: "https://images.unsplash.com/photo-1607631697491-61972eecf928?w=600&q=80&auto=format&fit=crop",
    accent: true,
    fullWidth: false,
  },
  {
    icon: "Cable",
    title: "Home Rewiring",
    desc: "Full rewires for older homes. Knob-and-tube, aluminum wiring replaced safely.",
    href: "/services/home-rewiring",
    image: "/jobs/home-rewiring-box.jpg",
    accent: false,
    fullWidth: false,
  },
  {
    icon: "Car",
    title: "EV Charger Install",
    desc: "Level 2 EV charging stations wired and permitted. Charge your car overnight at home.",
    href: "/services/ev-charger-installation",
    image: "https://images.unsplash.com/photo-1672149165274-5991710f3881?w=600&q=80&auto=format&fit=crop",
    accent: false,
    fullWidth: false,
  },
  {
    icon: "Zap",
    title: "Generator Hookup",
    desc: "We install and wire standby generators for the outages Oklahoma storms bring.",
    href: "/services/generator-installation",
    image: "/jobs/generator-install.jpg",
    accent: false,
    fullWidth: false,
  },
  {
    icon: "HardHat",
    title: "New Construction",
    desc: "Full electrical rough-in and finish work for new homes and additions. We coordinate with your builder start to finish.",
    href: "/services/new-construction-wiring",
    image: "/jobs/new-construction-rough-in.jpg",
    accent: false,
    fullWidth: false,
  },
  {
    icon: "Building2",
    title: "Commercial Electrical",
    desc: "Office buildouts, retail spaces, warehouses, and restaurants across the OKC metro.",
    href: "/services/commercial-electrician",
    image: "/jobs/commercial-panels.jpg",
    accent: false,
    fullWidth: false,
  },
];

export function ServiceHighlights() {
  return (
    <section className="w-full py-40 bg-navy-900 relative">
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
            What We Do
            <div className="w-8 h-px bg-electric-500" />
          </div>
          <h2 className="text-5xl lg:text-6xl font-black text-white mb-6">
            Electrical Services
          </h2>
          <p className="text-slate-400 text-xl max-w-2xl leading-relaxed mx-auto">
            Residential and commercial electrical work, from one outlet to a full rewire.
          </p>
        </motion.div>

        {/* Service grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURED_SERVICES.map((service, i) => {
            const Icon = ICON_MAP[service.icon] || Zap;
            return (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className={service.fullWidth ? "sm:col-span-2 lg:col-span-3" : ""}
              >
                <Link
                  href={service.href}
                  className={`group block rounded-3xl border transition-all duration-300 card-glow h-full ${
                    service.accent
                      ? "border-electric-500/40 hover:border-electric-500"
                      : "border-white/8 hover:border-electric-500/30"
                  }`}
                >
                  {/* Photo */}
                  <div className={`relative overflow-hidden rounded-t-3xl ${service.fullWidth ? "h-72 lg:h-80 rounded-3xl" : "h-52"}`}>
                    {!service.image ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-navy-800 via-navy-900 to-black electric-grid">
                        <Icon className="w-24 h-24 text-electric-500/80" aria-hidden="true" />
                      </div>
                    ) : service.image.startsWith("/") ? (
                      <Image
                        src={service.image}
                        alt={service.title}
                        fill
                        sizes={service.fullWidth ? "(max-width: 1280px) 100vw, 1216px" : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 400px"}
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      // Remote stock photos aren't on the image optimizer's allow-list, so a plain img is intended here.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={service.image}
                        alt={service.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className={`absolute top-4 left-4 w-12 h-12 rounded-xl flex items-center justify-center ${
                      service.accent ? "bg-electric-500" : "bg-black/60 backdrop-blur-sm border border-white/20"
                    }`}>
                      <Icon className={`w-6 h-6 ${service.accent ? "text-black" : "text-electric-500"}`} />
                    </div>
                    {service.accent && (
                      <div className="absolute top-4 right-4 bg-electric-500 text-black text-xs font-black px-3 py-1 rounded-full">
                        Text or Call
                      </div>
                    )}
                    {service.fullWidth && (
                      <div className="absolute bottom-6 left-8 right-8 lg:right-auto lg:max-w-xl">
                        <h3 className="text-3xl lg:text-4xl font-black text-white mb-2 group-hover:text-electric-400 transition-colors">
                          {service.title}
                        </h3>
                        <p className="text-slate-300 text-base leading-relaxed mb-4">{service.desc}</p>
                        <div className="flex items-center gap-1 text-electric-500 font-bold">
                          See Commercial Services
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Content — hidden for full-width (text is overlaid on photo) */}
                  {!service.fullWidth && (
                    <div className={`pl-12 pr-10 py-8 rounded-b-3xl ${service.accent ? "bg-electric-500/8" : "bg-navy-800/80"}`}>
                      <h3 className="text-xl font-black text-white mb-3 group-hover:text-electric-400 transition-colors">
                        {service.title}
                      </h3>
                      <p className="text-slate-400 text-sm leading-relaxed mb-5">{service.desc}</p>
                      <div className="flex items-center gap-1 text-electric-500 text-sm font-bold">
                        Learn More
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  )}
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="text-center mt-16"
        >
          <Link
            href="/services"
            className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/15 hover:border-electric-500/50 text-white font-bold px-10 py-5 rounded-2xl transition-all duration-200 text-lg"
          >
            View All Services
            <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
