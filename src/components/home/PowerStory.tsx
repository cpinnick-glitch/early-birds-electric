"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { motion, useMotionValue, useScroll, useTransform, useReducedMotion, type MotionValue } from "framer-motion";

/*
 * Follow the power: one drawing of an Oklahoma house stays pinned while the chapters scroll past.
 * Each chapter lights up the next part of the path the power takes, from the pole to the lights.
 * Every chapter is ordinary HTML text with a link to its service page, so search engines read all of it.
 */

type Chapter = { id: string; title: string; body: string; links: { href: string; label: string }[] };

const CHAPTERS: Chapter[] = [
  {
    id: "pole",
    title: "It starts at the pole.",
    body:
      "Power comes off the utility line, down the mast and through your meter. If your home still runs on 100-amp service or less, we upgrade it to 200 amps, pull the permit and coordinate with the utility when needed.",
    links: [{ href: "/services/panel-upgrades", label: "200-amp service upgrades" }],
  },
  {
    id: "panel",
    title: "The panel runs the house.",
    body:
      "Your electrical panel is the heart of your home's power. Older panels, and panels too small for today's appliances, EV chargers and HVAC, can overheat, trip constantly or become a fire risk. We replace them and leave a clean, labeled panel.",
    links: [{ href: "/services/panel-upgrades", label: "Panel upgrades" }],
  },
  {
    id: "walls",
    title: "Then it runs through the walls.",
    body:
      "Knob-and-tube, early aluminum branch wiring and brittle cloth-covered wire weren't made for today's loads. We rewire room by room or the whole house, keep drywall damage low, and handle the permit and inspection.",
    links: [
      { href: "/services/home-rewiring", label: "Home rewiring" },
      { href: "/services/electrical-troubleshooting", label: "Troubleshooting" },
    ],
  },
  {
    id: "outlets",
    title: "Out every outlet, light and charger.",
    body:
      "Dead outlets, flickering lights and warm switches get found and fixed, most at a flat rate you know before we start. We also install new lighting, ceiling fans and Level 2 EV chargers on a dedicated 240-volt circuit.",
    links: [
      { href: "/services/electrical-repairs", label: "Repairs" },
      { href: "/services/lighting-installation", label: "Lighting" },
      { href: "/services/ev-charger-installation", label: "EV chargers" },
    ],
  },
  {
    id: "storm",
    title: "And when the grid goes down.",
    body:
      "Oklahoma storms and ice can knock the power out for days, and the surge when it comes back can fry anything with a circuit board. We install standby generators, transfer switches and whole-home surge protection at the panel.",
    links: [
      { href: "/services/generator-installation", label: "Generators" },
      { href: "/services/surge-protection", label: "Surge protection" },
    ],
  },
  {
    id: "on",
    title: "Lights on. Done right.",
    body:
      "That's the whole path, and a licensed Early Birds electrician handles every piece of it. Pick a day online and we'll call or text to confirm your arrival window.",
    links: [],
  },
];

const N = CHAPTERS.length;
const LIME = "#8cd43b";
const BEAK = "#f7a823";

/** Progress through chapter k, 0 → 1, while the story scrolls. */
function useStage(p: MotionValue<number>, k: number) {
  return useTransform(p, [k / N, (k + 0.7) / N], [0, 1]);
}

