"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue } from "framer-motion";
import { ArrowUpRight, Plug, Zap } from "lucide-react";

type Card = {
  title: string;
  body: string;
  href: string;
  linkLabel: string;
  bg: string;
  image?: { src: string; alt: string; w: number; h: number; position?: string };
  graphic?: "bolt" | "plug";
};

const CARDS: Card[] = [
  {
    title: "Panel upgrades",
    body: "Old Federal Pacific panel, breakers that keep tripping, or no room left for new circuits? We put in a 200-amp panel, pull the permit and set up the inspection.",
    href: "/services/panel-upgrades",
    linkLabel: "Panel upgrades",
    bg: "bg-lime",
    image: { src: "/jobs/panel-upgrade-labeled.jpg", alt: "A new breaker panel with every circuit labeled", w: 662, h: 888, position: "center 30%" },
  },
  {
    title: "Whole-home surge protection",
    body: "One surge protector mounted at your panel covers the whole house: the AC, the fridge, the washer, the TVs. Cheap insurance in Oklahoma storm season.",
    href: "/services/surge-protection",
    linkLabel: "Surge protection",
    bg: "bg-paper",
    graphic: "bolt",
  },
  {
    title: "Generators",
    body: "Standby generator installs and hookups, plus tune-ups so yours actually starts when an ice storm takes the power out.",
    href: "/services/generator-installation",
    linkLabel: "Generator installs",
    bg: "bg-sky",
    image: { src: "/jobs/generator-install.jpg", alt: "A standby generator and transfer switch installed beside a brick house", w: 800, h: 372 },
  },
  {
    title: "Rewiring older homes",
    body: "Knob-and-tube or aluminum wiring swapped out for modern copper. A full rewire usually takes 3 to 7 days, and we keep the mess down.",
    href: "/services/home-rewiring",
    linkLabel: "Home rewiring",
    bg: "bg-paper",
    image: { src: "/jobs/home-rewiring-box.jpg", alt: "New wiring run to an outlet box inside an open wall", w: 1200, h: 900 },
  },
  {
    title: "EV chargers",
    body: "A Level 2 charger wired to its own circuit and permitted, so your car is full every morning.",
    href: "/services/ev-charger-installation",
    linkLabel: "EV charger installs",
    bg: "bg-lime",
    graphic: "plug",
  },
  {
    title: "New construction & commercial",
    body: "Rough-in through finish on new homes and additions, plus office buildouts, shops and warehouses. We work with your builder from start to finish.",
    href: "/services/new-construction-wiring",
    linkLabel: "New construction",
    bg: "bg-paper",
    image: { src: "/jobs/new-construction-rough-in.jpg", alt: "Electrical rough-in on a framed new house", w: 1200, h: 900 },
  },
];

function Graphic({ kind }: { kind: "bolt" | "plug" }) {
  if (kind === "plug") {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-ink text-lime">
        <Plug className="w-24 h-24 sm:w-32 sm:h-32" strokeWidth={1.75} aria-hidden="true" />
        <span className="mt-4 font-display font-extrabold text-6xl sm:text-8xl leading-none">240V</span>
      </div>
    );
  }
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-sky">
      <Zap className="w-40 h-40 sm:w-56 sm:h-56 fill-beak text-ink" strokeWidth={1.25} aria-hidden="true" />
    </div>
  );
}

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
        className={`${card.bg} origin-top rounded-[14px] border-[3px] border-ink shadow-[6px_6px_0_#000] overflow-hidden grid md:grid-cols-2 md:min-h-[440px] lg:min-h-[500px]`}
      >
        <div className="relative h-48 sm:h-64 md:h-auto md:order-2 border-b-[3px] md:border-b-0 md:border-l-[3px] border-ink">
          {card.image ? (
            <Image
              src={card.image.src}
              alt={card.image.alt}
              fill
              sizes="(max-width: 768px) 92vw, 600px"
              className="object-cover"
              style={{ objectPosition: card.image.position ?? "center" }}
            />
          ) : (
            <Graphic kind={card.graphic!} />
          )}
        </div>
        <div className="flex flex-col p-6 sm:p-8 lg:p-12">
          <h3 className="font-display uppercase font-extrabold text-[2.6rem] sm:text-6xl lg:text-7xl leading-[0.9]">{card.title}</h3>
          <p className="mt-4 lg:mt-6 text-lg lg:text-xl leading-relaxed max-w-md">{card.body}</p>
          <Link
            href={card.href}
            className="mt-6 md:mt-auto md:pt-8 inline-flex items-center gap-2 self-start font-bold text-lg underline decoration-2 underline-offset-4 hover:decoration-[3px]"
          >
            {card.linkLabel}
            <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
          </Link>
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
