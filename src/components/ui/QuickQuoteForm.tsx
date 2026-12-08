"use client";

import { useState } from "react";
import { trackConversion, getAdSource } from "@/lib/ads";
import { CheckCircle2, Loader2, Phone, Send } from "lucide-react";

// Short one-step quote form shown right on each service page.
// Posts to the same /api/quote endpoint as the full quote form.
export function QuickQuoteForm({ service }: { service: string }) {
  const [form, setForm] = useState({ firstName: "", lastName: "", phone: "", email: "", city: "", description: "", company: "" });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const update = (field: keyof typeof form, value: string) => setForm((f) => ({ ...f, [field]: value }));
  const phoneOk = form.phone.replace(/\D/g, "").length >= 10;
  const emailOk = !form.email || /^\S+@\S+\.\S+$/.test(form.email);
  const valid = !!(form.firstName.trim() && form.lastName.trim() && phoneOk && emailOk && form.description.trim());

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) { setShowErrors(true); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, service, urgency: "quote", adSource: getAdSource() }),
      });
      if (res.ok) { setSubmitted(true); trackConversion("lead"); }
      else { setError("Something went wrong sending your request."); }
    } catch {
      setError("Something went wrong sending your request.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-6">
        <CheckCircle2 className="w-14 h-14 text-lime-deep mx-auto mb-4" />
        <h3 className="text-2xl font-black text-ink mb-2">Request received!</h3>
        <p className="text-ink/75">
          Thanks, {form.firstName}. We&apos;ll text or call you at <span className="text-ink">{form.phone}</span> as soon as we can.
        </p>
      </div>
    );
  }

  const field = (bad: boolean) =>
    `w-full bg-paper border-2 text-ink rounded-xl px-4 py-3 text-base focus:outline-none focus:border-ink transition-colors placeholder:text-ink/45 ${
      showErrors && bad ? "border-red-600" : "border-ink"
    }`;

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {/* Spam trap: hidden from people, bots fill it in */}
      <input type="text" name="company" value={form.company} onChange={(e) => update("company", e.target.value)}
        tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="qq-first" className="block text-sm font-medium text-ink/75 mb-1.5">First name</label>
          <input id="qq-first" type="text" autoComplete="given-name" value={form.firstName}
            onChange={(e) => update("firstName", e.target.value)} className={field(!form.firstName.trim())} />
        </div>
        <div>
          <label htmlFor="qq-last" className="block text-sm font-medium text-ink/75 mb-1.5">Last name</label>
          <input id="qq-last" type="text" autoComplete="family-name" value={form.lastName}
            onChange={(e) => update("lastName", e.target.value)} className={field(!form.lastName.trim())} />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="qq-phone" className="block text-sm font-medium text-ink/75 mb-1.5">Phone</label>
          <input id="qq-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(405) 555-0000" value={form.phone}
            onChange={(e) => update("phone", e.target.value)} className={field(!phoneOk)} />
        </div>
        <div>
          <label htmlFor="qq-city" className="block text-sm font-medium text-ink/75 mb-1.5">City <span className="text-ink/60">(optional)</span></label>
          <input id="qq-city" type="text" autoComplete="address-level2" placeholder="Choctaw" value={form.city}
            onChange={(e) => update("city", e.target.value)} className={field(false)} />
        </div>
      </div>
      <div>
        <label htmlFor="qq-email" className="block text-sm font-medium text-ink/75 mb-1.5">Email <span className="text-ink/60">(optional)</span></label>
        <input id="qq-email" type="email" autoComplete="email" value={form.email}
          onChange={(e) => update("email", e.target.value)} className={field(!emailOk)} />
      </div>
      <div>
        <label htmlFor="qq-desc" className="block text-sm font-medium text-ink/75 mb-1.5">What do you need help with?</label>
        <textarea id="qq-desc" rows={3} value={form.description} onChange={(e) => update("description", e.target.value)}
          placeholder="A quick description is plenty."
          className={`${field(!form.description.trim())} resize-none`} />
      </div>
      {showErrors && !valid && (
        <p className="text-red-700 text-sm">Please add your name, a 10-digit phone number and a short description.</p>
      )}
      {error && (
        <p className="text-red-700 text-sm">
          {error} Text or call us at <a href="tel:(405) 615-8414" className="font-bold underline">(405) 615-8414</a>.
        </p>
      )}
      <button type="submit" disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 bg-electric-500 hover:bg-electric-400 disabled:opacity-60 text-black font-black text-lg h-14 rounded-full transition-all border-[3px] border-ink shadow-[4px_4px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none">
        {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Sending...</> : <><Send className="w-5 h-5" /> Get My Quote</>}
      </button>
      <p className="text-ink/65 text-xs text-center flex items-center justify-center gap-1.5">
        <Phone className="w-3.5 h-3.5" /> Prefer to talk? Text or call (405) 615-8414
      </p>
    </form>
  );
}
