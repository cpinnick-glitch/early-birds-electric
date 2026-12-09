"use client";

import { Phone } from "lucide-react";
import { usePathname } from "next/navigation";
import { COMPANY } from "@/lib/data/company";
import { useScrolledPast } from "@/lib/useScrolledPast";

/** Always-visible call button on desktop (below lg the sticky bottom bar handles call/text/book). */
export function FloatingCallButton() {
  const pastHero = useScrolledPast(640);
  const shown = usePathname() !== "/" || pastHero;
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");
  return (
    <div className={`hidden lg:flex fixed bottom-6 right-6 z-[60] transition-all duration-300 ${shown ? "opacity-100" : "invisible opacity-0 translate-y-4"}`}>
      <a
        href={`tel:${digits}`}
        className="flex items-center gap-3 rounded-full border-[3px] border-ink bg-lime pl-2 pr-6 py-2 shadow-[5px_5px_0_#000] transition hover:-translate-x-px hover:-translate-y-px active:translate-x-1 active:translate-y-1 active:shadow-none"
        aria-label={`Call ${COMPANY.name} at ${COMPANY.phone}`}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-lime">
          <Phone className="w-5 h-5" aria-hidden="true" />
        </span>
        <span className="flex flex-col leading-none">
          <span className="text-xs font-bold">Call now</span>
          <span className="font-display text-[1.7rem] font-extrabold">{COMPANY.phone}</span>
        </span>
      </a>
    </div>
  );
}
