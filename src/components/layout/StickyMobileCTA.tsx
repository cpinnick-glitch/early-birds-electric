"use client";

import Link from "next/link";
import { Phone, MessageSquare, CalendarCheck } from "lucide-react";
import { COMPANY } from "@/lib/data/company";

export function StickyMobileCTA() {
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
      <div className="flex gap-2 border-t border-ink/10 bg-paper/95 backdrop-blur-md px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-10px_24px_-16px_rgba(15,34,64,0.4)]">
        <Link
          href="/book"
          className="flex-[1.4] flex items-center justify-center gap-2 rounded-xl bg-lime py-3.5 text-ink font-extrabold active:bg-lime-hover transition-colors"
        >
          <CalendarCheck className="w-5 h-5" aria-hidden="true" />
          Book Online
        </Link>
        <a
          href={`tel:${digits}`}
          className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-ink/15 bg-white py-3.5 text-ink font-bold active:bg-sky-100 transition-colors"
        >
          <Phone className="w-5 h-5 text-lime-700" aria-hidden="true" />
          Call
        </a>
        <a
          href={`sms:${digits}`}
          className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-ink/15 bg-white py-3.5 text-ink font-bold active:bg-sky-100 transition-colors"
        >
          <MessageSquare className="w-5 h-5 text-lime-700" aria-hidden="true" />
          Text
        </a>
      </div>
    </div>
  );
}
