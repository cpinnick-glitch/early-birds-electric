"use client";

import { Phone } from "lucide-react";
import { COMPANY } from "@/lib/data/company";

/** Big, always-visible call button on desktop (Book Online lives in the navbar;
 *  below lg the sticky bottom bar handles call/text/book). */
export function FloatingCallButton() {
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");
  return (
    <div className="hidden lg:flex fixed bottom-6 right-6 z-[60] flex-col items-end gap-3">
      <a
        href={`tel:${digits}`}
        className="call-pulse flex items-center gap-3 rounded-full bg-electric-500 pl-5 pr-7 py-4 text-black shadow-2xl shadow-electric-500/20 hover:bg-electric-400 transition"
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
