"use client";

import { Shield, Award, Star, Zap, CheckCircle2 } from "lucide-react";
import { COMPANY } from "@/lib/data/company";

const BADGES = [
  { icon: Shield,       label: "Licensed & Insured",  sub: "Oklahoma State License"   },
  { icon: Award,        label: "BBB Rating: A+",       sub: "Better Business Bureau"   },
  { icon: Star,         label: `${COMPANY.rating} Stars on Google`, sub: `${COMPANY.googleReviewCount} reviews`     },
  { icon: Zap,          label: "Since 2013",           sub: `${COMPANY.yearsInBusiness} Years Experience` },
  { icon: CheckCircle2, label: "Virtual Estimates",    sub: "No Obligation Quote"      },
];

export function TrustBar() {
  return (
    <section className="bg-navy-800/40 border-y border-white/5 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 2-col on mobile → 3-col on sm → 5 inline on lg */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap lg:justify-center gap-6 lg:gap-12">
          {BADGES.map((badge) => (
            <div key={badge.label} className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 bg-electric-500/15 rounded-full flex items-center justify-center flex-shrink-0">
                <badge.icon className="w-5 h-5 text-electric-500" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-white text-sm leading-tight truncate">{badge.label}</div>
                <div className="text-slate-500 text-xs truncate">{badge.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
