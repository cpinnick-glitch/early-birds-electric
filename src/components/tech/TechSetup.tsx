"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Check, Delete } from "lucide-react";
import { PinKey } from "./TechLogin";

const PIN_LENGTH = 4;

/** One-time "pick your PIN" page, opened from the setup email. */
export function TechSetup({ token, name }: { token: string; name: string | null }) {
  const [step, setStep] = useState<"pick" | "confirm" | "done">("pick");
  const [first, setFirst] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const save = useCallback(
    async (p: string) => {
      setBusy(true);
      setError("");
      try {
        const res = await fetch("/api/tech/setup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, pin: p }),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          setError(data.error ?? "Couldn't save your PIN. Try again.");
          setStep("pick");
          setFirst("");
          setPin("");
          setBusy(false);
          return;
        }
        setStep("done");
      } catch {
        setError("No signal? Check your connection and try again.");
        setPin("");
      }
      setBusy(false);
    },
    [token],
  );

  const complete = useCallback(
    (p: string) => {
      if (step === "pick") {
        setFirst(p);
        setPin("");
        setStep("confirm");
      } else if (step === "confirm") {
        if (p !== first) {
          setError("Those didn't match. Start over and pick your PIN again.");
          setFirst("");
          setPin("");
          setStep("pick");
        } else void save(p);
      }
    },
    [step, first, save],
  );

  const press = useCallback(
    (d: string) => {
      if (busy || step === "done" || pin.length >= PIN_LENGTH) return;
      setError("");
      const next = (pin + d).slice(0, PIN_LENGTH);
      setPin(next);
      if (next.length === PIN_LENGTH) setTimeout(() => complete(next), 150);
    },
    [busy, step, pin, complete],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") setPin((p) => p.slice(0, -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);

  const firstName = name?.split(" ")[0] ?? "";

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-5 pb-10 pt-8">
      <div className="flex items-center gap-3">
        <Image src="/eb-logo.png" alt="Early Birds Electric" width={640} height={695} className="h-16 w-auto" priority />
        <div>
          <div className="font-display text-3xl font-extrabold uppercase leading-none">Tech Invoices</div>
          <div className="text-base text-neutral-600">Early Birds Electric</div>
        </div>
      </div>

      {!name ? (
        <p className="mt-10 rounded-xl border-[3px] border-black bg-amber-100 p-5 text-xl">
          This link has expired or was already used. Ask the office to send you a new one.
          <a href="/tech" className="mt-4 block font-bold underline underline-offset-4">
            Already have a PIN? Sign in here
          </a>
        </p>
      ) : step === "done" ? (
        <div className="mt-10 rounded-xl border-[3px] border-black bg-lime/30 p-6 text-center">
          <Check className="mx-auto h-14 w-14" strokeWidth={3} />
          <h1 className="mt-3 text-3xl font-bold">You&apos;re all set, {firstName}!</h1>
          <p className="mt-3 text-xl">Remember your PIN. You&apos;ll use it to sign in at earlybirdselectric.com/tech.</p>
          <p className="mt-3 text-lg text-neutral-700">Tip: add this page to your home screen so it&apos;s one tap away.</p>
          <a href="/tech" className="mt-6 block rounded-xl border-[3px] border-black bg-lime py-4 text-2xl font-bold">
            Start invoicing
          </a>
        </div>
      ) : (
        <>
          <h1 className="mt-10 text-3xl font-bold">
            {step === "pick" ? `Hi ${firstName}. Pick a 4-digit PIN` : "Enter the same PIN again"}
          </h1>
          <p className="mt-2 text-lg text-neutral-700">
            {step === "pick" ? "Something you'll remember. Not 1234 or 1111." : "Just to make sure."}
          </p>
          <div className="mt-6 flex justify-center gap-4" aria-label={`${pin.length} of ${PIN_LENGTH} digits entered`}>
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <span key={i} className={`h-6 w-6 rounded-full border-[3px] border-black ${i < pin.length ? "bg-black" : "bg-white"}`} />
            ))}
          </div>
          <p className="mt-4 min-h-8 text-center text-xl font-semibold text-red-700" role="alert">
            {busy ? <span className="text-black">Saving…</span> : error}
          </p>
          <div className="mt-2 grid grid-cols-3 gap-3">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
              <PinKey key={d} onClick={() => press(d)} disabled={busy}>
                {d}
              </PinKey>
            ))}
            <span />
            <PinKey onClick={() => press("0")} disabled={busy}>
              0
            </PinKey>
            <PinKey onClick={() => setPin((p) => p.slice(0, -1))} disabled={busy} label="Delete last digit">
              <Delete className="mx-auto h-8 w-8" />
            </PinKey>
          </div>
        </>
      )}
    </main>
  );
}
