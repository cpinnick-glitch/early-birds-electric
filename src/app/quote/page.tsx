import type { Metadata } from "next";
import { pageOg } from "@/lib/pageMeta";
import { QuoteForm } from "@/components/ui/QuoteForm";
import { Shield, Clock, Star } from "lucide-react";

const DESCRIPTION =
  "Get a virtual electrical estimate from Early Birds Electric. Send photos, get an upfront price. Serving the OKC metro. Call (405) 615-8414.";

export const metadata: Metadata = {
  title: "Virtual Electrical Estimate",
  description: DESCRIPTION,
  openGraph: pageOg("Virtual Electrical Estimate | Early Birds Electric", DESCRIPTION, "/quote"),
  alternates: { canonical: "/quote" },
};

export default function QuotePage() {
  return (
    <>
      <section className="relative min-h-screen bg-gradient-to-b from-concrete to-paper electric-grid">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left: info */}
            <div>
              <h1 className="text-5xl font-black text-ink mb-6 leading-tight">
                Get Your Virtual
                <br />
                <span className="gradient-text">Electrical Estimate</span>
              </h1>
              <p className="text-ink/75 text-lg leading-relaxed mb-10">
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
                    <div className="w-10 h-10 bg-electric-500/15 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-lime-deep" />
                    </div>
                    <span className="text-ink/85 text-sm">{text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: form */}
            <div className="bg-concrete border border-ink/15 rounded-[14px] p-8 lg:p-10">
              <QuoteForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
