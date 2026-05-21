"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How much does a panel upgrade cost in Oklahoma?",
    a: "A 200-amp panel upgrade in the Oklahoma City area typically runs $1,200–$2,500 depending on the home size, current panel condition, and whether a permit and inspection are required. We provide free, upfront estimates with no hidden fees.",
  },
  {
    q: "Are you licensed and insured in Oklahoma?",
    a: "Yes. Early Birds Electric, LLC holds an active Oklahoma electrical contractor license (CON-008428 / #092897) and carries full general liability insurance. Every electrician on our team is licensed and background-checked.",
  },
  {
    q: "Do you offer emergency electrical service?",
    a: "Absolutely. Electrical emergencies don't follow business hours. Call (405) 615-8414 any time — day, night, or weekends — and we'll get someone out to you as quickly as possible.",
  },
  {
    q: "How long does a home rewire take?",
    a: "A full home rewire typically takes 3–7 days depending on the size of the home, number of circuits, and accessibility. We work efficiently and minimize disruption to your home.",
  },
  {
    q: "Do you pull permits for your work?",
    a: "Yes — always. Permitted work protects you when selling your home, ensures code compliance, and keeps your homeowner's insurance valid. We handle all permits and schedule inspections for you.",
  },
  {
    q: "What areas do you serve?",
    a: "We're based in Choctaw, OK and serve the entire OKC metro including Oklahoma City, Edmond, Norman, Midwest City, Yukon, Moore, Jones, Del City, Harrah, Mustang, and surrounding communities.",
  },
  {
    q: "Do you offer virtual estimates?",
    a: "Yes — virtual estimates for all projects. Call us at (405) 615-8414 or fill out our online quote form and we'll get back to you with a fair, transparent price.",
  },
];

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
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 p-8 text-left hover:bg-white/3 transition-colors"
              >
                <span className="font-semibold text-white text-base">{faq.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-electric-500 flex-shrink-0 transition-transform duration-200 ${open === i ? "rotate-180" : ""}`}
                />
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-8 pb-8 text-slate-400 leading-relaxed border-t border-white/5 pt-5">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
