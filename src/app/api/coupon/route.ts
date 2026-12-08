import { NextResponse } from "next/server";
import { COMPANY } from "@/lib/data/company";

// Change this to whatever code you want customers to mention when they book.
const COUPON_CODE = "HOLIDAY15";
const SITE = "https://earlybirdselectric.com";
const EXPIRES_TEXT = "February 28, 2027";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string)
  );
}

async function send(apiKey: string, payload: Record<string, unknown>) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
  if (!res.ok) throw new Error(json.message ?? `Resend error ${res.status}`);
  return json.id;
}

/** Try each sender in order; return true if any worked. */
async function sendWithFallback(apiKey: string, payload: Record<string, unknown>, senders: string[], label: string) {
  for (const from of senders) {
    try {
      await send(apiKey, { ...payload, from });
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[coupon-signup] ${label} send failed from ${from}: ${msg}`);
    }
  }
  return false;
}

function customerEmail(name: string) {
  const hi = name ? `Hi ${escapeHtml(name)},` : "Hi there,";
  const tel = COMPANY.phone.replace(/[^\d]/g, "");
  const html = `
  <div style="background:#f3f4f6;padding:24px 12px;">
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;">
      <div style="height:10px;background:repeating-linear-gradient(-45deg,#d32f2f 0 12px,#ffffff 12px 24px,#78c829 24px 36px,#ffffff 36px 48px);"></div>
      <div style="background:#0b0b0b;padding:28px 32px;text-align:center;">
        <p style="margin:0 0 6px;color:#ef5350;font-size:13px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">Holiday Special</p>
        <h1 style="margin:0;color:#ffffff;font-size:28px;line-height:1.2;">Here's your <span style="color:#95d44a;">15% off</span> coupon!</h1>
      </div>

      <div style="padding:28px 32px;color:#1f2937;font-size:16px;line-height:1.6;">
        <p style="margin:0 0 16px;">${hi}</p>
        <p style="margin:0 0 16px;">
          Thanks for signing up with ${COMPANY.name}! As a thank-you, here's 15% off your next electrical job with us.
          Just mention this code when you call or request a quote:
        </p>

        <div style="margin:24px 0;padding:20px;border:3px dashed #d32f2f;border-radius:12px;text-align:center;background:#fff7f7;">
          <p style="margin:0 0 4px;font-size:13px;color:#6b7280;text-transform:uppercase;letter-spacing:1px;">Your coupon code</p>
          <p style="margin:0;font-size:34px;font-weight:900;letter-spacing:4px;color:#b71c1c;">${COUPON_CODE}</p>
          <p style="margin:8px 0 0;font-size:15px;font-weight:bold;color:#1f2937;">15% off your next job</p>
          <p style="margin:4px 0 0;font-size:13px;color:#6b7280;">Good through ${EXPIRES_TEXT}</p>
        </div>

        <h2 style="margin:28px 0 8px;font-size:20px;color:#111827;">🎄 Get your home ready for the holidays</h2>
        <p style="margin:0 0 14px;">
          <strong>Holiday lighting plugs.</strong> Tired of running extension cords across the yard?
          We install safe, weatherproof outdoor outlets right where your Christmas lights need power &mdash;
          along the roofline, under the eaves, or out by the yard. We can put them on a switch or timer so your
          lights come on by themselves, and fix breakers that trip every time the lights go on.
        </p>
        <p style="margin:0 0 14px;">
          <strong>Generator tune-ups &amp; inspections.</strong> When an Oklahoma ice storm knocks the power out,
          you need your generator to start the first time. We inspect standby and portable generators, check the
          transfer switch and connections, test the battery and start-up, and run a load test so you know it's
          ready for winter.
        </p>
        <p style="margin:0 0 24px;">Your 15% off coupon works on both.</p>

        <div style="text-align:center;margin:0 0 12px;">
          <a href="tel:${tel}" style="display:inline-block;background:#d32f2f;color:#ffffff;text-decoration:none;font-weight:900;font-size:22px;padding:14px 28px;border-radius:10px;">
            📞 Call ${COMPANY.phone}
          </a>
        </div>
        <div style="text-align:center;margin:0 0 24px;">
          <a href="${SITE}/book" style="color:#5e9e1e;font-weight:bold;">Or book your appointment online &rarr;</a>
        </div>

        <p style="margin:0 0 4px;">Merry Christmas and happy holidays,</p>
        <p style="margin:0;font-weight:bold;">The ${COMPANY.name} Team</p>
        <p style="margin:0;color:#6b7280;font-size:14px;">${COMPANY.phone} &middot; <a href="${SITE}/book" style="color:#6b7280;">Book online at earlybirdselectric.com/book</a></p>
      </div>

      <div style="padding:16px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;line-height:1.5;">
        *15% discount applies to a maximum of $3,000 of work (up to $450 off).
        Offer expires ${EXPIRES_TEXT}. Mention code ${COUPON_CODE} when booking. ${COMPANY.license}.
      </div>
    </div>
  </div>`;

  const text = `${name ? `Hi ${name},` : "Hi there,"}

Thanks for signing up with ${COMPANY.name}! Here's 15% off your next electrical job with us. Just mention this code when you call or request a quote:

YOUR COUPON CODE: ${COUPON_CODE}  (15% off your next job, good through ${EXPIRES_TEXT})

GET YOUR HOME READY FOR THE HOLIDAYS

Holiday lighting plugs: Tired of running extension cords across the yard? We install safe, weatherproof outdoor outlets right where your Christmas lights need power - along the roofline, under the eaves, or out by the yard. We can put them on a switch or timer so your lights come on by themselves, and fix breakers that trip every time the lights go on.

Generator tune-ups & inspections: When an Oklahoma ice storm knocks the power out, you need your generator to start the first time. We inspect standby and portable generators, check the transfer switch and connections, test the battery and start-up, and run a load test so you know it's ready for winter.

Your 15% off coupon works on both.

Call us: ${COMPANY.phone}
Request a quote: ${SITE}/quote

Merry Christmas and happy holidays,
The ${COMPANY.name} Team

*15% discount applies to a maximum of $3,000 of work (up to $450 off). Offer expires ${EXPIRES_TEXT}. Mention code ${COUPON_CODE} when booking.`;

  return { html, text };
}

export async function POST(request: Request) {
  let body: { email?: string; name?: string } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const email = String(body.email ?? "").trim().slice(0, 200);
  const name = String(body.name ?? "").trim().slice(0, 100);

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }

  // Always log so signups can be found in Vercel runtime logs as a backup.
  console.log(`[coupon-signup] email=${email} name=${name || "-"}`);

  const apiKey = (process.env.RESEND_API_KEY ?? "").trim();
  if (!apiKey) {
    console.error("[coupon-signup] RESEND_API_KEY is not set");
    return NextResponse.json({ error: "Email service not configured" }, { status: 500 });
  }

  // 1) Send the coupon to the customer. This needs a sender on a domain verified in Resend.
  const { html: custHtml, text: custText } = customerEmail(name);
  const customerSent = await sendWithFallback(
    apiKey,
    {
      to: [email],
      reply_to: COMPANY.email,
      subject: `🎄 Your 15% off coupon from ${COMPANY.name}`,
      html: custHtml,
      text: custText,
    },
    [
      `${COMPANY.name} <noreply@earlybirdselectric.com>`,
      `${COMPANY.name} <hello@earlybirdselectric.com>`,
    ],
    "customer"
  );

  // 2) Let the owner know about the signup (and whether the coupon went out).
  const when = new Date().toLocaleString("en-US", { timeZone: "America/Chicago" });
  const status = customerSent
    ? `<p style="color:#2e7d32;font-weight:bold;">✅ The coupon email (code ${COUPON_CODE}) was sent to the customer automatically.</p>`
    : `<p style="color:#c62828;font-weight:bold;">⚠️ The coupon could NOT be sent automatically. Please email this customer their 15% off coupon (code ${COUPON_CODE}).</p>`;
  const ownerHtml = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
      <div style="background:#c62828;padding:20px 28px;">
        <h1 style="color:#fff;margin:0;font-size:22px;">New 15% Off Coupon Signup</h1>
        <p style="color:#fff;margin:4px 0 0;font-size:14px;">earlybirdselectric.com holiday popup</p>
      </div>
      <div style="padding:24px 28px;font-size:16px;color:#111;">
        <p><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
        <p><strong>Name:</strong> ${name ? escapeHtml(name) : "(not given)"}</p>
        <p><strong>Signed up:</strong> ${when}</p>
        ${status}
      </div>
    </div>`;

  const ownerSent = await sendWithFallback(
    apiKey,
    {
      to: [COMPANY.email],
      reply_to: email,
      subject: `Coupon signup: ${email}${customerSent ? "" : " (SEND COUPON MANUALLY)"}`,
      html: ownerHtml,
    },
    [
      `${COMPANY.name} <noreply@earlybirdselectric.com>`,
      `${COMPANY.name} <onboarding@resend.dev>`,
    ],
    "owner"
  );

  if (!customerSent && !ownerSent) {
    return NextResponse.json({ error: "Could not send" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, customerSent });
}
