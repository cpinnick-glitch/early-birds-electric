import { Resend } from "resend";
import { NextResponse } from "next/server";

const URGENCY_LABELS: Record<string, string> = {
  emergency: "Emergency — ASAP",
  soon: "Within a week",
  flexible: "Within a month",
  quote: "Just getting a quote",
};

export async function POST(request: Request) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const body = await request.json();
  const { firstName, lastName, phone, email, address, city, service, urgency, description } = body;

  const locationLine = [address, city].filter(Boolean).join(", ");

  const { data, error } = await resend.emails.send({
    from: "Early Birds Electric <estimates@earlybirdselectric.com>",
    to: "earlybirdselectric@gmail.com",
    ...(email ? { replyTo: email } : {}),
    subject: `New Estimate Request: ${service} - ${firstName} ${lastName} (${phone})`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
        <div style="background:#78C829;padding:24px 32px;">
          <h1 style="color:#000;margin:0;font-size:22px;font-weight:900;">New Virtual Estimate Request</h1>
          <p style="color:#000;margin:4px 0 0;font-size:14px;">Early Birds Electric — earlybirdselectric.com</p>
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
          <p style="margin:0;color:#9ca3af;font-size:12px;">
            Sent from the virtual estimate form at earlybirdselectric.com
          </p>
        </div>
      </div>
    `,
  });

  if (error) {
    console.error("Resend error:", error);
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id: data?.id });
}
