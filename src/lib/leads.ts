// Sends every website lead to a live Google Sheet (via a Google Apps Script web app).
// Env vars: LEADS_WEBHOOK_URL, LEADS_WEBHOOK_SECRET
// Never blocks or breaks a booking: failures are only logged.

export type Lead = Record<string, string | number | boolean | undefined>;

export async function logLead(lead: Lead): Promise<void> {
  const url = (process.env.LEADS_WEBHOOK_URL ?? "").trim();
  if (!url) return;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // Apps Script accepts plain text bodies
      body: JSON.stringify({
        secret: process.env.LEADS_WEBHOOK_SECRET ?? "",
        timestamp: new Date().toLocaleString("en-US", { timeZone: "America/Chicago" }),
        ...lead,
      }),
      redirect: "follow",
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (!res.ok) console.error("[leads] sheet logging failed:", res.status);
  } catch (err) {
    console.error("[leads] sheet logging failed:", err);
  }
}
