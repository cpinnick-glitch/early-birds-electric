import type { Metadata } from "next";
import Link from "next/link";
import { Phone, MapPin, ArrowRight } from "lucide-react";
import { SERVICE_AREAS } from "@/lib/data/serviceAreas";
import { COMPANY } from "@/lib/data/company";

export const metadata: Metadata = {
  title: "Electrician Service Areas in the OKC Metro",
  description:
    "Early Birds Electric serves Oklahoma City, Choctaw, Edmond, Norman, Midwest City, Yukon, Moore, Jones and surrounding OKC metro communities. Call (405) 615-8414.",
  alternates: { canonical: "/service-areas" },
};

export default function ServiceAreasPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-24 pb-20 sky-morning overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl lg:text-6xl font-display text-ink mb-6">
            Serving the Oklahoma City Metro
          </h1>
          <p className="text-ink-2 text-xl max-w-2xl mx-auto mb-10">
            Based in Choctaw, we dispatch licensed electricians across central Oklahoma.
            From Edmond to Norman, Moore to Yukon — we&apos;ve got you covered.
          </p>
          <a
            href={`tel:${COMPANY.phone}`}
            className="inline-flex items-center gap-3 bg-lime hover:bg-lime-hover text-ink font-extrabold text-lg px-8 py-4 rounded-2xl transition-all hover:shadow-lg hover:shadow-lift"
          >
            <Phone className="w-5 h-5" />
            {COMPANY.phone}
          </a>
        </div>
      </section>

      {/* Area grid */}
      <section className="py-20 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICE_AREAS.map((area) => (
              <div
                key={area.slug}
                className="bg-white border border-ink/10 rounded-2xl p-8 hover:border-lime-700/40 transition-all group"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-10 h-10 bg-lime-soft rounded-xl flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-lime-700" />
                  </div>
                  <div>
                    <h2 className="font-extrabold text-ink text-xl group-hover:text-lime-700 transition-colors">
                      <Link href={`/service-areas/${area.slug}`}>Electrician in {area.name}, OK</Link>
                    </h2>
                    <p className="text-ink-3 text-sm">{area.county}</p>
                  </div>
                </div>
                <p className="text-ink-2 text-sm leading-relaxed mb-4">{area.description}</p>
                <Link href={`/service-areas/${area.slug}`} className="inline-flex items-center gap-1.5 text-lime-700 hover:text-lime-700 text-sm font-bold mb-5">
                  Electricians in {area.name} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service area map */}
      <section className="py-10 bg-sky-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl overflow-hidden border border-ink/10 h-96 relative">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d206000!2d-97.5204!3d35.4730!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x87b217db0b22e515%3A0xa5b3ef91765a1e3e!2sChoctaw%2C%20OK%2073020!5e0!3m2!1sen!2sus!4v1700000000000"
              className="w-full h-full"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Early Birds Electric Service Area - Oklahoma City Metro"
            />
            <div className="absolute inset-0 pointer-events-none border-4 border-lime-700/25 rounded-2xl" />
          </div>
        </div>
      </section>

      {/* "Don't see your area" CTA */}
      <section className="py-20 bg-paper text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-extrabold text-ink mb-4">
            Don&apos;t See Your City Listed?
          </h2>
          <p className="text-ink-2 mb-8">
            We may still serve your area. Give us a call — we&apos;ll let you know immediately
            if we can get to you and give you an ETA.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={`tel:${COMPANY.phone}`}
              className="inline-flex items-center gap-3 bg-lime hover:bg-lime-hover text-ink font-extrabold px-8 py-4 rounded-2xl transition-all"
            >
              <Phone className="w-5 h-5" />
              Call {COMPANY.phone}
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-3 bg-white hover:bg-sky-50 border border-ink/20 text-ink font-bold px-8 py-4 rounded-2xl transition-all"
            >
              Send Us a Message
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
