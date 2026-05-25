import { NextResponse } from "next/server";

const URGENCY_LABELS: Record<string, string> = {
  emergency: "Emergency - ASAP",
  soon: "Within a week",
  flexible: "Within a month",
  quote: "Just getting a quote",
};

export async function POST(request: Request) {
  const body = await request.json();
  const { firstName, lastName, phone, email, address, city, service, urgency, description } = body;

  const locationLine = [address, city].filter(Boolean).join(", ");

  const htmlBody = `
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
        <p style="margin:0;color:#9ca3af;font-size:12px;">
          Sent from the virtual estimate form at earlybirdselectric.com
        </p>
      </div>
    </div>
  `;

  const payload: Record<string, unknown> = {
    from: "Early Birds Electric <estimates@earlybirdselectric.com>",
    to: ["earlybirdselectric@gmail.com"],
    subject: `New Estimate Request: ${service} - ${firstName} ${lastName} (${phone})`,
    html: htmlBody,
  };
  if (email) payload.reply_to = [email];

  try {
    const apiKey = process.env.RESEND_API_KEY ?? "";
    console.log("KEY_LEN:", apiKey.length, "KEY_CODES:", [...apiKey].map(c => c.charCodeAt(0)).join(","));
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

    if (!res.ok) {
      console.error("Resend API error:", json);
      return NextResponse.json({ ok: false, error: json.message ?? "Send failed" }, { status: 500 });
    }

    return NextResponse.json({ ok: true, id: json.id });
  } catch (err) {
    console.error("Fetch error:", err);
    return NextResponse.json({ ok: false, error: "Network error" }, { status: 500 });
  }
}
