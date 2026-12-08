"use client";

import Link from "next/link";
import Image from "next/image";
import { Phone, CalendarCheck, ArrowRight, Star } from "lucide-react";
import { COMPANY } from "@/lib/data/company";
import { useSkyState } from "@/lib/skyState";

const PROOF = [
  { big: `${COMPANY.rating}`, small: `Google · ${COMPANY.googleReviewCount} reviews`, star: true },
  { big: COMPANY.bbbRating, small: "BBB rating" },
  { big: COMPANY.founded, small: "Founded in Choctaw" },
  { big: `${COMPANY.projectsCompleted}+`, small: "Jobs completed" },
];

export function Hero() {
  const state = useSkyState();
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");
  const status = state?.status ?? "Mon–Fri 7 AM – 6 PM";
  const advice = state?.advice ?? "Book a time online, or call and talk to us.";

  return (
    <section
      className="hero-sky animate-sky-warm relative -mt-20 overflow-hidden"
      data-sky={state?.sky ?? "day"}
      aria-labelledby="hero-title"
    >
      {/* The sun carries today's status */}
      <div
        className="pointer-events-none absolute right-[-6rem] top-20 hidden md:block lg:right-[4%] xl:right-[7%]"
        aria-hidden="true"
      >
        <div className="sun-disc animate-sunrise h-[22rem] w-[22rem] rounded-full lg:h-[25rem] lg:w-[25rem]" />
      </div>
      <div className="absolute right-[-6rem] top-20 hidden md:flex lg:right-[4%] xl:right-[7%] h-[22rem] w-[22rem] lg:h-[25rem] lg:w-[25rem] items-center justify-center">
        <div className="max-w-[15rem] text-center" role="status" aria-live="polite">
          <p className="mt-1 font-display text-[1.7rem] leading-[1.02] text-ink">{status}</p>
          <p className="mt-2 text-[0.95rem] leading-snug text-ink-2">{advice}</p>
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-28 sm:pt-32 lg:pt-28">
        <div className="max-w-[40rem] md:max-w-[34rem] lg:max-w-[40rem]">
          <h1 id="hero-title" className="font-display text-ink text-[3.3rem] leading-[0.92] sm:text-7xl lg:text-[5.1rem]">
            Up early.
            <br />
            Done right.
            <br />
            Priced fair.
          </h1>
          <p className="mt-5 text-lg sm:text-xl leading-relaxed text-ink-2 max-w-[34rem]">
            Licensed electricians for Oklahoma City homes and businesses since {COMPANY.founded}. Owner Chris Pinnick and
            the same local crew, from a single outlet to a whole-house rewire.
          </p>

          {/* Status on phones (the sun shows it on larger screens) */}
          <div className="md:hidden mt-6 flex items-center gap-3 rounded-2xl bg-white/70 px-4 py-3 shadow-[0_1px_2px_rgba(15,34,64,0.06)]" role="status" aria-live="polite">
            <span className="sun-disc h-9 w-9 flex-shrink-0 rounded-full" aria-hidden="true" />
            <span className="leading-tight">
              <span className="block font-extrabold text-ink">{status}</span>
              <span className="block text-sm text-ink-2">{advice}</span>
            </span>
          </div>

          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <Link
              href="/book"
              className="group inline-flex items-center justify-center gap-3 rounded-2xl bg-lime px-8 py-5 text-xl font-extrabold text-ink shadow-[0_16px_32px_-14px_rgba(59,112,18,0.85)] hover:bg-lime-hover active:translate-y-px transition-colors"
            >
              <CalendarCheck className="w-6 h-6" aria-hidden="true" />
              Book Online
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <a
              href={`tel:${digits}`}
              className="inline-flex items-center justify-center gap-3 rounded-2xl bg-white/85 border border-ink/10 px-7 py-5 text-lg font-bold text-ink shadow-[0_1px_2px_rgba(15,34,64,0.06)] hover:bg-white transition-colors"
            >
              <Phone className="w-5 h-5 text-lime-700" aria-hidden="true" />
              <span>
                Call or text <span className="tabular font-extrabold">{COMPANY.phone}</span>
              </span>
            </a>
          </div>
          <Link
            href="/quote"
            className="mt-4 inline-flex items-center gap-1.5 font-semibold text-ink-2 underline decoration-ink/25 hover:text-ink hover:decoration-ink"
          >
            Rather start with a price? Get a free virtual estimate
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* The crew, standing on the horizon */}
      <div className="relative mt-12 lg:mt-10">
        <div className="relative z-10">
          <div className="relative overflow-hidden">
            <Image
              src="/team/hero-crew-wide.jpg"
              alt="Chris Pinnick and the Early Birds Electric crew in front of their lime green work truck"
              width={1920}
              height={1173}
              sizes="100vw"
              priority
              fetchPriority="high"
              className="block h-[19rem] w-full object-cover object-[50%_30%] sm:h-[28rem] lg:h-[36rem] xl:h-[40rem]"
            />
          </div>
        </div>
        <div className="red-dirt relative -mt-px">
          <div className="horizon-rule absolute inset-x-0 top-0 opacity-40" aria-hidden="true" />
          <ul className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-y-5 gap-x-6 py-7">
            {PROOF.map((p) => (
              <li key={p.small} className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-3">
                <span className="tabular font-display text-3xl sm:text-4xl text-white leading-none flex items-center gap-1.5">
                  {p.big}
                  {p.star && <Star className="w-6 h-6 fill-sun text-sun" aria-label="stars" />}
                </span>
                <span className="text-sm sm:text-[0.95rem] font-semibold text-clay-soft">{p.small}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
