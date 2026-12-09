"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import { Pinned } from "./Pinned";

/*
 * Scroll drives the camera: 64 frames of a dolly through open stud walls, ending on a new panel.
 * Frames load when the section gets close; until then the first frame shows as a still.
 */

const FRAMES = 64;
const src = (i: number) => `/scenes/walls/f${String(i + 1).padStart(3, "0")}.webp`;

const CHAPTERS = [
  {
    kicker: "Rewiring",
    title: "It all runs through the walls.",
    body: "Knob-and-tube, early aluminum branch wiring and brittle cloth-covered wire weren't made for today's loads. We rewire room by room or the whole house, keep drywall damage low, and handle the permit and inspection.",
    links: [{ href: "/services/home-rewiring", label: "Home rewiring" }],
    range: [0.02, 0.3] as const,
  },
  {
    kicker: "Repairs & troubleshooting",
    title: "Every dead run, found and fixed.",
    body: "Dead outlets, flickering lights and warm switches get traced back to the cause and fixed, most at a flat rate you know before we start.",
    links: [
      { href: "/services/electrical-troubleshooting", label: "Troubleshooting" },
      { href: "/services/electrical-repairs", label: "Repairs" },
    ],
    range: [0.36, 0.62] as const,
  },
  {
    kicker: "Panel upgrades",
    title: "And it all comes home to the panel.",
    body: "Older panels, and panels too small for today's appliances, EV chargers and HVAC, can overheat, trip constantly or become a fire risk. We replace them, upgrade to 200-amp service when you need it, and leave a clean, labeled panel.",
    links: [{ href: "/services/panel-upgrades", label: "Panel upgrades" }],
    range: [0.7, 1] as const,
  },
];

function Chapter({ c, p, still }: { c: (typeof CHAPTERS)[number]; p: MotionValue<number>; still: boolean }) {
  const [a, b] = c.range;
  const opacity = useTransform(p, b >= 1 ? [a, a + 0.06] : [a, a + 0.06, b - 0.06, b], b >= 1 ? [0, 1] : [0, 1, 1, 0]);
  const y = useTransform(p, [a, a + 0.08], [40, 0]);
  return (
    <motion.article
      style={still ? undefined : { opacity, y }}
      className={`${still ? "relative" : "absolute inset-x-0 bottom-0"} max-w-xl`}
    >
      <p className="font-display font-black text-lime text-2xl">{c.kicker}</p>
      <h3 className="mt-1 font-display font-black uppercase text-paper text-5xl sm:text-6xl lg:text-7xl leading-[0.86]">{c.title}</h3>
      <p className="mt-4 text-paper text-lg leading-relaxed">{c.body}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        {c.links.map((l) => (
          <Link key={l.href} href={l.href} className="btn btn-lime">
            {l.label} <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </motion.article>
  );
}

function Scrubber({ p, still }: { p: MotionValue<number>; still: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const imgs = useRef<HTMLImageElement[]>([]);
  const last = useRef(-1);

  const draw = (i: number) => {
    const c = canvas.current;
    const img = imgs.current[i];
    if (!c || !img || !img.complete || !img.naturalWidth) return false;
    const ctx = c.getContext("2d");
    if (!ctx) return false;
    const { width: W, height: H } = c;
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    last.current = i;
    return true;
  };

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const size = () => {
      const r = c.getBoundingClientRect();
      const d = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(r.width * d);
      c.height = Math.round(r.height * d);
      if (last.current >= 0) draw(last.current);
    };
    size();
    window.addEventListener("resize", size);

    const load = () => {
      if (imgs.current.length) return;
      const n = still ? 1 : FRAMES;
      for (let i = 0; i < n; i++) {
        const img = new Image();
        img.decoding = "async";
        img.src = src(still ? FRAMES - 1 : i);
        img.onload = () => {
          const want = still ? 0 : Math.round(p.get() * (FRAMES - 1));
          if (i === want || last.current < 0) draw(still ? 0 : want);
        };
        imgs.current[i] = img;
      }
    };
    const io = new IntersectionObserver(([e]) => e.isIntersecting && load(), { rootMargin: "100% 0px" });
    io.observe(c);
    return () => {
      window.removeEventListener("resize", size);
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);

  useMotionValueEvent(p, "change", (v) => {
    if (still) return;
    const i = Math.round(Math.min(Math.max(v / 0.92, 0), 1) * (FRAMES - 1));
    if (i !== last.current && !draw(i)) {
      for (let k = i - 1; k >= 0; k--) if (draw(k)) break;
    }
  });

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full bg-cover bg-center"
      style={{ backgroundImage: `url(/scenes/${still ? "walls-end" : "walls"}.jpg)` }}
    />
  );
}

export function WallsScene() {
  return (
    <Pinned height={420} label="Rewiring, repairs and panel upgrades" className="bg-ink">
      {(p, still) => (
        <>
          <Scrubber p={p} still={still} />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/45 to-transparent" />
          <div className={still ? "relative flex flex-col min-h-[100svh]" : "absolute inset-0 flex flex-col"}>
            <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-8 sm:pt-12">
              <h2 className="text-paper text-3xl sm:text-4xl">Inside the walls</h2>
            </div>
            <div className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pb-12 sm:pb-16">
              <div className={`relative h-full ${still ? "flex flex-col gap-10 justify-end" : ""}`}>
                {CHAPTERS.map((c) => <Chapter key={c.title} c={c} p={p} still={still} />)}
              </div>
            </div>
          </div>
        </>
      )}
    </Pinned>
  );
}
