import type { Metadata } from "next";
import { QuoteForm } from "@/components/ui/QuoteForm";
import { Shield, Clock, Star } from "lucide-react";

export const metadata: Metadata = {
  title: "Virtual Electrical Estimate",
  description:
    "Get a virtual electrical estimate from Early Birds Electric. Send photos, get an upfront price. Serving the OKC metro. Call (405) 615-8414.",
  alternates: { canonical: "/quote" },
};

export default function QuotePage() {
  return (
    <>
      <section className="relative min-h-screen sky-morning">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left: info */}
            <div>
              <h1 className="text-5xl font-display text-ink mb-6 leading-tight">
                Get Your Virtual
                <br />
                <span className="text-lime-700">Electrical Estimate</span>
              </h1>
              <p className="text-ink-2 text-lg leading-relaxed mb-10">
                Fill out the quick form and we&apos;ll get back to you as soon as we can
                with a fair, transparent quote. No pressure, no upsells.
              </p>
              <div className="space-y-4">
                {[
                  { icon: Shield, text: "No obligation — virtual quote, no commitment required" },
                  { icon: Clock, text: "We'll reach out as soon as we can (calls answered immediately)" },
                  { icon: Star, text: "Upfront pricing — no hidden fees or surprise charges" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-lime-soft rounded-xl flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-lime-700" />
                    </div>
                    <span className="text-ink-2 text-sm">{text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: form */}
            <div className="bg-white border border-ink/10 rounded-3xl p-8 lg:p-10">
              <QuoteForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
