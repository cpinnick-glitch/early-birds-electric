import type { Metadata } from "next";
import { pageOg } from "@/lib/pageMeta";
import Link from "next/link";
import { Phone, ArrowRight, CheckCircle2 } from "lucide-react";
import {
  Home, Building2, Cpu, Wrench, Zap, Car,
  Lightbulb, Search, Cable, AlertTriangle, HardHat,
} from "lucide-react";
import { SERVICES } from "@/lib/data/services";
import { COMPANY } from "@/lib/data/company";
import { serviceById } from "@/lib/data/seo";
import { GUIDES } from "@/lib/data/guides";

const DESCRIPTION =
  "Oklahoma City electricians for panel upgrades, rewiring, EV chargers, generators, repairs and emergencies. Residential and commercial. Call (405) 615-8414.";

export const metadata: Metadata = {
  title: "Electrical Services in Oklahoma City",
  description: DESCRIPTION,
  openGraph: pageOg("Electrical Services in Oklahoma City | Early Birds Electric", DESCRIPTION, "/services"),
  alternates: { canonical: "/services" },
};

const ICON_MAP: Record<string, React.ElementType> = {
  Home, Building2, Cpu, Wrench, Zap, Car, Lightbulb, Search, Cable, AlertTriangle, HardHat,
};

export default function ServicesPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-24 pb-20 bg-gradient-to-b from-concrete to-paper overflow-hidden electric-grid">
        <div className="absolute top-0 right-0 w-96 h-96 bg-electric-500/5 rounded-full blur-[80px]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl lg:text-6xl font-black text-ink mb-6">
            Everything Electrical,
            <br />
            <span className="gradient-text">Done Right</span>
          </h1>
          <p className="text-ink/75 text-xl max-w-2xl mx-auto mb-10">
            From emergency repairs to full home rewires, Early Birds Electric handles every
            electrical job with licensed expertise and a satisfaction guarantee.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={`tel:${COMPANY.phone}`}
              className="inline-flex items-center gap-3 bg-electric-500 hover:bg-electric-400 text-ink font-black text-lg px-8 py-4 rounded-full transition-all border-[3px] border-ink shadow-[4px_4px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              <Phone className="w-5 h-5" />
              {COMPANY.phone}
            </a>
            <Link
              href="/quote"
              className="inline-flex items-center gap-3 bg-ink/5 hover:bg-ink/10 border border-ink/40 text-ink font-bold text-lg px-8 py-4 rounded-xl transition-all"
            >
              Get Virtual Estimate
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Services grid */}
      <section className="py-20 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {SERVICES.map((service) => {
              const Icon = ICON_MAP[service.icon] || Zap;
              const isEmergency = service.id === "emergency";
              return (
                <div
                  key={service.id}
                  id={service.id}
                  className={`group rounded-2xl border p-8 transition-all duration-300 scroll-mt-24 ${
                    isEmergency
                      ? "bg-electric-500/10 border-ink hover:border-ink col-span-1 lg:col-span-2"
                      : "bg-concrete border-ink/15 hover:border-ink card-glow"
                  }`}
                >
                  <div className={`flex flex-col ${isEmergency ? "lg:flex-row lg:items-center lg:gap-12" : ""}`}>
                    <div className={isEmergency ? "flex-1" : ""}>
                      <div className="flex items-start gap-5 mb-6">
                        <div className="w-16 h-16 bg-electric-500/15 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Icon className={`${isEmergency ? "w-9 h-9" : "w-8 h-8"} text-lime-deep`} />
                        </div>
                        <div>
                          <h2 className={`font-black text-ink mb-1 ${isEmergency ? "text-2xl lg:text-3xl" : "text-xl"}`}>
                            <Link href={`/services/${serviceById(service.id)?.slug}`} className="hover:text-lime-deep transition-colors">
                              {service.title}
                            </Link>
                          </h2>
                          <p className="text-ink/75 text-sm leading-relaxed">{service.shortDesc}</p>
                        </div>
                      </div>
                      <p className="text-ink/85 leading-relaxed mb-4">{service.fullDesc}</p>
                      <Link href={`/services/${serviceById(service.id)?.slug}`} className="inline-flex items-center gap-1.5 text-lime-deep hover:text-lime-deep text-sm font-bold mb-6">
                        More about {service.title.toLowerCase()} <ArrowRight className="w-4 h-4" />
                      </Link>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-6">
                        {service.features.map((f) => (
                          <li key={f} className="flex items-center gap-2 text-sm text-ink/85">
                            <CheckCircle2 className="w-4 h-4 text-lime-deep flex-shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className={`flex flex-col gap-3 ${isEmergency ? "lg:min-w-[220px]" : ""}`}>
                      <a
                        href={`tel:${COMPANY.phone}`}
                        className={`w-full flex items-center justify-center gap-2 font-bold py-3 px-6 rounded-xl transition-all ${
                          isEmergency
                            ? "bg-electric-500 hover:bg-electric-400 text-black text-lg border-[3px] border-ink shadow-[4px_4px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none"
                            : "bg-electric-500 hover:bg-electric-400 text-black text-sm border-[3px] border-ink shadow-[4px_4px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none"
                        }`}
                      >
                        <Phone className="w-4 h-4 flex-shrink-0" />
                        {isEmergency ? "Text or Call Us" : "Call Now"}
                      </a>
                      <Link
                        href="/quote"
                        className="w-full flex items-center justify-center gap-2 text-sm font-bold py-3 px-6 rounded-xl bg-ink/5 hover:bg-ink/10 border border-ink/40 text-ink transition-all"
                      >
                        <span className="truncate">{service.cta}</span>
                        <ArrowRight className="w-4 h-4 flex-shrink-0" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Guides */}
      <section className="py-16 bg-paper">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <h2 className="text-3xl font-black text-ink">Common Questions, Answered</h2>
            <Link href="/guides" className="inline-flex items-center gap-1.5 font-bold text-lime-deep hover:underline">
              All help &amp; guides <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {GUIDES.slice(0, 9).map((g) => (
              <Link key={g.slug} href={`/guides/${g.slug}`} className="flex items-center justify-between gap-3 bg-concrete border border-ink/15 hover:border-ink rounded-xl px-5 py-4 text-ink font-semibold transition-colors">
                {g.title}
                <ArrowRight className="w-4 h-4 text-lime-deep flex-shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-20 bg-concrete text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-black text-ink mb-4">Not Sure What You Need?</h2>
          <p className="text-ink/75 mb-8">
            Give us a call and describe what&apos;s going on. We&apos;ll give you an honest assessment
            and a fair quote — no pressure, no upselling.
          </p>
          <a
            href={`tel:${COMPANY.phone}`}
            className="inline-flex items-center gap-3 bg-electric-500 hover:bg-electric-400 text-ink font-black text-xl px-10 py-5 rounded-full transition-all border-[3px] border-ink shadow-[4px_4px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none"
          >
            <Phone className="w-6 h-6" />
            {COMPANY.phone}
          </a>
        </div>
      </section>
    </>
  );
}
