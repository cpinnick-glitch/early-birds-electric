"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * A full-bleed background clip. Loads only when it gets near the screen, plays muted and
 * looping while visible, picks a smaller file on phones, and shows the still poster for
 * people who ask for reduced motion. The still sits behind the video (small and lazy on
 * phones) so nothing downloads until it is needed.
 */
// Descriptions of each still, for Google Images and screen readers.
const SCENE_ALT: Record<string, string> = {
  sunrise: "Birds lifting off the power lines over a quiet Oklahoma neighborhood street at sunrise",
  storm: "Dark storm clouds rolling over a rainy neighborhood street in the evening",
  generator: "A standby home generator running beside a brick house during a nighttime rainstorm, with the lights still on inside",
  ev: "An electric car plugged into a wall-mounted home EV charger in a garage",
  "lights-on": "Street lights and porch lights glowing along a wet neighborhood street after a storm",
  holiday: "A brick house outlined in warm white holiday lights, with lit trees and a wreath on the front door",
  "panel-old": "An old, rusty screw-in fuse box with exposed wiring on a basement wall",
  "panel-new": "A new breaker panel with neatly routed, labeled circuits",
};

export function SceneVideo({
  name,
  className = "",
  loop = true,
  eager = false,
  alt,
}: {
  name: string;
  className?: string;
  loop?: boolean;
  eager?: boolean;
  alt?: string;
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
    <>
    <picture>
      <source media="(max-width: 767px)" srcSet={`/scenes/${name}-sm.jpg`} />
      <img
        src={`/scenes/${name}.jpg`}
        alt={alt ?? SCENE_ALT[name] ?? ""}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
        className={`absolute inset-0 w-full h-full object-cover ${className}`}
      />
    </picture>
    <video
      ref={ref}
      src={src ?? undefined}
      muted
      loop={loop}
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      className={`absolute inset-0 w-full h-full object-cover ${className}`}
    />
    </>
  );
}
