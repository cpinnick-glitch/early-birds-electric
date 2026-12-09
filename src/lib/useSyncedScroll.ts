"use client";

import { useMotionValue, useMotionValueEvent, useScroll } from "framer-motion";
import type { RefObject } from "react";

type Offset = NonNullable<Parameters<typeof useScroll>[0]>["offset"];

/**
 * Scroll progress for a section, copied into a plain motion value.
 * framer-motion hands some scroll-linked opacity animations to the browser's native
 * ScrollTimeline, which measures pinned (sticky) sections differently from the JS value,
 * so layers in one scene drifted out of step. A plain copy keeps every layer on one clock.
 */
export function useSyncedScroll(target: RefObject<HTMLElement | null>, offset: Offset) {
  const { scrollYProgress } = useScroll({ target, offset });
  const p = useMotionValue(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => p.set(v));
  return p;
}
