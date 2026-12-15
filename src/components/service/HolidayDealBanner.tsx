"use client";

import { useEffect, useState } from "react";
import { Gift } from "lucide-react";

// Same end as the coupon popup: end of Feb 28, 2027 (Central time).
const EXPIRES_AT = Date.parse("2027-03-01T06:00:00Z");

// Small deal strip at the top of the service pages (where Google ads land).
// Hidden after the offer ends; the button opens the existing coupon popup.
export function HolidayDealBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(Date.now() < EXPIRES_AT), []);
  if (!show) return null;
  return (
    <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mb-4 px-4 py-2 rounded-full bg-lime/90 border-[2px] border-ink text-ink text-sm sm:text-base font-bold">
      <Gift className="w-4 h-4" aria-hidden />
      <span>Holiday deal: 15% off through Feb 28</span>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event("eb:open-coupon"))}
        className="underline underline-offset-2 font-black"
      >
        Get the coupon
      </button>
    </div>
  );
}
