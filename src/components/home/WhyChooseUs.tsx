import Link from "next/link";
import Image from "next/image";
import { Check } from "lucide-react";

const REASONS = [
  { title: "On time", desc: "When we say 8 AM, we mean 8 AM, not a four-hour window." },
  { title: "Honest diagnosis", desc: "We tell you what's wrong and fix that. No upselling work you don't need." },
  { title: "Licensed and insured", desc: "Every job is run by a licensed Oklahoma electrician, with full liability coverage." },
  { title: "Permits pulled", desc: "We handle the permit and schedule the inspection, so the work holds up when you sell." },
  { title: "5.0 on Google", desc: "Rated 5 stars on Google and 100% recommended on Facebook." },
  { title: "A+ with the BBB", desc: "An A+ rating with the Better Business Bureau." },
];

export function WhyChooseUs() {
  return (
    <section className="bg-paper border-b-[3px] border-ink py-16 sm:py-24 overflow-hidden" aria-labelledby="why-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        <div className="lg:col-span-5 relative pb-16 sm:pb-24 max-w-md mx-auto lg:mx-0 w-full">
          <div className="relative rotate-[1.5deg] rounded-[14px] border-[3px] border-ink shadow-[8px_8px_0_#000] overflow-hidden aspect-[4/3]">
            <Image
              src="/team/truck-front.jpg"
              alt="An Early Birds Electric service truck with ladders on the rack"
              fill
              sizes="(max-width: 1024px) 90vw, 460px"
              className="object-cover"
            />
          </div>
          <figure className="absolute -bottom-2 left-4 sm:left-[-1rem] w-44 sm:w-52 -rotate-3 bg-paper rounded-[12px] border-[3px] border-ink shadow-[6px_6px_0_#000] p-2.5">
            <Image
              src="/owner-headshot.png"
              alt="Chris Pinnick, owner of Early Birds Electric"
              width={400}
              height={400}
              sizes="208px"
              className="w-full h-auto rounded-[6px] border-2 border-ink"
            />
            <figcaption className="pt-2 px-0.5 leading-tight">
              <span className="block font-display uppercase font-extrabold text-2xl">Chris Pinnick</span>
              <span className="block text-sm">Owner, electrician since 2002</span>
            </figcaption>
          </figure>
        </div>

        <div className="lg:col-span-7">
          <h2 id="why-heading" className="text-6xl sm:text-7xl lg:text-8xl">Your neighbors in Choctaw</h2>
          <p className="mt-5 text-lg sm:text-xl leading-relaxed max-w-2xl">
            Chris started doing electrical work in 2002 and opened Early Birds Electric in 2013. When you call,
            you get a local crew that shows up when it says it will and tells you straight what your house needs.
          </p>

          <dl className="mt-10 grid sm:grid-cols-2 gap-x-10 gap-y-7">
            {REASONS.map((r) => (
              <div key={r.title} className="flex gap-3.5">
                <span className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border-[3px] border-ink bg-lime" aria-hidden="true">
                  <Check className="w-4 h-4" strokeWidth={3.5} />
                </span>
                <div>
                  <dt className="font-bold text-lg leading-snug">{r.title}</dt>
                  <dd className="mt-1 leading-relaxed">{r.desc}</dd>
                </div>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/about" className="btn btn-ink">Our story</Link>
            <Link href="/reviews" className="btn btn-paper">Read reviews</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
