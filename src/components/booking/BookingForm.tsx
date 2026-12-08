"use client";

import { useEffect, useState } from "react";
import { trackConversion, getAdSource } from "@/lib/ads";
import { CheckCircle2, Loader2, Phone } from "lucide-react";

const SERVICES = [
  "Electrical Repair / Troubleshooting",
  "Breaker Tripping / Outlet Not Working",
  "Winter Safety Check",
  "Panel Upgrade / Replacement",
  "Lighting / Ceiling Fan Installation",
  "Outdoor / Holiday Lighting Outlets",
  "Generator Hookup / Tune-Up",
  "EV Charger Installation",
  "Home Rewiring",
  "Other",
];

const HEARD = [
  "Google search", "Google Maps", "Facebook", "Friend / neighbor", "Past customer",
  "Saw your truck", "Nextdoor", "Our builder / realtor", "Other",
];

const WINDOWS = [
  { value: "morning", label: "Morning", desc: "8am - 12pm" },
  { value: "afternoon", label: "Afternoon", desc: "12pm - 4pm" },
  { value: "first", label: "First available", desc: "Any time" },
];

type Form = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  zip: string;
  service: string;
  date: string;
  window: string;
  details: string;
  returning: boolean;
  textOk: boolean;
  powerOut: string;
  propertyType: string;
  ownRent: string;
  homeAge: string;
  panelSize: string;
  evCharger: string;
  evParking: string;
  generator: string;
  access: string;
  contactPref: string;
  heardFrom: string;
  company: string; // hidden spam trap
};

const EMPTY: Form = {
  firstName: "", lastName: "", phone: "", email: "", street: "", city: "", zip: "",
  service: "", date: "", window: "first", details: "", returning: false, textOk: true,
  powerOut: "", propertyType: "", ownRent: "", homeAge: "", panelSize: "", evCharger: "", evParking: "",
  generator: "", access: "", contactPref: "Call", heardFrom: "", company: "",
};

