import Link from "next/link";
import { CalendarCheck, Phone, MessageSquare } from "lucide-react";
import { COMPANY } from "@/lib/data/company";

const STEPS = [
  { n: 1, title: "Tell us the job", body: "Pick what you need: a repair, a panel, a generator, a new circuit. Not sure? Describe it in your own words." },
  { n: 2, title: "Pick a day and time", body: "Choose a weekday and a morning or afternoon window, starting as soon as tomorrow." },
  { n: 3, title: "We confirm and show up", body: "We call or text to confirm your arrival window, and a licensed electrician shows up when we said." },
];

/** Booking shown as three ordered steps along a rising sun's path. */
export function BookingSteps() {
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");
  return (
    <section className="relative overflow-hidden py-24 lg:py-28" aria-labelledby="steps-title">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <h2 id="steps-title" className="font-display text-4xl sm:text-5xl lg:text-6xl text-ink leading-[0.98] max-w-2xl">
            Booking takes about a minute.
          </h2>
          <p className="text-lg text-ink-2 max-w-md">
            Book online any hour, day or night. Rather talk to a person? Call or text and you&apos;ll reach our team, not a call center.
          </p>
        </div>

        {/* The sun climbs from step to step */}
        <ol className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
          <div className="horizon-rule absolute left-0 right-0 top-[5.5rem] hidden md:block" aria-hidden="true" />
          {STEPS.map((s, i) => (
            <li key={s.n} className="relative">
              <div className="relative h-24 hidden md:block" aria-hidden="true">
                <span
                  className="sun-disc absolute left-0 rounded-full"
                  style={{
                    width: `${3.2 + i * 0.6}rem`,
                    height: `${3.2 + i * 0.6}rem`,
                    bottom: `${0.6 + i * 1.6}rem`,
                    ["--sun-core" as string]: i === 0 ? "#FFD27A" : "#FFE08A",
                    ["--sun-edge" as string]: i === 0 ? "#FF9E4A" : "#FFB938",
                  }}
                />
              </div>
              <p className="tabular font-display text-lime-700 text-lg md:mt-6">Step {s.n}</p>
              <h3 className="mt-1 font-display text-2xl text-ink">{s.title}</h3>
              <p className="mt-2 text-ink-2 leading-relaxed max-w-sm">{s.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-14 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
          <Link
            href="/book"
            className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-lime px-8 py-4 text-lg font-extrabold text-ink shadow-[0_14px_28px_-14px_rgba(59,112,18,0.85)] hover:bg-lime-hover transition-colors"
          >
            <CalendarCheck className="w-5 h-5" aria-hidden="true" />
            Start booking
          </Link>
          <div className="flex items-center gap-4 text-ink">
            <a href={`tel:${digits}`} className="inline-flex items-center gap-2 font-bold hover:underline">
              <Phone className="w-5 h-5 text-lime-700" aria-hidden="true" />
              Call <span className="tabular">{COMPANY.phone}</span>
            </a>
            <span className="h-5 w-px bg-ink/20" aria-hidden="true" />
            <a href={`sms:${digits}`} className="inline-flex items-center gap-2 font-bold hover:underline">
              <MessageSquare className="w-5 h-5 text-lime-700" aria-hidden="true" />
              Text us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
