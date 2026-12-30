"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Action } from "@/lib/clock/rules";
import type { ClockView } from "@/lib/clock/view";

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}${Math.random().toString(36).slice(2, 8)}`;

// The newest copy this phone has seen. Right after a tap, a reload can briefly get an older one; that one is ignored.
// It's kept for this tab, so reloading the page doesn't forget it.
let newest: ClockView["version"] | null = null;
const KEY = "eb-clock-version";
const SAVED = "eb-clock-saved";
function isOld(v: ClockView): boolean {
  if (!newest)
    try {
      newest = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as ClockView["version"] | null;
    } catch {
      /* private browsing: nothing kept */
    }
  return newest !== null && newest.who === v.version.who && newest.week === v.version.week && v.version.rev < newest.rev;
}

/** The signed-in tech's time clock. `elapsed` is how far the server's clock has moved since the last load. */
export function useClock() {
  const [view, setView] = useState<ClockView | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string>("");
  const [elapsed, setElapsed] = useState(0);
  const loadedAt = useRef(0);
  const busyRef = useRef(false);
  // The same tap keeps the same id until it gets an answer, so sending it twice can't count twice.
  const pending = useRef<{ key: string; id: string } | null>(null);

  const show = useCallback((v: ClockView) => {
    newest = v.version;
    try {
      sessionStorage.setItem(KEY, JSON.stringify(v.version));
    } catch {
      /* private browsing */
    }
    loadedAt.current = performance.now();
    setElapsed(0);
    setView(v);
  }, []);

  const load = useCallback(async (keepError = false): Promise<void> => {
    if (busyRef.current) return;
    try {
      for (let again = 0; ; again++) {
        const res = await fetch("/api/tech/clock", { cache: "no-store" });
        if (res.status === 401) return;
        const data = (await res.json()) as ClockView & { error?: string };
        if (!res.ok) throw new Error(data.error);
        if (busyRef.current) return;
        if (!isOld(data) || again >= 4) {
          show(data);
          if (!keepError) setError("");
          return;
        }
        await new Promise((r) => setTimeout(r, 1200));
      }
    } catch (e) {
      if (!keepError) setError(e instanceof TypeError ? "Couldn't load your time clock. Check your signal." : "Couldn't load your time clock. Try again, or call the office.");
    }
  }, [show]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load once when the page opens
    void load();
    const tick = setInterval(() => setElapsed(Math.floor((performance.now() - loadedAt.current) / 1000) * 1000), 15_000);
    const back = () => {
      if (document.visibilityState === "visible") void load();
    };
    // A tap finished after the tech already moved to another page: show it here too.
    const saved = (e: Event) => {
      const v = (e as CustomEvent<ClockView>).detail;
      if (!isOld(v)) show(v);
    };
    window.addEventListener(SAVED, saved);
    document.addEventListener("visibilitychange", back);
    return () => {
      window.removeEventListener(SAVED, saved);
      clearInterval(tick);
      document.removeEventListener("visibilitychange", back);
    };
  }, [load, show]);

  const send = useCallback(
    async (action: Action | "ask-fix", extra: Record<string, unknown> = {}): Promise<boolean> => {
      if (busyRef.current) return false;
      const key = JSON.stringify([action, extra]);
      if (pending.current?.key !== key) pending.current = { key, id: newId() };
      busyRef.current = true;
      let lookAgain = false;
      setBusy(action);
      setError("");
      try {
        const res = await fetch("/api/tech/clock", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, requestId: pending.current.id, ...extra }),
        });
        if (res.status === 401) {
          window.location.href = "/tech";
          return false;
        }
        const data = (await res.json()) as ClockView & { error?: string };
        if (res.status < 500) pending.current = null;
        lookAgain = res.status === 409; // the screen and the clock disagree, so get the real state
        if (!res.ok) throw new Error(data.error ?? "That didn't save. Try again.");
        show(data);
        window.dispatchEvent(new CustomEvent(SAVED, { detail: data }));
        return true;
      } catch (e) {
        const msg = (e as Error).message;
        setError(e instanceof TypeError || !msg ? "That didn't save. Check your signal and tap it again." : msg);
        return false;
      } finally {
        busyRef.current = false;
        setBusy("");
        if (lookAgain) void load(true);
      }
    },
    [show, load],
  );

  return { view, error, busy, elapsed, send, reload: load };
}
