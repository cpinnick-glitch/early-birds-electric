import Link from "next/link";
import { Plug, Zap, Check, Phone } from "lucide-react";
import { COMPANY } from "@/lib/data/company";
import { isHolidaySeason } from "@/lib/holidaySeason";

const SPECIALS = [
  {
    icon: Plug,
    title: "Holiday lighting plugs",
    blurb:
      "Stop running extension cords across the yard. We install safe, weatherproof outdoor outlets right where your Christmas lights need power.",
    features: [
      "Weatherproof GFCI outdoor outlets",
      "Roofline & eave outlets for lights",
      "Switched or timer-controlled outlets",
      "Fix breakers that trip when lights are on",
    ],
  },
  {
    icon: Zap,
    title: "Generator tune-ups & inspections",
    blurb:
      "Make sure your generator starts when an Oklahoma ice storm knocks the power out. We inspect it, tune it up, and test it under load.",
    features: [
      "Standby & portable generators",
      "Transfer switch & connection inspection",
      "Battery and start-up testing",
      "Load test so it's ready for winter",
    ],
  },
];

export function HolidaySpecials() {
  if (!isHolidaySeason()) return null;
  const tel = `tel:${COMPANY.phone.replace(/[^\d+]/g, "")}`;
  return (
    <section id="holiday-services" className="relative py-20 lg:py-24" aria-labelledby="holiday-title">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-[0.75fr_1.25fr] gap-10 lg:gap-14 items-start">
          <div className="lg:sticky lg:top-28">
            <h2 id="holiday-title" className="font-display text-4xl sm:text-5xl text-ink leading-[0.98]">
              Get your home <span className="text-[#C62828]">holiday</span> <span className="text-lime-700">ready</span>.
            </h2>
            <p className="mt-5 text-lg text-ink-2 max-w-md">
              Safe power for your Christmas lights and a generator you can count on all winter.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-10 md:gap-0 md:divide-x md:divide-ink/12">
            {SPECIALS.map((s) => (
              <div key={s.title} className="relative border-t border-ink/12 md:border-t-0 pt-8 md:pt-0 first:border-t-0 first:pt-0">
                <div className="md:px-8 md:first:pl-0 lg:px-10">
                  <s.icon className="w-8 h-8 text-[#C62828]" aria-hidden="true" />
                  <h3 className="mt-4 font-display text-2xl text-ink leading-tight">{s.title}</h3>
                  <p className="mt-3 text-ink-2 leading-relaxed">{s.blurb}</p>
                  <ul className="mt-5 space-y-2.5">
                    {s.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-ink">
                        <Check className="mt-0.5 w-5 h-5 flex-shrink-0 text-lime-700" aria-hidden="true" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link
                      href="/book"
                      className="inline-flex items-center justify-center rounded-xl bg-lime px-5 py-3 font-extrabold text-ink hover:bg-lime-hover transition-colors"
                    >
                      Book it
                    </Link>
                    <a
                      href={tel}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-ink/15 px-5 py-3 font-bold text-ink hover:border-ink/35 transition-colors"
                    >
                      <Phone className="w-4 h-4 text-lime-700" aria-hidden="true" />
                      <span className="tabular">{COMPANY.phone}</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
