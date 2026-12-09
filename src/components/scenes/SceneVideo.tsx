"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * A full-bleed background clip. Loads only when it gets near the screen, plays muted and
 * looping while visible, picks a smaller file on phones, and shows the still poster for
 * people who ask for reduced motion.
 */
export function SceneVideo({
  name,
  className = "",
  loop = true,
  eager = false,
}: {
  name: string;
  className?: string;
  loop?: boolean;
  eager?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return;
    const pick = () => `/scenes/${name}${window.innerWidth < 768 ? "-sm" : ""}.mp4`;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSrc((s) => s ?? pick());
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      },
      { rootMargin: eager ? "0px" : "60% 0px" }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [name, reduce, eager]);

  useEffect(() => {
    if (src) ref.current?.play().catch(() => {});
  }, [src]);

  return (
    <video
      ref={ref}
      src={src ?? undefined}
      poster={`/scenes/${name}.jpg`}
      muted
      loop={loop}
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      className={`absolute inset-0 w-full h-full object-cover ${className}`}
    />
  );
}
