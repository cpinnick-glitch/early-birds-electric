"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Smartphone } from "lucide-react";

type InstallEvent = Event & { prompt: () => Promise<unknown> };
type Phone = "app" | "iphone" | "other" | "";
const never = () => () => {};
function phone(): Phone {
  if (window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone) return "app";
  // iPads say they're a Mac, but Macs don't have a touch screen.
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? "iphone" : "other";
}

/** How to put the tech pages on the phone's home screen. Hidden once they're opened from there. */
export function AddToHome() {
  const kind = useSyncExternalStore<Phone>(never, phone, () => "");
  const [ask, setAsk] = useState<InstallEvent | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const h = (e: Event) => {
      e.preventDefault();
      setAsk(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);
  if (kind === "" || kind === "app") return null;
  return (
    <section aria-label="Add to home screen" className="mt-8 rounded-2xl border-[3px] border-black bg-white p-4">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          if (!ask) return setOpen(!open);
          void ask.prompt();
          setAsk(null); // the phone only lets it be used once
        }}
        className="flex min-h-12 w-full items-center gap-3 text-left text-xl font-bold"
      >
        <Smartphone className="h-7 w-7 shrink-0" /> Put this app on your home screen
      </button>
      {open && (
        <ol className="mt-2 list-decimal space-y-2 pl-6 text-lg">
          {kind === "iphone" ? (
            <>
              <li>
                Tap <b>Share</b> (the square with an arrow). Don&apos;t see it? Tap the <b>three dots</b> first.
              </li>
              <li>
                Scroll down and tap <b>Add to Home Screen</b>.
              </li>
            </>
          ) : (
            <>
              <li>
                Tap the <b>three dots</b> at the top of Chrome.
              </li>
              <li>
                Tap <b>Add to Home screen</b> or <b>Install app</b>.
              </li>
            </>
          )}
          <li>Open it from your home screen and sign in once with your PIN.</li>
        </ol>
      )}
    </section>
  );
}
