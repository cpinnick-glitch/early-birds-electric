"use client";

import Script from "next/script";
import { useEffect } from "react";
import { GADS_ID, GOOGLE_TAG_ID, rememberAdClick, trackConversion } from "@/lib/ads";

export function GoogleAds() {
  useEffect(() => {
    rememberAdClick();
    const onClick = (e: MouseEvent) => {
      // Taps on "Call" and "Text" links both count as a Website Call Click (we advertise "text or call us").
      const link = (e.target as HTMLElement | null)?.closest?.('a[href^="tel:"], a[href^="sms:"]');
      if (link) trackConversion("call");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <>
      {/* Google tag, exactly as Google Ads gives it */}
      <Script src={`https://www.googletagmanager.com/gtm.js?id=${GOOGLE_TAG_ID}`} strategy="afterInteractive" />
      <Script id="google-tag-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());${GADS_ID ? `gtag('config','${GADS_ID}');` : ""}`}
      </Script>
    </>
  );
}
