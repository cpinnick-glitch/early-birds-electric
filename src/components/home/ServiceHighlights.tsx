"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

type Card = {
  title: string;
  body: string;
  href: string;
  linkLabel: string;
  bg: string;
};

const CARDS: Card[] = [
  {
    title: "Panel upgrades",
    body: "Old Federal Pacific panel, breakers that keep tripping, or no room left for new circuits? We put in a 200-amp panel, pull the permit and set up the inspection.",
    href: "/services/panel-upgrades",
    linkLabel: "Panel upgrades",
    bg: "bg-lime",
  },
  {
    title: "Whole-home surge protection",
    body: "One surge protector mounted at your panel covers the whole house: the AC, the fridge, the washer, the TVs. Cheap insurance in Oklahoma storm season.",
    href: "/services/surge-protection",
    linkLabel: "Surge protection",
    bg: "bg-paper",
  },
  {
    title: "Generators",
    body: "Standby generator installs and hookups, plus tune-ups so yours actually starts when an ice storm takes the power out.",
    href: "/services/generator-installation",
    linkLabel: "Generator installs",
    bg: "bg-sky",
  },
  {
    title: "Rewiring older homes",
    body: "Knob-and-tube or aluminum wiring swapped out for modern copper. A full rewire usually takes 3 to 7 days, and we keep the mess down.",
    href: "/services/home-rewiring",
    linkLabel: "Home rewiring",
    bg: "bg-paper",
  },
  {
    title: "EV chargers",
    body: "A Level 2 charger wired to its own circuit and permitted, so your car is full every morning.",
    href: "/services/ev-charger-installation",
    linkLabel: "EV charger installs",
    bg: "bg-lime",
  },
  {
    title: "New construction & commercial",
    body: "Rough-in through finish on new homes and additions, plus office buildouts, shops and warehouses. We work with your builder from start to finish.",
    href: "/services/new-construction-wiring",
    linkLabel: "New construction",
    bg: "bg-paper",
  },
];

function StackCard({ card, i, total, progress }: { card: Card; i: number; total: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  // A card shrinks a little as the next ones pile on top of it.
  const scale = useTransform(progress, [i / total, 1], [1, 1 - (total - i - 1) * 0.025]);

  return (
    <div
      className="sticky"
      style={{ top: `calc(6.5rem + ${i * 14}px)` }}
    >
      <motion.article
        style={reduce ? undefined : { scale }}
        className={`${card.bg} origin-top rounded-[14px] border-[3px] border-ink shadow-[6px_6px_0_#000] overflow-hidden`}
      >
        <div className="grid md:grid-cols-[1.15fr_1fr] gap-4 md:gap-10 p-6 sm:p-8 lg:p-12 md:min-h-[300px] lg:min-h-[340px]">
          <h3 className="font-display uppercase font-extrabold text-[2.6rem] sm:text-6xl lg:text-8xl leading-[0.88]">{card.title}</h3>
          <div className="flex flex-col">
          <p className="text-lg lg:text-xl leading-relaxed max-w-md">{card.body}</p>
          <Link
            href={card.href}
            className="mt-6 md:mt-auto md:pt-8 inline-flex items-center gap-2 self-start font-bold text-lg underline decoration-2 underline-offset-4 hover:decoration-[3px]"
          >
            {card.linkLabel}
            <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
          </Link>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export function ServiceHighlights() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section className="bg-concrete border-b-[3px] border-ink py-16 sm:py-24" aria-labelledby="services-heading">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        <div className="max-w-3xl mb-10 sm:mb-14">
          <h2 id="services-heading" className="text-6xl sm:text-7xl lg:text-8xl">What we do</h2>
          <p className="mt-4 text-lg sm:text-xl leading-relaxed">
            Homes, new builds and businesses, from a dead outlet to a whole-house rewire. These are the jobs we do most.
          </p>
        </div>

        <div ref={ref} className="flex flex-col gap-8 sm:gap-12">
          {CARDS.map((card, i) => (
            <StackCard key={card.title} card={card} i={i} total={CARDS.length} progress={scrollYProgress} />
          ))}
        </div>

        <div className="mt-14 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
          <Link href="/services" className="btn btn-ink btn-lg self-start">See all services</Link>
          <p className="text-base">
            Also: repairs, troubleshooting, lighting and{" "}
            <Link href="/services/emergency-electrician" className="link-ink">emergency calls</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}
