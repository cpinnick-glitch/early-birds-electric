"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { CalendarCheck, Phone, Star } from "lucide-react";
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue } from "framer-motion";
import { COMPANY } from "@/lib/data/company";

// Each letter of the wordmark drops in from its own spot, like truck lettering going on,
// then pulls apart as the hero scrolls away.
const WORD = [
  { ch: "E", x: -40, y: -60, r: -14 },
  { ch: "A", x: 20, y: 70, r: 10 },
  { ch: "R", x: -10, y: -90, r: 8 },
  { ch: "L", x: 30, y: 50, r: -12 },
  { ch: "Y", x: -20, y: -40, r: 16 },
  { ch: " ", x: 0, y: 0, r: 0 },
  { ch: "B", x: 10, y: 80, r: -9 },
  { ch: "I", x: -30, y: -70, r: 14 },
  { ch: "R", x: 40, y: 60, r: -6 },
  { ch: "D", x: -15, y: -80, r: 11 },
  { ch: "S", x: 25, y: 45, r: -15 },
];

function Letter({ ch, i, progress, reduce }: { ch: string; i: number; progress: MotionValue<number>; reduce: boolean }) {
  const spec = WORD[i];
  const y = useTransform(progress, [0, 1], [0, spec.y * 2.2]);
  const x = useTransform(progress, [0, 1], [0, spec.x * 2]);
  const rotate = useTransform(progress, [0, 1], [0, spec.r * 1.6]);
  if (ch === " ") return <span className="inline-block w-[0.22em]" />;
  return (
    <motion.span
      style={reduce ? undefined : { x, y, rotate }}
      className="inline-block"
    >
      <span
        className="wordmark-letter inline-block"
        style={{ "--lx": `${spec.x}px`, "--ly": `${spec.y}px`, "--lr": `${spec.r}deg`, animationDelay: `${i * 45}ms` } as React.CSSProperties}
      >
        {ch}
      </span>
    </motion.span>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoRotate = useTransform(scrollYProgress, [0, 1], [-2, 2]);
  const photoY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  const tel = `tel:${COMPANY.phone.replace(/[^\d+]/g, "")}`;

  return (
    <section ref={ref} className="relative bg-lime border-b-[3px] border-ink overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-6 sm:pt-10 pb-14 lg:pb-20">
        {/* The company name, set like the lettering on the truck. Decorative; the logo and h1 carry the words. */}
        <p
          aria-hidden="true"
          className="font-display font-black uppercase leading-[0.8] tracking-[-0.01em] text-[20vw] sm:text-[18vw] lg:text-[13.4rem] xl:text-[15.2rem] whitespace-nowrap select-none text-center lg:text-left"
        >
          {WORD.map((l, i) => (
            <Letter key={i} ch={l.ch} i={i} progress={scrollYProgress} reduce={reduce} />
          ))}
        </p>

        <div className="mt-6 sm:mt-10 lg:mt-12 grid lg:grid-cols-12 gap-10 lg:gap-10 items-start">
          <div className="lg:col-span-7 relative z-10">
            <h1>
              <span className="block font-sans normal-case text-base sm:text-lg font-bold tracking-normal mb-3">
                Licensed electricians for the Oklahoma City metro
              </span>
              <span className="block text-[2.9rem] leading-[0.88] min-[400px]:text-[3.3rem] sm:text-6xl lg:text-[4.4rem]">
                We say 8&nbsp;AM. We mean 8&nbsp;AM.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-lg sm:text-xl leading-relaxed">
              Chris Pinnick and his crew have wired Oklahoma homes and businesses out of Choctaw since {COMPANY.founded}.
              Panel upgrades, rewires, generators, EV chargers and new builds, done right and on time.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Link href="/book" className="btn btn-ink btn-lg">
                <CalendarCheck className="w-5 h-5" aria-hidden="true" />
                Book online
              </Link>
              <a href={tel} className="btn btn-paper btn-lg">
                <Phone className="w-5 h-5" aria-hidden="true" />
                Call or text {COMPANY.phone}
              </a>
            </div>
            <p className="mt-4 text-base">
              Want a price first? <Link href="/quote" className="link-ink">Get a free virtual estimate</Link>
            </p>

            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem] font-semibold" aria-label="Ratings and credentials">
              <li className="flex items-center gap-1.5">
                <span className="flex" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="w-4 h-4 fill-ink text-ink" />
                  ))}
                </span>
                Every Google review is 5 stars
              </li>
              <li>A+ with the BBB</li>
              <li>Licensed &amp; insured</li>
            </ul>
          </div>

          <div className="lg:col-span-5 relative lg:pt-4">
            <motion.div
              style={reduce ? { rotate: -2 } : { rotate: photoRotate, y: photoY }}
              className="relative rounded-[14px] border-[3px] border-ink bg-ink shadow-[10px_10px_0_#000] overflow-hidden"
            >
              <Image
                src="/team/hero-crew-wide.jpg"
                alt="The Early Birds Electric crew sitting on the back of their lime green service truck"
                width={1920}
                height={1173}
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 92vw, 500px"
                className="block w-full h-auto"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
