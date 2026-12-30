"use client";

import { useRouter } from "next/navigation";
import { AddToHome } from "./AddToHome";
import { photosWaiting } from "./photoStore";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Delete } from "lucide-react";

const PIN_LENGTH = 4;

type RosterTech = { username: string; name: string; hasPin: boolean };

export function TechLogin({ roster, configured }: { roster: RosterTech[]; configured: boolean }) {
  const router = useRouter();
  const [who, setWho] = useState<RosterTech | null>(null);
  const [linkMsg, setLinkMsg] = useState("");
  const [linkBusy, setLinkBusy] = useState(false);

  async function emailNewLink(t: RosterTech) {
    setLinkBusy(true);
    setLinkMsg("");
    try {
      const res = await fetch("/api/tech/request-setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: t.username }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      setLinkMsg(data.message ?? data.error ?? "Something went wrong. Call the office.");
    } catch {
      setLinkMsg("No signal? Check your connection and try again.");
    }
    setLinkBusy(false);
  }
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = useCallback(
    async (fullPin: string) => {
      if (!who) return;
      setBusy(true);
      setError("");
      try {
        const res = await fetch("/api/tech/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: who.username, pin: fullPin }),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          setError(data.error ?? "That didn't work. Try again.");
          setPin("");
          setBusy(false);
          return;
        }
        // A reload would drop photos that are still waiting, so keep the page when there are any.
        if (photosWaiting()) router.refresh();
        else window.location.reload();
      } catch {
        setError("No signal? Check your connection and try again.");
        setPin("");
        setBusy(false);
      }
    },
    [who, router],
  );

  const press = useCallback(
    (d: string) => {
      if (busy) return;
      setError("");
      setPin((p) => {
        const next = (p + d).slice(0, PIN_LENGTH);
        if (next.length === PIN_LENGTH) void submit(next);
        return next;
      });
    },
    [busy, submit],
  );

  // Hardware keyboard support (tablets, testing on a computer).
  useEffect(() => {
    if (!who || !who.hasPin) return;
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") setPin((p) => p.slice(0, -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [who, press]);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-5 pb-10 pt-8">
      <div className="flex items-center gap-3">
        <Image src="/eb-logo.png" alt="Early Birds Electric" width={640} height={695} className="h-16 w-auto" priority />
        <div>
          <div className="font-display text-3xl font-extrabold uppercase leading-none">Early Birds Tech</div>
          <div className="text-base text-neutral-600">Time clock, jobs and invoices</div>
        </div>
      </div>

      {!configured || roster.length === 0 ? (
        <p className="mt-10 rounded-xl border-[3px] border-black bg-amber-100 p-5 text-xl">
          Tech logins aren&apos;t set up yet. Ask the office.
        </p>
      ) : !who ? (
        <>
          <h1 className="mt-10 text-3xl font-bold">Who are you?</h1>
          <div className="mt-5 grid gap-3">
            {roster.map((t) => (
              <button
                key={t.username}
                type="button"
                onClick={() => {
                  setWho(t);
                  setPin("");
                  setError("");
                  setLinkMsg("");
                }}
                className="min-h-16 rounded-xl border-[3px] border-black bg-white px-5 text-left text-2xl font-bold active:bg-lime"
              >
                {t.name}
              </button>
            ))}
          </div>
          <AddToHome />
        </>
      ) : !who.hasPin ? (
        <>
          <button type="button" onClick={() => setWho(null)} className="mt-8 self-start text-lg font-semibold underline underline-offset-4">
            ← Not {who.name.split(" ")[0]}?
          </button>
          <h1 className="mt-4 text-3xl font-bold">Hi {who.name.split(" ")[0]}. Pick your PIN first</h1>
          <p className="mt-3 text-xl">
            Check your email for <b>&quot;Set up your Early Birds invoice login&quot;</b> and tap <b>Pick my PIN</b>. Check your junk folder too.
          </p>
          <button
            type="button"
            disabled={linkBusy}
            onClick={() => void emailNewLink(who)}
            className="mt-6 min-h-16 rounded-xl border-[3px] border-black bg-lime px-5 text-2xl font-bold disabled:opacity-60"
          >
            {linkBusy ? "Sending…" : "Email me a new link"}
          </button>
          {linkMsg && (
            <p className="mt-4 text-xl font-semibold" role="status">
              {linkMsg}
            </p>
          )}
        </>
      ) : (
        <>
          <button type="button" onClick={() => setWho(null)} className="mt-8 self-start text-lg font-semibold underline underline-offset-4">
            ← Not {who.name.split(" ")[0]}?
          </button>
          <h1 className="mt-4 text-3xl font-bold">Hi {who.name.split(" ")[0]}. Enter your PIN</h1>
          <div className="mt-6 flex justify-center gap-4" aria-label={`${pin.length} of ${PIN_LENGTH} digits entered`}>
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <span key={i} className={`h-6 w-6 rounded-full border-[3px] border-black ${i < pin.length ? "bg-black" : "bg-white"}`} />
            ))}
          </div>
          <p className="mt-4 min-h-8 text-center text-xl font-semibold text-red-700" role="alert">
            {busy ? <span className="text-black">Checking…</span> : error}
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

export function PinKey({ children, onClick, disabled, label }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="h-20 rounded-2xl border-[3px] border-black bg-white text-4xl font-bold active:bg-lime disabled:opacity-50"
    >
      {children}
    </button>
  );
}
