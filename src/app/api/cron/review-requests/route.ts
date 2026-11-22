import { NextResponse } from "next/server";
import { getCustomerMobile, getCustomerName, isServiceTitanConfigured, listCompletedJobs } from "@/lib/servicetitan";
import { isSmsConfigured, sendSms, toE164 } from "@/lib/sms";

// Runs once a day (see vercel.json). Texts a Google review link to customers
// whose service jobs were completed in the last 24 hours.
//
// Env vars:
//   CRON_SECRET                  Vercel sends this automatically to protect the route
//   GOOGLE_REVIEW_URL            your Google review link
//   REVIEW_TEXTS_ENABLED=true    actually send; otherwise it only reports who would get a text
//   REVIEW_BUSINESS_UNIT_IDS     optional, comma-separated (e.g. only "Electrical - Service")

export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (!isServiceTitanConfigured()) {
    return NextResponse.json({ ok: false, error: "ServiceTitan is not configured" }, { status: 500 });
  }
  const reviewUrl = (process.env.GOOGLE_REVIEW_URL ?? "").trim();
  const sending = process.env.REVIEW_TEXTS_ENABLED === "true" && isSmsConfigured() && Boolean(reviewUrl);

  const until = new Date();
  const since = new Date(until.getTime() - 24 * 3600_000);
  const units = (process.env.REVIEW_BUSINESS_UNIT_IDS ?? "").split(",").map((s) => Number(s.trim())).filter(Boolean);

  const jobs = (await listCompletedJobs(since.toISOString(), until.toISOString())).filter(
    (j) => !j.noCharge && j.total > 0 && (units.length === 0 || units.includes(j.businessUnitId)),
  );

  const seen = new Set<number>();
  const results: { jobId: number; status: string }[] = [];

  for (const job of jobs) {
    if (seen.has(job.customerId)) continue;
    seen.add(job.customerId);
    try {
      const mobile = await getCustomerMobile(job.customerId);
      const to = mobile ? toE164(mobile) : null;
      if (!to) {
        results.push({ jobId: job.id, status: "no mobile number" });
        continue;
      }
      if (!sending) {
        results.push({ jobId: job.id, status: "would send (dry run)" });
        continue;
      }
      const name = await getCustomerName(job.customerId);
      const first = name.split(/\s+/)[0] ?? "";
      const greeting = first && first === first.toUpperCase() && first.length > 1
        ? first.charAt(0) + first.slice(1).toLowerCase()
        : first;
      await sendSms(
        to,
        `Hi${greeting ? ` ${greeting}` : ""}, thanks for choosing Early Birds Electric! If we did a good job, would you leave us a quick Google review? It really helps a local business: ${reviewUrl}\nReply STOP to opt out.`,
      );
      results.push({ jobId: job.id, status: "sent" });
    } catch (err) {
      results.push({ jobId: job.id, status: `error: ${(err as Error).message.slice(0, 120)}` });
    }
  }

  console.log("[review-requests]", JSON.stringify({ sending, count: results.length, results }));
  return NextResponse.json({ ok: true, sending, window: { since, until }, results });
}