function Choice({
  label, options, value, onChange,
}: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="block text-sm font-semibold text-slate-300 mb-1.5">{label}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o} type="button" onClick={() => onChange(value === o ? "" : o)}
            className={`rounded-full border px-3.5 py-2 text-sm transition ${
              value === o
                ? "border-electric-500 bg-electric-500/15 text-white font-semibold"
                : "border-white/10 bg-white/5 text-slate-300 hover:border-electric-500/60"
            }`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

// Next weekdays starting tomorrow (Chicago time). Weekends are emergency-only (text or call).
function upcomingDays() {
  const days: { value: string; label: string }[] = [];
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Chicago" }));
  for (let i = 1; days.length < 10 && i < 21; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    days.push({ value, label });
  }
  return days;
}

const input =
  "w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-electric-500 focus:ring-1 focus:ring-electric-500";
const labelCls = "block text-sm font-semibold text-slate-300 mb-1.5";

export function BookingForm({ campaign = "" }: { campaign?: string }) {
  const [form, setForm] = useState<Form>(EMPTY);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  // Built after mount so the dates come from the visitor's clock, not the build date.
  const [days, setDays] = useState<{ value: string; label: string }[]>([]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setDays(upcomingDays()), []);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  const ready =
    form.firstName && form.lastName && form.phone.replace(/\D/g, "").length >= 10 && (!form.email || /^\S+@\S+\.\S+$/.test(form.email)) &&
    form.street && form.city && /^\d{5}$/.test(form.zip) && form.service;

  const missing = [
    !form.service && "a service",
    !form.firstName && "first name",
    !form.lastName && "last name",
    form.phone.replace(/\D/g, "").length < 10 && "a 10-digit phone number",
    form.email && !/^\S+@\S+\.\S+$/.test(form.email) && "a valid email (or leave it blank)",
    !form.street && "street address",
    !form.city && "city",
    !/^\d{5}$/.test(form.zip) && "5-digit ZIP",
  ].filter(Boolean) as string[];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) {
      setError(`Almost there! Please add ${missing.join(", ")}.`);
      setStatus("error");
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, campaign, adSource: getAdSource() }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!json.ok) throw new Error(json.error ?? "Something went wrong.");
      setStatus("done");
      trackConversion("lead");
    } catch (err) {
      setError((err as Error).message);
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-3xl border border-white/10 bg-navy-900/80 p-10 text-center">
        <CheckCircle2 className="w-16 h-16 text-electric-500 mx-auto mb-6" />
        <h2 className="text-3xl font-black text-white mb-3">Request received!</h2>
        <p className="text-slate-400 text-lg mb-6">
          Thanks, {form.firstName}. We&apos;ll call or text {form.phone} to confirm your appointment as soon as we can.
        </p>
        <a href="tel:4056158414" className="inline-flex items-center gap-2 text-electric-500 font-bold">
          <Phone className="w-4 h-4" /> Need us sooner? (405) 615-8414
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-white/10 bg-navy-900/80 p-6 sm:p-8 space-y-8">
      {/* Spam trap, hidden from people */}
      <input
        type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden"
        value={form.company} onChange={(e) => set("company", e.target.value)}
      />

      <p className="text-sm text-slate-400">
        Takes about a minute. Rather talk to someone?{" "}
        <a href="tel:4056158414" className="text-electric-500 font-bold">Call or text (405) 615-8414</a>.
      </p>

      <fieldset className="space-y-4">
        <legend className="text-white font-black text-xl mb-2">1. What do you need? *</legend>
        <select className={input} value={form.service} onChange={(e) => set("service", e.target.value)} required>
          <option value="" className="bg-navy-950">Choose a service...</option>
          {SERVICES.map((s) => (
            <option key={s} value={s} className="bg-navy-950">{s}</option>
          ))}
        </select>
        <textarea
          className={`${input} min-h-[90px]`} placeholder="Anything we should know? (optional)"
          value={form.details} onChange={(e) => set("details", e.target.value)} maxLength={1500}
        />
        <Choice
          label="Is any part of your home without power right now?"
          options={["No", "Some rooms / outlets", "Whole home"]}
          value={form.powerOut} onChange={(v) => set("powerOut", v)}
        />
        {form.powerOut === "Whole home" && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
            No power at all may need same-day help. Please call us now at{" "}
            <a href="tel:4056158414" className="font-bold underline">(405) 615-8414</a>. Also check with your utility
            (OG&amp;E or your co-op) for an outage in your area.
          </div>
        )}
        {form.service === "Panel Upgrade / Replacement" && (
          <Choice
            label="Current panel size (if you know)"
            options={["100 amp", "150 amp", "200 amp", "Not sure"]}
            value={form.panelSize} onChange={(v) => set("panelSize", v)}
          />
        )}
        {form.service === "EV Charger Installation" && (
          <>
            <Choice
              label="Do you already have the charger?"
              options={["Yes", "No, need a recommendation"]}
              value={form.evCharger} onChange={(v) => set("evCharger", v)}
            />
            <Choice
              label="Where will you park/charge?"
              options={["Attached garage", "Detached garage", "Driveway / outside"]}
              value={form.evParking} onChange={(v) => set("evParking", v)}
            />
          </>
        )}
        {form.service === "Generator Hookup / Tune-Up" && (
          <Choice
            label="What kind of generator?"
            options={["Portable", "Standby (whole home)", "Don't have one yet"]}
            value={form.generator} onChange={(v) => set("generator", v)}
          />
        )}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-white font-black text-xl mb-2">2. About the property</legend>
        <Choice
          label="Property type"
          options={["House", "Mobile / manufactured home", "Apartment / condo", "Business"]}
          value={form.propertyType} onChange={(v) => set("propertyType", v)}
        />
        <Choice
          label="Do you own or rent?"
          options={["Own", "Rent"]}
          value={form.ownRent} onChange={(v) => set("ownRent", v)}
        />
        {form.ownRent === "Rent" && (
          <p className="text-xs text-slate-400 -mt-2">
            Some work needs the owner&apos;s or landlord&apos;s OK. We&apos;ll ask when we confirm.
          </p>
        )}
        <Choice
          label="About how old is the home?"
          options={["Before 1970", "1970-1999", "2000 or newer", "Not sure"]}
          value={form.homeAge} onChange={(v) => set("homeAge", v)}
        />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-white font-black text-xl mb-2">3. When works for you?</legend>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {days.map((d) => (
            <button
              key={d.value} type="button" onClick={() => set("date", form.date === d.value ? "" : d.value)}
              className={`rounded-xl border px-2 py-3 text-sm font-semibold transition ${
                form.date === d.value
                  ? "border-electric-500 bg-electric-500 text-black"
                  : "border-white/10 bg-white/5 text-slate-300 hover:border-electric-500/60"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {WINDOWS.map((w) => (
            <button
              key={w.value} type="button" onClick={() => set("window", w.value)}
              className={`rounded-xl border px-2 py-3 text-left transition ${
                form.window === w.value
                  ? "border-electric-500 bg-electric-500/15 text-white"
                  : "border-white/10 bg-white/5 text-slate-300 hover:border-electric-500/60"
              }`}
            >
              <div className="font-bold text-sm">{w.label}</div>
              <div className="text-xs text-slate-400">{w.desc}</div>
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500">
          This is a requested time. We&apos;ll confirm the exact arrival window with you.
        </p>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-white font-black text-xl mb-2">4. Your info</legend>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>First name *</label>
            <input className={input} value={form.firstName} onChange={(e) => set("firstName", e.target.value)} autoComplete="given-name" required />
          </div>
          <div>
            <label className={labelCls}>Last name *</label>
            <input className={input} value={form.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="family-name" required />
          </div>
          <div>
            <label className={labelCls}>Mobile phone *</label>
            <input className={input} type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" placeholder="(405) 555-1234" required />
          </div>
          <div>
            <label className={labelCls}>Email <span className="font-normal text-slate-500">(optional, for your confirmation)</span></label>
            <input className={input} type="email" value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Street address *</label>
            <input className={input} value={form.street} onChange={(e) => set("street", e.target.value)} autoComplete="street-address" required />
          </div>
          <div>
            <label className={labelCls}>City *</label>
            <input className={input} value={form.city} onChange={(e) => set("city", e.target.value)} autoComplete="address-level2" required />
          </div>
          <div>
            <label className={labelCls}>ZIP *</label>
            <input className={input} inputMode="numeric" maxLength={5} value={form.zip} onChange={(e) => set("zip", e.target.value.replace(/\D/g, ""))} autoComplete="postal-code" required />
          </div>
        </div>
        <div>
          <label className={labelCls}>Gate code, pets, or where to park? (optional)</label>
          <input className={input} value={form.access} onChange={(e) => set("access", e.target.value)} maxLength={200} />
        </div>
        <Choice
          label="Best way to reach you"
          options={["Call", "Text", "Email"]}
          value={form.contactPref} onChange={(v) => set("contactPref", v)}
        />
        <div>
          <label className={labelCls}>How did you hear about us?</label>
          <select className={input} value={form.heardFrom} onChange={(e) => set("heardFrom", e.target.value)}>
            <option value="" className="bg-navy-950">Choose one...</option>
            {HEARD.map((h) => (
              <option key={h} value={h} className="bg-navy-950">{h}</option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-3 text-slate-300 text-sm">
          <input type="checkbox" checked={form.returning} onChange={(e) => set("returning", e.target.checked)} className="w-4 h-4 accent-[#78C829]" />
          We&apos;ve used Early Birds Electric before
        </label>
        <label className="flex items-start gap-3 text-slate-300 text-sm">
          <input type="checkbox" checked={form.textOk} onChange={(e) => set("textOk", e.target.checked)} className="w-4 h-4 mt-0.5 accent-[#78C829]" />
          <span>OK to text me about this appointment. Message and data rates may apply. Reply STOP to opt out.</span>
        </label>
      </fieldset>

      {status === "error" && <p className="text-red-400 text-sm">{error}</p>}

      <button
        type="submit" disabled={status === "sending"}
        className="w-full rounded-xl bg-electric-500 py-4 text-lg font-black text-black transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
      >
        {status === "sending" ? (<><Loader2 className="w-5 h-5 animate-spin" /> Sending...</>) : "Request Appointment"}
      </button>
    </form>
  );
}
