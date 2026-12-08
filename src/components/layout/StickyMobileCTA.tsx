"use client";

import Link from "next/link";
import { Phone, MessageSquare, CalendarCheck } from "lucide-react";
import { COMPANY } from "@/lib/data/company";

export function StickyMobileCTA() {
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");
  const cell = "flex-1 flex items-center justify-center gap-2 py-3.5 font-bold text-[0.95rem]";
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-paper border-t-[3px] border-ink pb-[env(safe-area-inset-bottom)]">
      <div className="flex">
        <a href={`tel:${digits}`} className={`${cell} bg-ink text-paper`}>
          <Phone className="w-5 h-5" aria-hidden="true" />
          Call
        </a>
        <a href={`sms:${digits}`} className={`${cell} border-r-[3px] border-ink`}>
          <MessageSquare className="w-5 h-5" aria-hidden="true" />
          Text
        </a>
        <Link href="/book" className={`${cell} bg-lime`}>
          <CalendarCheck className="w-5 h-5" aria-hidden="true" />
          Book online
        </Link>
      </div>
    </div>
  );
}
