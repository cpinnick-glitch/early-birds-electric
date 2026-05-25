import { NextResponse } from "next/server";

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

export async function POST(request: Request) {
  const body = await request.json();
  const { firstName, lastName, phone, email, address, city, service, urgency, description } = body;

  const locationLine = [address, city].filter(Boolean).join(", ");
  const apiKey = (process.env.RESEND_API_KEY ?? "").trim();

  const notifyHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
      <div style="background:#78C829;padding:24px 32px;">
        <h1 style="color:#000;margin:0;font-size:22px;font-weight:900;">New Virtual Estimate Request</h1>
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
          <tr style="border-bottom:1px solid #f3f4f6;">
            <td style="padding:12px 0;color:#6b7280;font-size:13px;">Urgency</td>
            <td style="padding:12px 0;color:#111827;font-size:14px;">${URGENCY_LABELS[urgency] ?? urgency}</td>
          </tr>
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
          Thanks for reaching out! We received your estimate request for <strong>${service}</strong> and we'll get back to you as soon as we can.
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
        <p style="margin:0;color:#9ca3af;font-size:12px;">Early Birds Electric - Choctaw, OK - earlybirdselectric.com</p>
      </div>
    </div>
  `;

  try {
    const notifyPayload: Record<string, unknown> = {
      from: "Early Birds Electric <estimates@earlybirdselectric.com>",
      to: ["earlybirdselectric@gmail.com"],
      subject: `New Estimate Request: ${service} - ${firstName} ${lastName} (${phone})`,
      html: notifyHtml,
    };
    if (email) notifyPayload.reply_to = [email];

    await sendEmail(apiKey, notifyPayload);

    if (email) {
      await sendEmail(apiKey, {
        from: "Early Birds Electric <estimates@earlybirdselectric.com>",
        to: [email],
        subject: `We received your estimate request - Early Birds Electric`,
        html: confirmHtml,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Email error:", err);
    return NextResponse.json({ ok: false, error: "Failed to send" }, { status: 500 });
  }
}
