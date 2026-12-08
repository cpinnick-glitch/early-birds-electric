"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { FAQS } from "@/lib/data/faqs";



export function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="py-40 bg-navy-950">
      <div className="max-w-3xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-5">
            <div className="w-8 h-px bg-electric-500" />
            FAQ
            <div className="w-8 h-px bg-electric-500" />
          </div>
          <h2 className="text-5xl font-black text-white mb-5">Common Questions</h2>
          <p className="text-slate-400 text-lg">
            Still have questions? Call us at{" "}
            <a href="tel:(405) 615-8414" className="text-electric-400 font-semibold hover:underline">
              (405) 615-8414
            </a>
          </p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="bg-navy-800/60 border border-white/8 rounded-2xl overflow-hidden"
            >
              <button
                id={`faq-q-${i}`}
                aria-expanded={open === i}
                aria-controls={`faq-a-${i}`}
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 p-8 text-left hover:bg-white/3 transition-colors"
              >
                <span className="font-semibold text-white text-base">{faq.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-electric-500 flex-shrink-0 transition-transform duration-200 ${open === i ? "rotate-180" : ""}`}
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
                  <div className="px-8 pb-8 text-slate-400 leading-relaxed border-t border-white/5 pt-5">
                    {faq.a}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
