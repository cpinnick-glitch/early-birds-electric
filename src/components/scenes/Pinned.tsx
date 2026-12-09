"use client";

import { useSyncedScroll } from "@/lib/useSyncedScroll";
import { useRef, type ReactNode } from "react";
import { useReducedMotion, type MotionValue } from "framer-motion";

/**
 * A tall section whose inner frame sticks under the navbar while you scroll through it.
 * Children get the 0..1 scroll progress. With reduced motion the section is one screen tall
 * and children receive `still` so they can show their finished state.
 */
export function Pinned({
  height = 250,
  label,
  className = "",
  children,
}: {
  height?: number;
  label: string;
  className?: string;
  children: (p: MotionValue<number>, still: boolean) => ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  const scrollYProgress = useSyncedScroll(ref, ["start start", "end end"]);
  return (
    <section
      ref={ref}
      aria-label={label}
      style={{ height: reduce ? undefined : `calc(${height}vh * var(--pin, 1))` }}
      className={`relative ${className}`}
    >
      <div className={`${reduce ? "relative min-h-[100svh]" : "sticky top-20 h-[calc(100svh-5rem)]"} overflow-hidden`}>
        {children(scrollYProgress, reduce)}
      </div>
    </section>
  );
}
