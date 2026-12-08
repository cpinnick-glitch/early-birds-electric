"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { FAQS } from "@/lib/data/faqs";
import { COMPANY } from "@/lib/data/company";
import { cn } from "@/lib/utils";

export function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");

  return (
    <section className="py-24 lg:py-28" aria-labelledby="faq-title">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid lg:grid-cols-[0.7fr_1.3fr] gap-10 lg:gap-16">
        <div>
          <h2 id="faq-title" className="font-display text-4xl sm:text-5xl text-ink leading-[0.98]">
            Common questions.
          </h2>
          <p className="mt-5 text-lg text-ink-2">
            Still wondering about something? Call or text{" "}
            <a href={`tel:${digits}`} className="tabular font-bold text-ink underline decoration-ink/30 hover:decoration-ink">
              {COMPANY.phone}
            </a>
            .
          </p>
        </div>

        <div className="border-t border-ink/12">
          {FAQS.map((faq, i) => {
            const isOpen = open === i;
            return (
              <div key={i} className="border-b border-ink/12">
                <h3>
                  <button
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="w-full flex items-center justify-between gap-6 py-6 text-left group"
                  >
                    <span className="text-lg sm:text-xl font-bold text-ink group-hover:text-lime-700 transition-colors">{faq.q}</span>
                    <span
                      className={cn(
                        "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full transition-[background-color,transform] duration-300",
                        isOpen ? "bg-lime rotate-45" : "bg-white group-hover:bg-lime-soft"
                      )}
                      aria-hidden="true"
                    >
                      <Plus className="w-5 h-5 text-ink" />
                    </span>
                  </button>
                </h3>
                {/* Answers stay in the page (just collapsed) so Google and screen readers can read them. */}
                <div
                  id={`faq-a-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  )}
                >
                  <div className="overflow-hidden" inert={!isOpen}>
                    <p className="pb-7 pr-12 text-ink-2 leading-relaxed max-w-[65ch]">{faq.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
