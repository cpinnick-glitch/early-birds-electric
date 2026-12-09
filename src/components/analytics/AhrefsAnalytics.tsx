import Script from "next/script";

/** Ahrefs Web Analytics tag, exactly as Ahrefs gives it. */
export function AhrefsAnalytics() {
  return (
    <Script
      src="https://analytics.ahrefs.com/analytics.js"
      data-key="8ebUnrqDk7nGXIQodBVwIg"
      strategy="afterInteractive"
    />
  );
}
