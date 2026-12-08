"use client";

import { usePathname } from "next/navigation";
import { isHolidaySeason } from "@/lib/holidaySeason";

const BULB_COLORS = ["#e53935", "#78C829", "#fbc02d", "#1e88e5", "#ffffff"];

/** Festive touches (lights under the navbar), homepage only and only during the season. */
export function HolidayDecor() {
  const pathname = usePathname();
  const show = pathname === "/" && isHolidaySeason();

  if (!show) return null;

  return (
    <>
      {/* String of lights just below the fixed navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-20 z-40 h-5 overflow-hidden"
      >
        <svg className="absolute top-0 left-0 w-full h-3" preserveAspectRatio="none" viewBox="0 0 100 4">
          <path d="M0 0 Q 2.5 3 5 0 T 10 0 T 15 0 T 20 0 T 25 0 T 30 0 T 35 0 T 40 0 T 45 0 T 50 0 T 55 0 T 60 0 T 65 0 T 70 0 T 75 0 T 80 0 T 85 0 T 90 0 T 95 0 T 100 0" stroke="#1b5e20" strokeWidth="0.4" fill="none" />
        </svg>
        <div className="flex justify-between px-1">
          {Array.from({ length: 40 }).map((_, i) => (
            <span
              key={i}
              className="holiday-bulb mt-[5px] block h-2.5 w-1.5 rounded-full"
              style={{
                backgroundColor: BULB_COLORS[i % BULB_COLORS.length],
                color: BULB_COLORS[i % BULB_COLORS.length],
                animationDelay: `${(i % 5) * 0.35}s`,
              }}
            />
          ))}
        </div>
      </div>

    </>
  );
}
