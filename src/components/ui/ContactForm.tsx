"use client";

import { useState } from "react";
import { Send, CheckCircle2, Loader2 } from "lucide-react";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1500);
  };

  if (submitted) {
    return (
      <div className="bg-electric-500/10 border border-electric-500/30 rounded-2xl p-12 text-center">
        <CheckCircle2 className="w-16 h-16 text-electric-500 mx-auto mb-6" />
        <h3 className="text-2xl font-black text-white mb-3">Message Sent!</h3>
        <p className="text-slate-400">
          We'll get back to you within one business hour. For urgent issues, call{" "}
          <a href="tel:(405) 615-8414" className="text-electric-400 font-semibold">
            (405) 615-8414
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-2">First Name *</label>
          <input
            type="text"
            required
            className="w-full bg-navy-800/60 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-electric-500 transition-colors placeholder:text-slate-600"
            placeholder="John"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-2">Last Name *</label>
          <input
            type="text"
            required
            className="w-full bg-navy-800/60 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-electric-500 transition-colors placeholder:text-slate-600"
            placeholder="Smith"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-400 mb-2">Phone Number *</label>
        <input
          type="tel"
          required
          className="w-full bg-navy-800/60 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-electric-500 transition-colors placeholder:text-slate-600"
          placeholder="(405) 555-0000"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-400 mb-2">Email</label>
        <input
          type="email"
          className="w-full bg-navy-800/60 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-electric-500 transition-colors placeholder:text-slate-600"
          placeholder="john@example.com"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-400 mb-2">City *</label>
        <input
          type="text"
          required
          className="w-full bg-navy-800/60 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-electric-500 transition-colors placeholder:text-slate-600"
          placeholder="Oklahoma City"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-400 mb-2">Service Needed</label>
        <select className="w-full bg-navy-800/60 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-electric-500 transition-colors">
          <option value="">Select a service...</option>
          <option>Panel Upgrade</option>
          <option>Home Rewiring</option>
          <option>EV Charger Installation</option>
          <option>Generator Hookup</option>
          <option>Electrical Repair</option>
          <option>Emergency Service</option>
          <option>Residential Wiring</option>
          <option>Commercial Electrical</option>
          <option>Lighting Installation</option>
          <option>Other</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-400 mb-2">Message *</label>
        <textarea
          required
          rows={4}
          className="w-full bg-navy-800/60 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-electric-500 transition-colors placeholder:text-slate-600 resize-none"
          placeholder="Describe your electrical issue or project..."
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 bg-electric-500 hover:bg-electric-400 disabled:opacity-60 text-navy-900 font-black text-lg py-4 rounded-xl transition-all hover:shadow-lg hover:shadow-electric-500/30 active:scale-[0.99]"
      >
        {loading ? (
          <><Loader2 className="w-5 h-5 animate-spin" /> Sending...</>
        ) : (
          <><Send className="w-5 h-5" /> Send Message</>
        )}
      </button>
    </form>
  );
}
