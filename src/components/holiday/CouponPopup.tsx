"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, X, Phone } from "lucide-react";
import { COMPANY } from "@/lib/data/company";

const STORAGE_KEY = "ebe-coupon-popup-seen";
const SHOW_DELAY_MS = 2500;
// Offer ends at the end of Feb 28, 2027 (Central time); popup stops showing after that.
const EXPIRES_AT = Date.parse("2027-03-01T06:00:00Z");

type Status = "idle" | "sending" | "done" | "error";

function markSeen() {
  try {
    window.localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* storage unavailable — popup may show again next visit */
  }
}

export function CouponPopup() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [autoSent, setAutoSent] = useState(true);

  useEffect(() => {
    if (Date.now() >= EXPIRES_AT) return;
    // The holiday-deal banner on service pages can open the popup on demand.
    const openNow = () => setOpen(true);
    window.addEventListener("eb:open-coupon", openNow);
    let seen = false;
    try {
      seen = window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) return () => window.removeEventListener("eb:open-coupon", openNow);
    // Wait until the visitor starts using the page (scroll, tap or key), then show it shortly after.
    // Popping up on its own over a phone screen hurts Google's mobile ranking and page-speed score.
    let t: number | undefined;
    const events = ["scroll", "pointerdown", "keydown"] as const;
    const start = () => {
      events.forEach((ev) => window.removeEventListener(ev, start));
      t = window.setTimeout(() => setOpen(true), SHOW_DELAY_MS);
    };
    events.forEach((ev) => window.addEventListener(ev, start, { once: true, passive: true }));
    return () => {
      window.removeEventListener("eb:open-coupon", openNow);
      events.forEach((ev) => window.removeEventListener(ev, start));
      if (t !== undefined) window.clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        markSeen();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    markSeen();
    setOpen(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), name: name.trim() }),
      });
      if (!res.ok) throw new Error("failed");
      const data = (await res.json().catch(() => ({}))) as { customerSent?: boolean };
      setAutoSent(data.customerSent !== false);
      setStatus("done");
      markSeen();
    } catch {
      setStatus("error");
    }
  }

  const tel = `tel:${COMPANY.phone.replace(/[^\d+]/g, "")}`;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-labelledby="coupon-title"
        >
          <motion.div
            className="relative w-full max-w-md max-h-[calc(100svh-2rem)] overflow-y-auto rounded-[14px] border-[3px] border-ink bg-paper text-ink shadow-[6px_6px_0_#000]"
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", damping: 22, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Candy-cane stripe */}
            <div className="h-3 w-full candy-stripe" />

            <button
              onClick={close}
              aria-label="Close"
              className="absolute top-5 right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-ink bg-paper text-ink shadow-[3px_3px_0_#000] hover:bg-lime active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition"
            >
              <X className="w-6 h-6" strokeWidth={3} aria-hidden="true" />
            </button>

            <div className="px-7 pt-7 pb-6 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-red-50 border-[3px] border-ink">
                <Gift className="w-8 h-8 text-red-700" />
              </div>

              {status === "done" ? (
                <>
                  <h2 id="coupon-title" className="text-2xl font-black text-ink mb-2">
                    You&apos;re on the list! 🎄
                  </h2>
                  <p className="text-ink mb-6">
                    {autoSent ? "Check your inbox! Your " : "We’ll email your "}
                    <span className="text-lime-deep font-bold">15% off coupon</span>
                    {autoSent ? " is on its way to " : " to "}
                    <span className="font-semibold text-ink">{email}</span>
                    {autoSent ? "." : " shortly."}
                  </p>
                  <button
                    onClick={close}
                    className="w-full rounded-xl bg-electric-500 py-3.5 font-black text-black hover:bg-electric-400 transition"
                  >
                    Back to the site
                  </button>
                </>
              ) : (
                <>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-700 mb-2">
                    Holiday Special
                  </p>
                  <h2 id="coupon-title" className="text-3xl sm:text-4xl font-black text-ink leading-tight mb-2">
                    Get <span className="text-lime-deep">15% OFF</span>
                    <br />
                    your next job
                  </h2>
                  <p className="text-ink mb-6">
                    Enter your email and we&apos;ll send you a coupon.
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-3 text-left">
                    <input
                      type="text"
                      autoComplete="given-name"
                      placeholder="First name (optional)"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border-2 border-ink bg-paper px-4 py-3.5 text-ink placeholder:text-ink/65 focus:border-ink focus:outline-none"
                    />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="Your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border-2 border-ink bg-paper px-4 py-3.5 text-ink placeholder:text-ink/65 focus:border-ink focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="w-full rounded-full border-[3px] border-ink bg-red-600 py-4 text-lg font-black text-white hover:bg-red-500 disabled:opacity-60 transition"
                    >
                      {status === "sending" ? "Sending…" : "Send My Coupon"}
                    </button>
                  </form>

                  {status === "error" && (
                    <p className="mt-3 text-sm text-red-700">
                      Something went wrong. Please try again or call us at{" "}
                      <a href={tel} className="underline font-semibold">{COMPANY.phone}</a>.
                    </p>
                  )}

                  <button
                    onClick={close}
                    className="mt-4 min-h-11 px-4 text-base font-bold underline underline-offset-4 text-ink hover:text-red-700 transition"
                  >
                    No thanks
                  </button>

                  <a
                    href={tel}
                    className="mt-4 flex items-center justify-center gap-2 text-lime-deep font-bold"
                  >
                    <Phone className="w-4 h-4" /> {COMPANY.phone}
                  </a>

                  <p className="mt-5 text-xs leading-snug text-ink/80">
                    *15% discount applies to a maximum of $3,000 of work (up to $450 off).
                    Offer expires February 28, 2027. Coupon is sent by email.
                  </p>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