function PowerScene({ p }: { p: MotionValue<number> }) {
  const s0 = useStage(p, 0);
  const s1 = useStage(p, 1);
  const s2 = useStage(p, 2);
  const s3 = useStage(p, 3);
  const s4 = useStage(p, 4);
  const s5 = useStage(p, 5);
  // Storm comes in for chapter 5 and clears for the finale.
  const storm = useTransform(p, [4 / N, 4.4 / N, 5 / N, 5.4 / N], [0, 1, 1, 0]);
  const sun = useTransform(p, [5 / N, 5.8 / N], [0, 1]);
  const sunY = useTransform(p, [5 / N, 5.8 / N], [60, 0]);

  return (
    <svg
      viewBox="0 0 800 640"
      role="img"
      aria-label="Drawing of a house showing the path power takes: from the utility pole through the meter and panel, through the walls to outlets, lights and an EV charger, with a backup generator outside"
      className="block w-full h-full"
    >
      {/* Sky and morning sun */}
      <rect x="0" y="0" width="800" height="640" fill="#47c2f2" />
      <motion.g style={{ opacity: sun, y: sunY }}>
        <circle cx="690" cy="110" r="52" fill={BEAK} stroke="#000" strokeWidth="4" />
      </motion.g>

      {/* Storm cloud */}
      <motion.g style={{ opacity: storm }}>
        <path d="M60 90 q10 -40 50 -34 q18 -34 62 -18 q40 -10 50 28 q34 6 26 40 H70 q-36 -4 -10 -16 z" fill="#fff" stroke="#000" strokeWidth="4" />
        <path d="M150 112 l-16 34 h16 l-12 30 l34 -44 h-17 l12 -20 z" fill={BEAK} stroke="#000" strokeWidth="3" strokeLinejoin="round" />
      </motion.g>

      {/* Ground */}
      <rect x="0" y="560" width="800" height="80" fill={LIME} />
      <line x1="0" y1="560" x2="800" y2="560" stroke="#000" strokeWidth="4" />

      {/* Utility pole */}
      <rect x="53" y="110" width="14" height="452" fill="#fff" stroke="#000" strokeWidth="4" />
      <rect x="22" y="124" width="76" height="12" fill="#fff" stroke="#000" strokeWidth="4" />
      <circle cx="90" cy="120" r="6" fill="#fff" stroke="#000" strokeWidth="3" />

      {/* House */}
      <path d="M160 292 L370 150 L580 292 Z" fill={LIME} stroke="#000" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="370" cy="236" r="18" fill="#fff" stroke="#000" strokeWidth="4" />
      <rect x="180" y="290" width="380" height="270" fill="#fff" stroke="#000" strokeWidth="5" />
      <line x1="370" y1="290" x2="370" y2="560" stroke="#000" strokeWidth="4" />

      {/* Windows (light up at the end) */}
      <rect x="250" y="330" width="80" height="70" fill="#dff3fc" stroke="#000" strokeWidth="4" />
      <rect x="420" y="380" width="90" height="70" fill="#dff3fc" stroke="#000" strokeWidth="4" />
      <motion.rect x="250" y="330" width="80" height="70" fill="#ffe08a" stroke="#000" strokeWidth="4" style={{ opacity: s5 }} />
      <motion.rect x="420" y="380" width="90" height="70" fill="#ffe08a" stroke="#000" strokeWidth="4" style={{ opacity: s5 }} />
      <motion.circle cx="370" cy="236" r="18" fill="#ffe08a" stroke="#000" strokeWidth="4" style={{ opacity: s5 }} />
      <line x1="290" y1="330" x2="290" y2="400" stroke="#000" strokeWidth="3" />
      <line x1="465" y1="380" x2="465" y2="450" stroke="#000" strokeWidth="3" />

      {/* Garage with car and EV charger */}
      <rect x="560" y="360" width="140" height="200" fill="#ecefe7" stroke="#000" strokeWidth="5" />
      <rect x="552" y="350" width="156" height="14" fill="#fff" stroke="#000" strokeWidth="4" />
      <rect x="584" y="500" width="92" height="40" rx="12" fill="#fff" stroke="#000" strokeWidth="4" />
      <path d="M598 500 l12 -22 h40 l12 22" fill="#fff" stroke="#000" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="604" cy="544" r="11" fill="#000" />
      <circle cx="656" cy="544" r="11" fill="#000" />
      <rect x="676" y="440" width="16" height="30" rx="3" fill="#fff" stroke="#000" strokeWidth="3" />

      {/* Generator */}
      <rect x="716" y="506" width="70" height="54" rx="6" fill="#fff" stroke="#000" strokeWidth="4" />
      <line x1="728" y1="522" x2="774" y2="522" stroke="#000" strokeWidth="3" />
      <line x1="728" y1="534" x2="774" y2="534" stroke="#000" strokeWidth="3" />
      <line x1="728" y1="546" x2="774" y2="546" stroke="#000" strokeWidth="3" />

      {/* Meter and mast */}
      <line x1="190" y1="292" x2="190" y2="214" stroke="#000" strokeWidth="5" />
      <circle cx="168" cy="402" r="15" fill="#fff" stroke="#000" strokeWidth="4" />

      {/* Panel and surge protector */}
      <rect x="196" y="370" width="36" height="70" fill="#fff" stroke="#000" strokeWidth="4" />
      {[384, 398, 412, 426].map((y) => (
        <line key={y} x1="204" y1={y} x2="224" y2={y} stroke="#000" strokeWidth="3" />
      ))}
      <rect x="234" y="446" width="14" height="16" fill="#fff" stroke="#000" strokeWidth="3" />

      {/* Outlet, ceiling light */}
      <rect x="292" y="516" width="16" height="22" rx="3" fill="#fff" stroke="#000" strokeWidth="3" />
      <line x1="465" y1="292" x2="465" y2="318" stroke="#000" strokeWidth="3" />
      <path d="M447 318 h36 l-6 14 h-24 z" fill="#fff" stroke="#000" strokeWidth="3" strokeLinejoin="round" />

      {/* Unpowered wiring (thin black), drawn under the live path */}
      <g fill="none" stroke="#000" strokeWidth="2" strokeDasharray="5 6" opacity="0.45">
        <path d="M90 120 Q140 190 190 216" />
        <path d="M214 370 V306 H465" />
        <path d="M214 440 V540 H300 V538" />
        <path d="M232 420 H362 V548 H684 V470" />
        <path d="M751 560 V594 H212 V440" />
      </g>

      {/* Live power path (lime), drawn as you scroll */}
      <g fill="none" stroke={LIME} strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M90 120 Q140 190 190 216 V292" strokeWidth="9" style={{ pathLength: s0 }} />
        <motion.path d="M190 292 V402 H183" strokeWidth="9" style={{ pathLength: s0 }} />
        <motion.path d="M183 402 H196" strokeWidth="9" style={{ pathLength: s1 }} />
        <motion.path d="M214 370 V306 H465 V318" strokeWidth="7" style={{ pathLength: s2 }} />
        <motion.path d="M214 440 V540 H300 V538" strokeWidth="7" style={{ pathLength: s2 }} />
        <motion.path d="M232 420 H362 V548 H684 V470" strokeWidth="7" style={{ pathLength: s3 }} />
        <motion.path d="M751 560 V594 H212 V440" strokeWidth="7" style={{ pathLength: s4 }} />
      </g>

      {/* Things that switch on */}
      <motion.rect x="196" y="370" width="36" height="70" fill="none" stroke={LIME} strokeWidth="6" style={{ opacity: s1 }} />
      <motion.circle cx="168" cy="402" r="15" fill={LIME} stroke="#000" strokeWidth="4" style={{ opacity: s0 }} />
      <motion.rect x="292" y="516" width="16" height="22" rx="3" fill={LIME} stroke="#000" strokeWidth="3" style={{ opacity: s3 }} />
      <motion.circle cx="465" cy="340" r="12" fill="#ffe08a" stroke="#000" strokeWidth="3" className="story-glow" style={{ opacity: s3 }} />
      <motion.rect x="676" y="440" width="16" height="30" rx="3" fill={LIME} stroke="#000" strokeWidth="3" style={{ opacity: s3 }} />
      <motion.rect x="234" y="446" width="14" height="16" fill={LIME} stroke="#000" strokeWidth="3" style={{ opacity: s4 }} />
      <motion.rect x="716" y="506" width="70" height="54" rx="6" fill={LIME} stroke="#000" strokeWidth="4" style={{ opacity: s4 }} />
      <motion.g style={{ opacity: s4 }}>
        <line x1="728" y1="522" x2="774" y2="522" stroke="#000" strokeWidth="3" />
        <line x1="728" y1="534" x2="774" y2="534" stroke="#000" strokeWidth="3" />
        <line x1="728" y1="546" x2="774" y2="546" stroke="#000" strokeWidth="3" />
      </motion.g>
    </svg>
  );
}

