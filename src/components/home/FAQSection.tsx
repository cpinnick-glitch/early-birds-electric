"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQS } from "@/lib/data/faqs";



export function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="py-16 sm:py-24 bg-concrete border-b-[3px] border-ink" aria-labelledby="faq-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4">
          <h2 id="faq-heading" className="text-6xl sm:text-7xl">Questions we get a lot</h2>
          <p className="mt-5 text-lg">
            Something else? Call{" "}
            <a href="tel:4056158414" className="link-ink whitespace-nowrap">(405) 615-8414</a>
          </p>
        </div>

        <div className="lg:col-span-8 space-y-4">
          {FAQS.map((faq, i) => (
            <div
              key={i}
              className={`bg-paper border-[3px] border-ink rounded-[14px] overflow-hidden transition-shadow ${open === i ? "shadow-[6px_6px_0_#000]" : ""}`}
            >
              <button
                id={`faq-q-${i}`}
                aria-expanded={open === i}
                aria-controls={`faq-a-${i}`}
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left hover:bg-lime/30 transition-colors"
              >
                <span className="font-bold text-lg leading-snug">{faq.q}</span>
                <ChevronDown
                  className={`w-6 h-6 flex-shrink-0 transition-transform duration-200 ${open === i ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
              {/* Answers stay in the page (just collapsed) so Google and screen readers can read them. */}
              <div
                id={`faq-a-${i}`}
                role="region"
                aria-labelledby={`faq-q-${i}`}
                className={`grid transition-all duration-200 ${open === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
              >
                <div className="overflow-hidden" inert={open !== i}>
                  <div className="px-5 sm:px-6 pb-6 pt-4 text-lg leading-relaxed border-t-2 border-ink">
                    {faq.a}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
