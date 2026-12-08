import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { COMPANY } from "@/lib/data/company";

const PROMISES = [
  {
    line: "Up early.",
    points: [
      { t: "Quick to get out", d: "Customers tell us we get them on the schedule within a day or two, and we confirm your arrival window by call or text." },
      { t: "Local and reachable", d: "When you call Early Birds, you're talking to your neighbors in Choctaw." },
    ],
  },
  {
    line: "Done right.",
    points: [
      { t: "Licensed and fully insured", d: `Every job is run by a licensed Oklahoma electrician (${COMPANY.license}), and we carry full liability insurance.` },
      { t: "5-star reputation", d: `Rated ${COMPANY.rating} stars on Google, ${COMPANY.facebookRecommend} recommended on Facebook, and ${COMPANY.bbbRating} with the BBB.` },
    ],
  },
  {
    line: "Priced fair.",
    points: [
      { t: "Honest diagnosis", d: "We tell you what's wrong and fix that. We don't upsell work you don't need." },
      { t: "Upfront prices", d: "You get an upfront price before any work starts. Many home repairs are flat-rate, so you know the cost before we begin." },
    ],
  },
];

export function WhyChooseUs() {
  return (
    <section className="py-24 lg:py-32" aria-labelledby="why-title">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid lg:grid-cols-[0.9fr_1.1fr] gap-12 lg:gap-20 items-start">
        {/* Owner */}
        <div className="lg:sticky lg:top-28">
          <div className="relative overflow-hidden rounded-[2rem] shadow-[var(--shadow-lift)]">
            <Image
              src="/team/truck-front.jpg"
              alt="An Early Birds Electric service truck"
              width={1600}
              height={1200}
              sizes="(max-width: 1024px) 100vw, 520px"
              className="aspect-[4/3.6] w-full object-cover"
            />
            <div className="absolute inset-x-4 bottom-4 flex items-center gap-4 rounded-2xl bg-white/92 backdrop-blur-md p-4 shadow-[var(--shadow-day)]">
              <Image
                src="/owner-headshot.png"
                alt="Chris Pinnick, licensed electrician and owner of Early Birds Electric"
                width={64}
                height={64}
                className="h-16 w-16 flex-shrink-0 rounded-xl object-cover"
              />
              <div>
                <p className="font-display text-lg text-ink leading-tight">Chris Pinnick</p>
                <p className="text-sm text-ink-2">Founder &amp; owner · in electrical work since 2002</p>
              </div>
            </div>
          </div>
          <h2 id="why-title" className="mt-10 font-display text-4xl sm:text-5xl text-ink leading-[0.98]">
            The electricians Oklahoma calls back.
          </h2>
          <p className="mt-4 text-lg text-ink-2 max-w-md">
            Chris Pinnick has been doing electrical work since 2002 and founded Early Birds Electric in {COMPANY.founded}. He&apos;s still
            on the jobs, with the same crew.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 font-bold text-white hover:bg-ink-2 transition-colors"
            >
              Our story <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/reviews"
              className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-6 py-3.5 font-bold text-ink hover:border-ink/35 transition-colors"
            >
              Read reviews
            </Link>
          </div>
        </div>

        {/* Three promises */}
        <div>
          {PROMISES.map((p) => (
            <div key={p.line} className="border-t border-ink/12 py-10 first:pt-0 first:border-t-0 lg:first:pt-2">
              <p className="font-display text-5xl sm:text-6xl lg:text-7xl text-ink leading-none">{p.line}</p>
              <dl className="mt-7 grid sm:grid-cols-2 gap-x-10 gap-y-6">
                {p.points.map((pt) => (
                  <div key={pt.t}>
                    <dt className="font-bold text-lg text-ink">{pt.t}</dt>
                    <dd className="mt-1.5 text-ink-2 leading-relaxed">{pt.d}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
