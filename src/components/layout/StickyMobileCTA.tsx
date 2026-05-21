"use client";

import Link from "next/link";
import { Phone, FileText } from "lucide-react";
import { COMPANY } from "@/lib/data/company";

export function StickyMobileCTA() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
      <div className="flex border-t border-white/10 shadow-2xl shadow-black/60">
        <a
          href={`tel:${COMPANY.phone}`}
          className="flex-1 flex items-center justify-center gap-2 bg-navy-900/95 backdrop-blur-sm py-4 text-electric-400 font-bold text-sm border-r border-white/10 active:bg-navy-800 transition-colors"
        >
          <Phone className="w-5 h-5" />
          Call Now
        </a>
        <Link
          href="/quote"
          className="flex-1 flex items-center justify-center gap-2 bg-electric-500 py-4 text-navy-900 font-bold text-sm active:bg-electric-400 transition-colors"
        >
          <FileText className="w-5 h-5" />
          Virtual Estimate
        </Link>
      </div>
    </div>
  );
}
