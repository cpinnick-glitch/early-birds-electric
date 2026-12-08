import { NextResponse } from "next/server";
import { getCustomerEmail, getCustomerMobile, getCustomerName, isServiceTitanConfigured, listCompletedJobs } from "@/lib/servicetitan";
import { isSmsConfigured, sendSms, toE164 } from "@/lib/sms";

// Runs once a day (see vercel.json). Texts a Google review link to customers
// whose service jobs were completed in the last 24 hours.
//
// Env vars:
//   CRON_SECRET                  Vercel sends this automatically to protect the route
//   GOOGLE_REVIEW_URL            your Google review link
//   REVIEW_TEXTS_ENABLED=true    actually send; otherwise it only reports who would get a text
//   REVIEW_BUSINESS_UNIT_IDS     optional, comma-separated (e.g. only "Electrical - Service")
//   REVIEW_EMAILS_ENABLED=true   when texting isn't set up (no Twilio), email the review link instead
//                                to customers with an email on file (uses RESEND_API_KEY)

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
  const resendKey = (process.env.RESEND_API_KEY ?? "").trim();
  const emailing = !sending && process.env.REVIEW_EMAILS_ENABLED === "true" && Boolean(resendKey) && Boolean(reviewUrl);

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
      if (!sending) {
        // Email fallback (or dry run of it) when texting isn't configured.
        const email = await getCustomerEmail(job.customerId);
        if (!email) {
          results.push({ jobId: job.id, status: "no email on file" });
          continue;
        }
        if (!emailing) {
          results.push({ jobId: job.id, status: "would email (dry run)" });
          continue;
        }
        const first = firstName(await getCustomerName(job.customerId));
        await sendReviewEmail(resendKey, email, first, reviewUrl);
        results.push({ jobId: job.id, status: "emailed" });
        continue;
      }
      const mobile = await getCustomerMobile(job.customerId);
      const to = mobile ? toE164(mobile) : null;
      if (!to) {
        results.push({ jobId: job.id, status: "no mobile number" });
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

  console.log("[review-requests]", JSON.stringify({ sending, emailing, count: results.length, results }));
  return NextResponse.json({ ok: true, sending, emailing, window: { since, until }, results });
}

function firstName(name: string): string {
  const first = name.trim().split(/\s+/)[0] ?? "";
  if (!first || /[^A-Za-z'-]/.test(first)) return "";
  return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

async function sendReviewEmail(apiKey: string, to: string, first: string, reviewUrl: string) {
  const hi = first ? `Hi ${esc(first)},` : "Hi there,";
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#111;max-width:560px">
<p>${hi}</p>
<p>Thank you for choosing Early Birds Electric. We hope everything is working perfectly.</p>
<p>If you have a minute, would you share your experience on Google? Reviews help neighbors find a local electrician they can trust, and they mean a lot to our crew.</p>
<p style="margin:28px 0"><a href="${esc(reviewUrl)}" style="background:#84cc16;color:#000;font-weight:bold;text-decoration:none;padding:14px 22px;border-radius:8px;display:inline-block">Leave a Google review</a></p>
<p>If anything isn't right, just reply to this email or call or text (405) 615-8414 and we'll make it right.</p>
<p>Need us again? <a href="https://earlybirdselectric.com/book" style="color:#5e9e1e;font-weight:bold">Book your next appointment online</a>.</p>
<p>Thanks again,<br>Chris Pinnick<br>Early Birds Electric</p>
</div>`;
  const text = `${hi.replace(/&[a-z]+;/g, "")}\n\nThank you for choosing Early Birds Electric. If you have a minute, would you share your experience on Google? ${reviewUrl}\n\nIf anything isn't right, reply to this email or call or text (405) 615-8414.\n\nNeed us again? Book online: https://earlybirdselectric.com/book\n\nThanks again,\nChris Pinnick, Early Birds Electric`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Early Birds Electric <reviews@earlybirdselectric.com>",
      to: [to],
      reply_to: "earlybirdselectric@gmail.com",
      subject: "Thanks from Early Birds Electric",
      html,
      text,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    const j = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(j.message ?? `Resend ${res.status}`);
  }
}
