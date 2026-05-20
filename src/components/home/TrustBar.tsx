"use client";

import { Shield, Award, Star, Zap, CheckCircle2 } from "lucide-react";

const BADGES = [
  { icon: Shield, label: "Licensed & Insured", sub: "Oklahoma State License" },
  { icon: Award, label: "BBB A+ Rated", sub: "Better Business Bureau" },
  { icon: Star, label: "4.9 Stars", sub: "47+ Verified Reviews" },
  { icon: Zap, label: "Since 2013", sub: "12 Years Experience" },
  { icon: CheckCircle2, label: "Free Estimates", sub: "No Obligation Quote" },
];

export function TrustBar() {
  return (
    <section className="bg-navy-800/40 border-y border-white/5 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-12">
          {BADGES.map((badge) => (
            <div key={badge.label} className="flex items-center gap-3">
              <div className="w-10 h-10 bg-electric-500/15 rounded-full flex items-center justify-center flex-shrink-0">
                <badge.icon className="w-5 h-5 text-electric-500" />
              </div>
              <div>
                <div className="font-bold text-white text-sm leading-tight">{badge.label}</div>
                <div className="text-slate-500 text-xs">{badge.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
