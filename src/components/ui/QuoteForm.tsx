"use client";

import { useState } from "react";
import { trackConversion, getAdSource } from "@/lib/ads";
import { ArrowRight, ArrowLeft, CheckCircle2, Loader2, Phone } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const SERVICES = [
  "Panel Upgrade / Replacement",
  "Home Rewiring",
  "EV Charger Installation",
  "Generator Hookup",
  "Electrical Repairs",
  "Lighting Installation",
  "New Construction Wiring",
  "Commercial Electrical",
  "Emergency Service",
  "Troubleshooting",
  "Other",
];

const URGENCIES = [
  { value: "emergency", label: "Emergency — ASAP", desc: "Safety issue or no power" },
  { value: "soon", label: "Within a week", desc: "Needs attention soon" },
  { value: "flexible", label: "Within a month", desc: "Planning ahead" },
  { value: "quote", label: "Just getting a quote", desc: "No rush, comparing options" },
];

type FormData = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  service: string;
  urgency: string;
  description: string;
};

const EMPTY: FormData = {
  firstName: "", lastName: "", phone: "", email: "",
  address: "", city: "", service: "", urgency: "", description: "",
};

const STEPS = ["Contact Info", "Service Details", "Project Description", "Review"];

function canAdvance(step: number, form: FormData): boolean {
  if (step === 0) return !!(form.firstName && form.lastName && form.phone.replace(/\D/g, "").length >= 10 && /^\S+@\S+\.\S+$/.test(form.email));
  if (step === 1) return !!form.service;
  if (step === 2) return !!(form.urgency && form.description);
  return true;
}

