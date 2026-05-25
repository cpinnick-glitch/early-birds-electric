import type { Metadata } from "next";
import { QuoteForm } from "@/components/ui/QuoteForm";
import { Shield, Clock, Star } from "lucide-react";

export const metadata: Metadata = {
  title: "Virtual Estimate | Early Birds Electric Oklahoma",
  description:
    "Request a virtual electrical estimate from Early Birds Electric. Serving OKC, Choctaw, Edmond, Norman and surrounding areas. No obligation quote — call (405) 615-8414.",
  alternates: { canonical: "/quote" },
};

export default function QuotePage() {
  return (
    <>
      <section className="relative min-h-screen flex items-center bg-gradient-to-b from-navy-950 to-navy-900 electric-grid">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left: info */}
            <div>
              <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-4">
                <div className="w-8 h-px bg-electric-500" />
                Virtual Estimate
              </div>
              <h1 className="text-5xl font-black text-white mb-6 leading-tight">
                Get Your Virtual
                <br />
                <span className="gradient-text">Electrical Estimate</span>
              </h1>
              <p className="text-slate-400 text-lg leading-relaxed mb-10">
                Fill out the quick form and we'll get back to you within one business hour
                with a fair, transparent quote. No pressure, no upsells.
              </p>
              <div className="space-y-4">
                {[
                  { icon: Shield, text: "No obligation — virtual quote, no commitment required" },
                  { icon: Clock, text: "We'll reach out as soon as we can (calls answered immediately)" },
                  { icon: Star, text: "Upfront pricing — no hidden fees or surprise charges" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-electric-500/15 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-electric-500" />
                    </div>
                    <span className="text-slate-300 text-sm">{text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: form */}
            <div className="bg-navy-800/60 border border-white/10 rounded-3xl p-8 lg:p-10">
              <QuoteForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
