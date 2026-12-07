"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { isHolidaySeason } from "@/lib/holidaySeason";

const BULB_COLORS = ["#e53935", "#78C829", "#fbc02d", "#1e88e5", "#ffffff"];

type Flake = { left: number; size: number; duration: number; delay: number; drift: number; opacity: number };

/** Festive touches (lights under the navbar + gentle snowfall), homepage only and only during the season. */
export function HolidayDecor() {
  const pathname = usePathname();
  const show = pathname === "/" && isHolidaySeason();
  const [flakes, setFlakes] = useState<Flake[]>([]);

  useEffect(() => {
    let reduce = false;
    try {
      reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      reduce = false;
    }
    if (reduce || !show) return;
    const count = window.innerWidth < 768 ? 18 : 36;
    // Next frame, so the snow is added after the page has painted (no extra render during hydration).
    const frame = window.requestAnimationFrame(() =>
      setFlakes(
        Array.from({ length: count }, () => ({
          left: Math.random() * 100,
          size: 3 + Math.random() * 5,
          duration: 9 + Math.random() * 10,
          delay: -Math.random() * 18,
          drift: -30 + Math.random() * 60,
          opacity: 0.35 + Math.random() * 0.5,
        }))
      )
    );
    return () => window.cancelAnimationFrame(frame);
  }, [show]);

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

      {/* Snowfall */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
        {flakes.map((f, i) => (
          <span
            key={i}
            className="snowflake absolute -top-4 rounded-full bg-white"
            style={
              {
                left: `${f.left}%`,
                width: f.size,
                height: f.size,
                opacity: f.opacity,
                animationDuration: `${f.duration}s`,
                animationDelay: `${f.delay}s`,
                "--drift": `${f.drift}px`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </>
  );
}
