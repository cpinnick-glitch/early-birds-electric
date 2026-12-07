import type { Metadata } from "next";
import Link from "next/link";
import { Phone, MapPin, ArrowRight, CheckCircle2 } from "lucide-react";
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
      <section className="relative pt-24 pb-20 bg-gradient-to-b from-navy-950 to-navy-900 overflow-hidden electric-grid">
        <div className="absolute top-0 left-1/2 w-96 h-96 -translate-x-1/2 bg-electric-500/5 rounded-full blur-[100px]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-4">
            <div className="w-8 h-px bg-electric-500" />
            Where We Serve
            <div className="w-8 h-px bg-electric-500" />
          </div>
          <h1 className="text-5xl lg:text-6xl font-black text-white mb-6">
            Serving the Oklahoma City Metro
          </h1>
          <p className="text-slate-400 text-xl max-w-2xl mx-auto mb-10">
            Based in Choctaw, we dispatch licensed electricians across central Oklahoma.
            From Edmond to Norman, Moore to Yukon — we&apos;ve got you covered.
          </p>
          <a
            href={`tel:${COMPANY.phone}`}
            className="inline-flex items-center gap-3 bg-electric-500 hover:bg-electric-400 text-navy-900 font-black text-lg px-8 py-4 rounded-2xl transition-all hover:shadow-lg hover:shadow-electric-500/15"
          >
            <Phone className="w-5 h-5" />
            {COMPANY.phone}
          </a>
        </div>
      </section>

      {/* Area grid */}
      <section className="py-20 bg-navy-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICE_AREAS.map((area) => (
              <div
                key={area.slug}
                className="bg-navy-800/60 border border-white/10 rounded-2xl p-8 hover:border-electric-500/40 transition-all group card-glow"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-10 h-10 bg-electric-500/15 rounded-xl flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-electric-500" />
                  </div>
                  <div>
                    <h2 className="font-black text-white text-xl group-hover:text-electric-400 transition-colors">
                      <Link href={`/service-areas/${area.slug}`}>Electrician in {area.name}, OK</Link>
                    </h2>
                    <p className="text-slate-500 text-sm">{area.county}</p>
                  </div>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed mb-4">{area.description}</p>
                <Link href={`/service-areas/${area.slug}`} className="inline-flex items-center gap-1.5 text-electric-500 hover:text-electric-400 text-sm font-bold mb-5">
                  Electricians in {area.name} <ArrowRight className="w-4 h-4" />
                </Link>
                <div className="space-y-1.5">
                  {[
                    "Panel Upgrades & Rewiring",
                    "Emergency Electrical",
                    "Residential & Commercial",
                  ].map((s) => (
                    <div key={s} className="flex items-center gap-2 text-xs text-slate-400">
                      <CheckCircle2 className="w-3.5 h-3.5 text-electric-500 flex-shrink-0" />
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Map embed placeholder */}
      <section className="py-10 bg-navy-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl overflow-hidden border border-white/10 h-96 relative">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d206000!2d-97.5204!3d35.4730!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x87b217db0b22e515%3A0xa5b3ef91765a1e3e!2sChoctaw%2C%20OK%2073020!5e0!3m2!1sen!2sus!4v1700000000000"
              className="w-full h-full grayscale contrast-125 opacity-80"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Early Birds Electric Service Area - Oklahoma City Metro"
            />
            <div className="absolute inset-0 pointer-events-none border-4 border-electric-500/20 rounded-2xl" />
          </div>
        </div>
      </section>

      {/* "Don't see your area" CTA */}
      <section className="py-20 bg-navy-900 text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-black text-white mb-4">
            Don&apos;t See Your City Listed?
          </h2>
          <p className="text-slate-400 mb-8">
            We may still serve your area. Give us a call — we&apos;ll let you know immediately
            if we can get to you and give you an ETA.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={`tel:${COMPANY.phone}`}
              className="inline-flex items-center gap-3 bg-electric-500 hover:bg-electric-400 text-navy-900 font-black px-8 py-4 rounded-2xl transition-all"
            >
              <Phone className="w-5 h-5" />
              Call {COMPANY.phone}
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-3 bg-white/5 hover:bg-white/10 border border-white/20 text-white font-bold px-8 py-4 rounded-2xl transition-all"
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
