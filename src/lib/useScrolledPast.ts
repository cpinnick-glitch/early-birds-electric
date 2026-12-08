"use client";

import { useSyncExternalStore } from "react";

function subscribe(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}

/** True once the page has scrolled past `px`, so floating buttons stay out of the first screen. */
export function useScrolledPast(px: number) {
  return useSyncExternalStore(subscribe, () => window.scrollY > px, () => false);
}
