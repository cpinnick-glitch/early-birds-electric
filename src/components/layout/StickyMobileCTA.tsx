"use client";

import Link from "next/link";
import { Phone, MessageSquare, CalendarCheck } from "lucide-react";
import { COMPANY } from "@/lib/data/company";

export function StickyMobileCTA() {
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
      <div className="flex border-t border-white/10 shadow-2xl shadow-black/60">
        <a
          href={`tel:${digits}`}
          className="flex-1 flex items-center justify-center gap-2 bg-navy-900/95 backdrop-blur-sm py-4 text-electric-400 font-bold text-sm border-r border-white/10 active:bg-navy-800 transition-colors"
        >
          <Phone className="w-5 h-5" />
          Call
        </a>
        <a
          href={`sms:${digits}`}
          className="flex-1 flex items-center justify-center gap-2 bg-navy-900/95 backdrop-blur-sm py-4 text-electric-400 font-bold text-sm border-r border-white/10 active:bg-navy-800 transition-colors"
        >
          <MessageSquare className="w-5 h-5" />
          Text
        </a>
        <Link
          href="/book"
          className="flex-1 flex items-center justify-center gap-2 bg-electric-500 py-4 text-navy-900 font-bold text-sm active:bg-electric-400 transition-colors"
        >
          <CalendarCheck className="w-5 h-5" />
          Book Online
        </Link>
      </div>
    </div>
  );
}