export function PowerStory() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.35", "end 0.85"] });
  const [active, setActive] = useState(0);

  // Which chapter is in the middle of the screen
  useEffect(() => {
    const els = CHAPTERS.map((c) => document.getElementById(`power-${c.id}`)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(els.indexOf(e.target as HTMLElement));
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} aria-labelledby="power-heading" className="relative bg-paper border-b-[3px] border-ink">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-16 sm:pt-24">
        <h2 id="power-heading" className="text-6xl sm:text-7xl lg:text-8xl max-w-4xl">
          Follow the power.
        </h2>
        <p className="mt-5 max-w-2xl text-lg sm:text-xl leading-relaxed">
          Every electrical job in your home sits somewhere on one path, from the pole to the lights. Here&apos;s that
          path, and what we do at each stop.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pb-16 sm:pb-24 lg:grid lg:grid-cols-12 lg:gap-12">
        {/* The drawing: pinned at the top on phones, pinned on the right on desktop */}
        <div className="sticky top-[4.5rem] z-10 -mx-5 sm:mx-0 lg:order-2 lg:col-span-7 lg:self-start lg:top-24 lg:h-[calc(100vh-8rem)] lg:flex lg:items-center pt-4 pb-3 bg-paper lg:bg-transparent">
          <div className="w-full aspect-[5/4] max-h-[36vh] lg:max-h-none border-y-[3px] sm:border-[3px] border-ink sm:rounded-[14px] overflow-hidden sm:shadow-[8px_8px_0_#000] bg-sky mx-auto">
            {reduce ? <StaticScene /> : <PowerScene p={scrollYProgress} />}
          </div>
          {/* Progress dots */}
          <ol className="mt-3 flex justify-center gap-2" aria-hidden="true">
            {CHAPTERS.map((c, i) => (
              <li key={c.id} className={`h-2.5 rounded-full border-2 border-ink transition-all ${i <= active ? "bg-lime w-8" : "bg-paper w-2.5"}`} />
            ))}
          </ol>
          {/* Phone caption: the chapter headline stays readable under the pinned scene */}
          <p className="lg:hidden mt-2 px-5 text-center font-display font-black uppercase text-2xl leading-none" aria-hidden="true">
            <span className="text-lime-deep">{String(active + 1).padStart(2, "0")}</span> {CHAPTERS[active].title}
          </p>
        </div>

        <ol className="relative lg:order-1 lg:col-span-5">
          {CHAPTERS.map((c, i) => (
            <li
              key={c.id}
              id={`power-${c.id}`}
              className="min-h-[62vh] lg:min-h-[88vh] flex flex-col justify-center py-10"
            >
              <span className="font-display font-black text-2xl text-lime-deep" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-1 font-display font-black uppercase text-5xl sm:text-6xl leading-[0.9]">{c.title}</h3>
              <p className="mt-5 text-lg leading-relaxed max-w-md">{c.body}</p>
              {c.links.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="link-ink inline-flex items-center gap-1.5">
                        {l.label}
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {c.id === "on" && (
                <div className="mt-7">
                  <Link href="/book" className="btn btn-lime btn-lg">
                    <CalendarCheck className="w-5 h-5" aria-hidden="true" />
                    Book online
                  </Link>
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Reduced motion: the finished drawing, everything powered. */
function StaticScene() {
  const done = useMotionValue(1);
  return <PowerScene p={done} />;
}
