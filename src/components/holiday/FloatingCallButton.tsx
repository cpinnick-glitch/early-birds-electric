"use client";

import { Phone } from "lucide-react";
import { COMPANY } from "@/lib/data/company";
import { usePathname } from "next/navigation";
import { useScrolledPast } from "@/lib/useScrolledPast";

/** Always-visible call button on desktop (Book Online lives in the navbar;
 *  below lg the sticky bottom bar handles book/call/text). */
export function FloatingCallButton() {
  const pastHero = useScrolledPast(640);
  const shown = usePathname() !== "/" || pastHero;
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");
  return (
    <div className={`hidden lg:flex fixed bottom-6 right-6 z-[60] flex-col items-end gap-3 transition-all duration-300 ${shown ? "opacity-100 translate-y-0" : "invisible opacity-0 translate-y-4"}`}>
      <a
        href={`tel:${digits}`}
        className="call-pulse flex items-center gap-3 rounded-full bg-ink pl-2 pr-6 py-2 text-white shadow-[0_16px_36px_-12px_rgba(15,34,64,0.6)] hover:bg-ink-2 transition-colors"
        aria-label={`Call ${COMPANY.name} at ${COMPANY.phone}`}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lime text-ink">
          <Phone className="w-5 h-5" aria-hidden="true" />
        </span>
        <span className="flex flex-col leading-none">
          <span className="text-[0.7rem] font-bold text-sun-soft">Call or text</span>
          <span className="tabular text-xl font-extrabold tracking-tight">{COMPANY.phone}</span>
        </span>
      </a>
    </div>
  );
}