export function QuoteForm() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  const update = (field: keyof FormData, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleNext = () => {
    if (!canAdvance(step, form)) { setShowErrors(true); return; }
    setShowErrors(false);
    setStep((s) => s + 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, adSource: getAdSource() }),
      });
      if (res.ok) { setSubmitted(true); trackConversion("lead"); } else { setError(true); }
    } catch { setError(true); } finally { setLoading(false); }
  };

  if (submitted) {
    return (
      <div className="text-center py-8">
        <CheckCircle2 className="w-20 h-20 text-lime-deep mx-auto mb-6" />
        <h2 className="text-3xl font-black text-ink mb-3">Request Received!</h2>
        <p className="text-ink/75 mb-6">
          Thanks, {form.firstName}! We&apos;ll reach out to{" "}
          <span className="text-ink">{form.phone}</span> as soon as we can.
        </p>
        <p className="text-ink/65 text-sm mb-8">For urgent issues, call us directly:</p>
        <a
          href="tel:(405) 615-8414"
          className="inline-flex items-center gap-3 bg-electric-500 hover:bg-electric-400 text-ink font-black px-8 py-4 rounded-full transition-all border-[3px] border-ink shadow-[4px_4px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none"
        >
          <Phone className="w-5 h-5" />
          (405) 615-8414
        </a>
      </div>
    );
  }

  const fieldClass = (val: string) =>
    `w-full bg-paper border-2 text-ink rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-ink transition-colors placeholder:text-ink/45 ${
      showErrors && !val ? "border-red-600" : "border-ink"
    }`;

  return (
    <div>
      {/* Progress bar */}
      <div className="flex gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex-1">
            <div className={`h-1.5 rounded-full transition-all duration-300 ${i <= step ? "bg-electric-500" : "bg-white/10"}`} />
            <div className={`text-xs mt-1.5 font-medium hidden sm:block ${i <= step ? "text-lime-deep" : "text-ink/60"}`}>{s}</div>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Step 0: Contact info */}
        {step === 0 && (
          <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="text-2xl font-black text-ink mb-2">Your Contact Info</h2>
            <p className="text-ink/65 text-xs mb-6">Address and city are optional; everything else is required</p>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink/75 mb-2">First Name</label>
                  <input type="text" value={form.firstName} onChange={(e) => update("firstName", e.target.value)}
                    className={fieldClass(form.firstName)} placeholder="John" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink/75 mb-2">Last Name</label>
                  <input type="text" value={form.lastName} onChange={(e) => update("lastName", e.target.value)}
                    className={fieldClass(form.lastName)} placeholder="Smith" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-ink/75 mb-2">Phone Number</label>
                <input type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)}
                  className={fieldClass(form.phone.replace(/\D/g, "").length >= 10 ? form.phone : "")} placeholder="(405) 555-0000" />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink/75 mb-2">Email</label>
                <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)}
                  className={fieldClass(/^\S+@\S+\.\S+$/.test(form.email) ? form.email : "")} placeholder="john@example.com" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink/75 mb-2">Address <span className="text-ink/60">(optional)</span></label>
                  <input type="text" value={form.address} onChange={(e) => update("address", e.target.value)}
                    className={fieldClass("optional")} placeholder="123 Main St" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink/75 mb-2">City <span className="text-ink/60">(optional)</span></label>
                  <input type="text" value={form.city} onChange={(e) => update("city", e.target.value)}
                    className={fieldClass("optional")} placeholder="Oklahoma City" />
                </div>
              </div>
              {showErrors && !canAdvance(0, form) && (
                <p className="text-red-700 text-xs">Please add your name, a 10-digit phone number and a valid email to continue.</p>
              )}
            </div>
          </motion.div>
        )}

        {/* Step 1: Service */}
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="text-2xl font-black text-ink mb-2">What Do You Need?</h2>
            <p className="text-ink/65 text-xs mb-6">Select a service to continue</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SERVICES.map((s) => (
                <button key={s} type="button" onClick={() => update("service", s)}
                  className={`text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                    form.service === s
                      ? "bg-electric-500/20 border-ink text-lime-deep"
                      : "bg-paper border-ink/15 text-ink/85 hover:border-ink"
                  }`}>
                  {s}
                </button>
              ))}
            </div>
            {showErrors && !form.service && (
              <p className="text-red-700 text-xs mt-4">Please select a service before continuing.</p>
            )}
          </motion.div>
        )}

        {/* Step 2: Urgency + description */}
        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="text-2xl font-black text-ink mb-2">How Urgent Is This?</h2>
            <p className="text-ink/65 text-xs mb-6">All fields required</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {URGENCIES.map((u) => (
                <button key={u.value} type="button" onClick={() => update("urgency", u.value)}
                  className={`text-left px-4 py-4 rounded-xl border transition-all ${
                    form.urgency === u.value
                      ? "bg-electric-500/20 border-ink"
                      : "bg-paper border-ink/15 hover:border-ink"
                  }`}>
                  <div className={`font-bold text-sm ${form.urgency === u.value ? "text-lime-deep" : "text-ink"}`}>{u.label}</div>
                  <div className="text-ink/65 text-xs mt-0.5">{u.desc}</div>
                </button>
              ))}
            </div>
            <div>
              <label className="block text-sm font-medium text-ink/75 mb-2">Describe Your Project</label>
              <textarea rows={5} value={form.description} onChange={(e) => update("description", e.target.value)}
                className={`w-full bg-paper border-2 text-ink rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-ink transition-colors placeholder:text-ink/45 resize-none ${
                  showErrors && !form.description ? "border-red-600" : "border-ink"
                }`}
                placeholder="Tell us what's going on — as much detail as you can share..." />
            </div>
            {showErrors && !canAdvance(2, form) && (
              <p className="text-red-700 text-xs mt-2">Please select urgency and describe your project.</p>
            )}
          </motion.div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="text-2xl font-black text-ink mb-6">Review Your Request</h2>
            <div className="bg-paper border border-ink/15 rounded-xl p-6 space-y-4 mb-6">
              {[
                ["Name", `${form.firstName} ${form.lastName}`],
                ["Phone", form.phone],
                ["Email", form.email],
                ["Address", [form.address, form.city].filter(Boolean).join(", ")],
                ["Service", form.service],
                ["Urgency", URGENCIES.find((u) => u.value === form.urgency)?.label || "—"],
                ["Description", form.description],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-4">
                  <span className="text-ink/65 text-sm w-24 flex-shrink-0">{label}</span>
                  <span className="text-ink text-sm">{value}</span>
                </div>
              ))}
            </div>
            <p className="text-ink/65 text-xs mb-6">
              By submitting, you agree to be contacted by Early Birds Electric at the number provided.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <div className="mt-6 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-700 text-sm">
          Something went wrong. Call us directly at{" "}
          <a href="tel:(405) 615-8414" className="font-bold underline">(405) 615-8414</a> and we&apos;ll take care of you.
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between mt-8 gap-4">
        {step > 0 ? (
          <button type="button" onClick={() => { setShowErrors(false); setStep((s) => s - 1); }}
            className="flex items-center gap-2 px-6 py-3 bg-ink/5 hover:bg-ink/10 border border-ink/40 text-ink font-bold rounded-xl transition-all text-sm">
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        ) : <div />}

        {step < 3 ? (
          <button type="button" onClick={handleNext}
            className="flex items-center gap-2 px-8 py-3 bg-electric-500 hover:bg-electric-400 text-ink font-black rounded-full transition-all text-sm border-[3px] border-ink shadow-[4px_4px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none">
            Continue
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button type="button" onClick={handleSubmit} disabled={loading}
            className="flex items-center gap-2 px-8 py-3 bg-electric-500 hover:bg-electric-400 disabled:opacity-60 text-ink font-black rounded-full transition-all text-sm border-[3px] border-ink shadow-[4px_4px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none">
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : <>Submit Request <CheckCircle2 className="w-4 h-4" /></>}
          </button>
        )}
      </div>
    </div>
  );
}
