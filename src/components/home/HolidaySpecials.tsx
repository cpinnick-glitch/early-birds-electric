import Link from "next/link";
import { Check, Phone } from "lucide-react";
import { COMPANY } from "@/lib/data/company";
import { isHolidaySeason } from "@/lib/holidaySeason";

const SPECIALS = [
  {
    title: "Outlets for your Christmas lights",
    blurb: "Stop running extension cords across the yard. We put weatherproof outlets right where your lights need power.",
    features: [
      "Weatherproof GFCI outdoor outlets",
      "Roofline and eave outlets",
      "Switched or timer-controlled outlets",
      "Fix breakers that trip when the lights come on",
    ],
  },
  {
    title: "Generator tune-up before the ice",
    blurb: "Make sure your generator starts when an Oklahoma ice storm knocks the power out. We inspect it, tune it and test it under load.",
    features: [
      "Standby and portable generators",
      "Transfer switch and connection check",
      "Battery and start-up test",
      "Load test so it's ready for winter",
    ],
  },
];

/** Seasonal block: shows until Jan 2, then drops off by itself. */
export function HolidaySpecials() {
  if (!isHolidaySeason()) return null;
  const tel = `tel:${COMPANY.phone.replace(/[^\d+]/g, "")}`;
  return (
    <section id="holiday-services" className="bg-paper border-b-[3px] border-ink py-14 sm:py-20" aria-labelledby="holiday-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <h2 id="holiday-heading" className="text-5xl sm:text-6xl lg:text-7xl max-w-3xl">Get the house ready for the holidays</h2>

        <div className="mt-10 grid md:grid-cols-2 gap-6 lg:gap-8">
          {SPECIALS.map((s) => (
            <div key={s.title} className="relative rounded-[14px] border-[3px] border-ink bg-paper shadow-[6px_6px_0_#000] overflow-hidden">
              <div className="h-3 candy-stripe border-b-[3px] border-ink" aria-hidden="true" />
              <div className="p-6 sm:p-8">
                <h3 className="font-display uppercase font-extrabold text-4xl sm:text-5xl leading-[0.92]">{s.title}</h3>
                <p className="mt-3 text-lg leading-relaxed">{s.blurb}</p>
                <ul className="mt-5 space-y-2.5">
                  {s.features.map((f) => (
                    <li key={f} className="flex items-start gap-3">
                      <Check className="mt-0.5 w-5 h-5 flex-shrink-0 text-lime-deep" strokeWidth={3} aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-col sm:flex-row gap-3">
                  <a href={tel} className="btn btn-ink"><Phone className="w-5 h-5" aria-hidden="true" /> {COMPANY.phone}</a>
                  <Link href="/quote" className="btn btn-paper">Get a quote</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
