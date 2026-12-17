// Google Ads conversion tracking (account AW-18594925342). Env vars can override these IDs.
export const GADS_ID = process.env.NEXT_PUBLIC_GADS_ID || "AW-18594925342";
// The account's Google tag (from Google Ads > Goals > Google tag). Always loaded so Google can detect it.
// Google Analytics 4 property "Early Birds Electric" (web stream measurement ID).
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || "G-4H11L56ZCD";
export const GOOGLE_TAG_ID = process.env.NEXT_PUBLIC_GOOGLE_TAG_ID || "GTM-KQ2VVF46";
// Meta Pixel "Early Birds Electric Website" (ad account act_257869994837759). Empty = pixel not loaded.
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "4253702704923057";
const LABELS: Record<"lead" | "call", string | undefined> = {
  lead: process.env.NEXT_PUBLIC_GADS_LEAD_LABEL || "9pDvCJ_hjr8dEJ6W4KJF", // "Website Lead": booking / quote / contact form sent
  call: process.env.NEXT_PUBLIC_GADS_CALL_LABEL || "Zv6NCOe_p8AdEJ6W4KJF", // "Website Call Click": tap on the phone number
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    AhrefsAnalytics?: { sendEvent: (name: string) => void };
    fbq?: (...args: unknown[]) => void;
  }
}

/**
 * Records a lead or a call/text tap everywhere we measure:
 * Google Ads (conversion), Google Analytics 4 (event) and Ahrefs Web Analytics (custom event).
 * `detail` is "call" or "text" for phone taps.
 */
export function trackConversion(kind: "lead" | "call", detail?: "call" | "text") {
  if (typeof window === "undefined") return;
  const eventName = kind === "lead" ? "generate_lead" : detail === "text" ? "text_click" : "phone_call_click";
  try {
    if (window.gtag) {
      const label = LABELS[kind];
      if (GADS_ID && label) window.gtag("event", "conversion", { send_to: `${GADS_ID}/${label}` });
      if (GA4_ID) window.gtag("event", eventName, { send_to: GA4_ID });
    }
    window.AhrefsAnalytics?.sendEvent(eventName);
    window.fbq?.("track", kind === "lead" ? "Lead" : "Contact");
  } catch {
    /* tracking must never break the page */
  }
}

// Remembers that this visitor arrived from a Google Ads click (gclid/gbraid/wbraid in the URL)
// so forms can tag the lead as "Google Ads". Kept for 90 days in this browser only.
const AD_CLICK_KEY = "eb_gads_click";
const AD_CLICK_DAYS = 90;

export function rememberAdClick() {
  if (typeof window === "undefined") return;
  try {
    const p = new URLSearchParams(window.location.search);
    const id = p.get("gclid") || p.get("gbraid") || p.get("wbraid");
    if (id) localStorage.setItem(AD_CLICK_KEY, JSON.stringify({ id, at: Date.now() }));
  } catch {
    /* storage unavailable: ignore */
  }
}

export function getAdSource(): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = localStorage.getItem(AD_CLICK_KEY);
    if (!raw) return "";
    const { at } = JSON.parse(raw) as { at: number };
    return Date.now() - at < AD_CLICK_DAYS * 86_400_000 ? "Google Ads" : "";
  } catch {
    return "";
  }
}
