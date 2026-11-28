"use client";

import Link from "next/link";
import { CalendarCheck, MessageSquare, Phone } from "lucide-react";
import { COMPANY } from "@/lib/data/company";

/** Big, always-visible call button on desktop, with Text and Book Online above it
 *  (below lg the sticky bottom bar handles this). */
export function FloatingCallButton() {
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");
  return (
    <div className="hidden lg:flex fixed bottom-6 right-6 z-[60] flex-col items-end gap-3">
      <div className="flex gap-2">
        <a
          href={`sms:${digits}`}
          className="flex items-center gap-2 rounded-full bg-navy-900/95 border border-white/15 px-4 py-2.5 text-sm font-bold text-white shadow-xl hover:border-electric-500 transition"
          aria-label={`Text ${COMPANY.name} at ${COMPANY.phone}`}
        >
          <MessageSquare className="w-4 h-4 text-electric-400" />
          Text Us
        </a>
        <Link
          href="/book"
          className="flex items-center gap-2 rounded-full bg-navy-900/95 border border-white/15 px-4 py-2.5 text-sm font-bold text-white shadow-xl hover:border-electric-500 transition"
        >
          <CalendarCheck className="w-4 h-4 text-electric-400" />
          Book Online
        </Link>
      </div>
      <a
        href={`tel:${digits}`}
        className="call-pulse flex items-center gap-3 rounded-full bg-electric-500 pl-5 pr-7 py-4 text-black shadow-2xl shadow-electric-500/40 hover:bg-electric-400 transition"
        aria-label={`Call ${COMPANY.name} at ${COMPANY.phone}`}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black text-electric-400">
          <Phone className="w-6 h-6" />
        </span>
        <span className="flex flex-col leading-none">
          <span className="text-xs font-bold uppercase tracking-wider">Call Now</span>
          <span className="text-2xl font-black tracking-tight">{COMPANY.phone}</span>
        </span>
      </a>
    </div>
  );
}
