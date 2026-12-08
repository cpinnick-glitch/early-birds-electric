"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Phone, Star } from "lucide-react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { COMPANY } from "@/lib/data/company";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // As the hero scrolls away: the photo straightens and drifts, the logo sticker spins a bit.
  const photoRotate = useTransform(scrollYProgress, [0, 1], [-2.5, 1.5]);
  const photoY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const logoRotate = useTransform(scrollYProgress, [0, 1], [-10, 28]);
  const logoY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -40]);

  const tel = `tel:${COMPANY.phone.replace(/[^\d+]/g, "")}`;

  return (
    <section ref={ref} className="relative bg-lime border-b-[3px] border-ink overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-10 pb-14 sm:pt-14 lg:pt-20 lg:pb-24 grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        <motion.div style={reduce ? undefined : { y: textY }} className="lg:col-span-7 relative z-10">
          <h1>
            <span className="block font-sans normal-case text-base sm:text-lg font-bold tracking-normal mb-4 lg:mb-5">
              Licensed electricians for the Oklahoma City metro
            </span>
            <span className="block text-[3.45rem] leading-[0.86] min-[400px]:text-[3.8rem] sm:text-[6.2rem] lg:text-[6.3rem] xl:text-[7.3rem]">
              <span className="block whitespace-nowrap">We say 8&nbsp;AM.</span>
              <span className="block whitespace-nowrap">We mean 8&nbsp;AM.</span>
            </span>
          </h1>

          <p className="mt-6 lg:mt-8 max-w-xl text-lg sm:text-xl leading-relaxed">
            Chris Pinnick and his crew have wired Oklahoma homes out of Choctaw since 2013.
            Panel upgrades, rewires, generators, EV chargers and new builds, done right and on time.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4">
            <a href={tel} className="btn btn-ink btn-lg">
              <Phone className="w-5 h-5" aria-hidden="true" />
              Call {COMPANY.phone}
            </a>
            <Link href="/book" className="btn btn-paper btn-lg">
              Book online
            </Link>
          </div>
          <p className="mt-4 text-base">
            Want a price first?{" "}
            <Link href="/quote" className="link-ink">Get a virtual estimate</Link>
          </p>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem] font-semibold" aria-label="Ratings and credentials">
            <li className="flex items-center gap-1.5">
              <span className="flex" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-ink text-ink" />
                ))}
              </span>
              {COMPANY.rating} on Google
            </li>
            <li>A+ with the BBB</li>
            <li>Licensed &amp; insured</li>
          </ul>
        </motion.div>

        <div className="lg:col-span-5 relative">
          <motion.div
            style={reduce ? { rotate: -2.5 } : { rotate: photoRotate, y: photoY }}
            className="relative rounded-[14px] border-[3px] border-ink bg-ink shadow-[10px_10px_0_#000] overflow-hidden"
          >
            <Image
              src="/team/hero-crew-wide.jpg"
              alt="The Early Birds Electric crew sitting on the back of their lime green service truck"
              width={1920}
              height={1173}
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 92vw, 520px"
              className="block w-full h-auto"
            />
          </motion.div>

          <motion.div
            aria-hidden="true"
            style={reduce ? { rotate: -10 } : { rotate: logoRotate, y: logoY }}
            className="absolute -top-12 -right-3 sm:-top-16 sm:-right-4 lg:-top-24 lg:-right-10 w-28 sm:w-36 lg:w-44"
          >
            <Image
              src="/eb-logo-sticker.png"
              alt=""
              width={673}
              height={728}
              sizes="(max-width: 640px) 112px, 176px"
              className="w-full h-auto drop-shadow-[5px_5px_0_rgba(0,0,0,1)]"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
