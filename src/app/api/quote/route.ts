import { NextResponse } from "next/server";
import { logLead } from "@/lib/leads";
import { createBooking, isServiceTitanConfigured } from "@/lib/servicetitan";

const URGENCY_LABELS: Record<string, string> = {
  emergency: "Emergency - ASAP",
  soon: "Within a week",
  flexible: "Within a month",
  quote: "Just getting a quote",
};

async function sendEmail(apiKey: string, payload: Record<string, unknown>) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  const json = await res.json() as { id?: string; name?: string; message?: string };
  if (!res.ok) throw new Error(json.message ?? "Send failed");
  return json.id;
}

function clean(v: unknown, max = 200): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

// Anything a visitor typed is escaped before it goes into an email's HTML.
function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  // Spam trap: real visitors never fill this hidden field.
  if (clean(body.company)) return NextResponse.json({ ok: true, via: "filtered" });

  const raw = {
    firstName: clean(body.firstName, 60),
    lastName: clean(body.lastName, 60),
    phone: clean(body.phone, 30),
    email: clean(body.email, 120),
    address: clean(body.address, 150),
    city: clean(body.city, 60),
    service: clean(body.service, 80),
    urgency: clean(body.urgency, 20),
    description: clean(body.description, 2000),
  };
  if (raw.email && !/^\S+@\S+\.\S+$/.test(raw.email)) raw.email = "";
  const isContact = clean(body.source, 20) === "contact";
  const isBooking = clean(body.source, 20) === "booking";
  const kind = isBooking ? "booking request" : isContact ? "message" : "estimate request";
  const adSource = clean(body.adSource, 30) === "Google Ads" ? "Google Ads" : "";

  if (!raw.firstName || !raw.lastName || raw.phone.replace(/\D/g, "").length < 10 || !raw.service || !raw.description) {
    return NextResponse.json({ ok: false, error: "Please fill in all required fields." }, { status: 400 });
  }

  // HTML-safe copies for the email bodies.
  const firstName = esc(raw.firstName);
  const lastName = esc(raw.lastName);
  const phone = esc(raw.phone);
  const email = esc(raw.email);
  const address = esc(raw.address);
  const city = esc(raw.city);
  const service = esc(raw.service);
  const urgency = esc(raw.urgency);
  const description = esc(raw.description).replace(/\n/g, "<br/>");

  const locationLine = [address, city].filter(Boolean).join(", ");
  const apiKey = (process.env.RESEND_API_KEY ?? "").trim();

  // Estimate requests also go into ServiceTitan as a booking, so they show up on the
  // Bookings board (tagged "Google Ads" when the visitor came from an ad, otherwise "Website").
  // Best effort: if ServiceTitan fails, the email below still goes out.
  let stBookingId: number | undefined;
  if (!isBooking && !isContact && isServiceTitanConfigured()) {
    try {
      const adsCampaign = adSource ? (process.env.ST_GOOGLE_ADS_CAMPAIGN_ID ?? "").trim() : "";
      const campaignId = Number(adsCampaign || process.env.ST_DEFAULT_CAMPAIGN_ID || "") || undefined;
      const zip = raw.address.match(/\b\d{5}\b/)?.[0] ?? "00000";
      const booking = await createBooking({
        name: `${raw.firstName} ${raw.lastName}`,
        phone: raw.phone,
        email: raw.email || undefined,
        street: raw.address || "Not given - confirm on call",
        city: raw.city || "Not given",
        zip,
        summary: [
          `WEBSITE ESTIMATE REQUEST: ${raw.service}`,
          raw.urgency ? `Urgency: ${URGENCY_LABELS[raw.urgency] ?? raw.urgency}` : "",
          adSource ? "Lead source: Google Ads" : "",
          raw.address ? "" : "Address not given - confirm on call",
          `Details: ${raw.description}`,
        ].filter(Boolean).join("\n"),
        isFirstTimeClient: true,
        campaignId,
        priority: raw.urgency === "emergency" ? "High" : "Normal",
      });
      stBookingId = booking.id;
    } catch (err) {
      console.error("[quote] ServiceTitan booking failed (email still sent):", err);
    }
  }

  const notifyHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
      <div style="background:#78C829;padding:24px 32px;">
        <h1 style="color:#000;margin:0;font-size:22px;font-weight:900;">${isBooking ? "New Online Booking (already in ServiceTitan)" : isContact ? "New Contact Form Message" : stBookingId ? `New Estimate Request (in ServiceTitan Bookings #${stBookingId})` : "New Virtual Estimate Request"}</h1>
        <p style="color:#000;margin:4px 0 0;font-size:14px;">Early Birds Electric - earlybirdselectric.com</p>
      </div>
      <div style="padding:32px;background:#ffffff;">
        <table style="width:100%;border-collapse:collapse;">
          <tr style="border-bottom:1px solid #f3f4f6;">
            <td style="padding:12px 0;color:#6b7280;font-size:13px;width:120px;">Name</td>
            <td style="padding:12px 0;color:#111827;font-size:15px;font-weight:700;">${firstName} ${lastName}</td>
          </tr>
          <tr style="border-bottom:1px solid #f3f4f6;">
            <td style="padding:12px 0;color:#6b7280;font-size:13px;">Phone</td>
            <td style="padding:12px 0;font-size:15px;font-weight:700;">
              <a href="tel:${phone}" style="color:#5E9E1E;text-decoration:none;">${phone}</a>
            </td>
          </tr>
          ${email ? `
          <tr style="border-bottom:1px solid #f3f4f6;">
            <td style="padding:12px 0;color:#6b7280;font-size:13px;">Email</td>
            <td style="padding:12px 0;color:#111827;font-size:14px;">
              <a href="mailto:${email}" style="color:#5E9E1E;">${email}</a>
            </td>
          </tr>` : ""}
          ${locationLine ? `
          <tr style="border-bottom:1px solid #f3f4f6;">
            <td style="padding:12px 0;color:#6b7280;font-size:13px;">Location</td>
            <td style="padding:12px 0;color:#111827;font-size:14px;">${locationLine}</td>
          </tr>` : ""}
          <tr style="border-bottom:1px solid #f3f4f6;">
            <td style="padding:12px 0;color:#6b7280;font-size:13px;">Service</td>
            <td style="padding:12px 0;color:#111827;font-size:14px;font-weight:600;">${service}</td>
          </tr>
          ${urgency ? `
          <tr style="border-bottom:1px solid #f3f4f6;">
            <td style="padding:12px 0;color:#6b7280;font-size:13px;">Urgency</td>
            <td style="padding:12px 0;color:#111827;font-size:14px;">${URGENCY_LABELS[urgency] ?? urgency}</td>
          </tr>` : ""}
          ${adSource ? `
          <tr style="border-bottom:1px solid #f3f4f6;">
            <td style="padding:12px 0;color:#6b7280;font-size:13px;">Lead source</td>
            <td style="padding:12px 0;color:#111827;font-size:14px;font-weight:700;">Google Ads (use the "Google Ads" campaign in ServiceTitan)</td>
          </tr>` : ""}
          <tr>
            <td style="padding:12px 0;color:#6b7280;font-size:13px;vertical-align:top;">Description</td>
            <td style="padding:12px 0;color:#111827;font-size:14px;line-height:1.6;">${description}</td>
          </tr>
        </table>
      </div>
      <div style="padding:20px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;">
        <p style="margin:0;color:#9ca3af;font-size:12px;">Sent from earlybirdselectric.com</p>
      </div>
    </div>
  `;

  const confirmHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
      <div style="background:#78C829;padding:24px 32px;">
        <h1 style="color:#000;margin:0;font-size:22px;font-weight:900;">We Got Your Request!</h1>
        <p style="color:#000;margin:4px 0 0;font-size:14px;">Early Birds Electric - earlybirdselectric.com</p>
      </div>
      <div style="padding:32px;background:#ffffff;">
        <p style="color:#111827;font-size:16px;margin:0 0 16px;">Hey ${firstName},</p>
        <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 16px;">
          Thanks for reaching out! We received your ${kind} about <strong>${service}</strong> and we'll get back to you as soon as we can.
        </p>
        <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 24px;">
          If you have an urgent situation or need to reach us right away, give us a call:
        </p>
        <a href="tel:4056158414" style="display:inline-block;background:#78C829;color:#000;font-weight:900;font-size:16px;padding:14px 28px;border-radius:10px;text-decoration:none;">(405) 615-8414</a>
        <p style="color:#6b7280;font-size:13px;margin:24px 0 0;">
          - Chris &amp; the Early Birds Electric team<br/>
          Licensed Oklahoma Electricians since 2013
        </p>
      </div>
      <div style="padding:20px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;">
        <p style="margin:0;color:#9ca3af;font-size:12px;">Early Birds Electric - Choctaw, OK - <a href="https://earlybirdselectric.com/book" style="color:#5E9E1E;">Book online at earlybirdselectric.com/book</a></p>
      </div>
    </div>
  `;

  try {
    const notifyPayload: Record<string, unknown> = {
      from: "Early Birds Electric <estimates@earlybirdselectric.com>",
      to: ["earlybirdselectric@gmail.com"],
      subject: `${adSource ? "[Google Ads] " : ""}${isBooking ? "New Online Booking" : isContact ? "New Contact Message" : "New Estimate Request"}: ${raw.service} - ${raw.firstName} ${raw.lastName} (${raw.phone})`,
      html: notifyHtml,
    };
    if (raw.email) notifyPayload.reply_to = [raw.email];

    await sendEmail(apiKey, notifyPayload);

    if (raw.email) {
      await sendEmail(apiKey, {
        from: "Early Birds Electric <estimates@earlybirdselectric.com>",
        to: [raw.email],
        subject: `We received your ${kind} - Early Birds Electric`,
        html: confirmHtml,
      });
    }

    // Online bookings are already logged by /api/book; log estimate requests and contact messages here.
    if (!isBooking) {
      await logLead({
        source: isContact ? "Contact form" : "Virtual estimate",
        sentTo: stBookingId ? "ServiceTitan" : "Email",
        ...(stBookingId ? { serviceTitanBookingId: stBookingId } : {}),
        firstName: raw.firstName,
        lastName: raw.lastName,
        phone: raw.phone,
        email: raw.email,
        street: raw.address,
        city: raw.city,
        service: raw.service,
        adSource,
        details: [raw.urgency ? `Urgency: ${URGENCY_LABELS[raw.urgency] ?? raw.urgency}` : "", raw.description].filter(Boolean).join(" | "),
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Email error:", err);
    return NextResponse.json({ ok: false, error: "Failed to send" }, { status: 500 });
  }
}
