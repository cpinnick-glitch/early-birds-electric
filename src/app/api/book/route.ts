import { NextResponse } from "next/server";
import { createBooking, isServiceTitanConfigured } from "@/lib/servicetitan";
import { logLead, type Lead } from "@/lib/leads";

const WINDOWS: Record<string, { label: string; hour: number | null }> = {
  morning: { label: "Morning (8am-12pm)", hour: 8 },
  afternoon: { label: "Afternoon (12pm-4pm)", hour: 12 },
  first: { label: "First available", hour: null },
};

// Converts a Chicago local date + hour to a UTC ISO string (handles CST/CDT).
function chicagoToUtcIso(date: string, hour: number): string | undefined {
  const [y, m, d] = date.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  const guess = new Date(Date.UTC(y, m - 1, d, hour + 6));
  const chicagoHour = Number(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", hourCycle: "h23" }).format(guess),
  );
  const shift = chicagoHour - hour; // 0 in CST, 1 in CDT
  return new Date(guess.getTime() - shift * 3600_000).toISOString();
}

function clean(v: unknown, max = 200): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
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

  const firstName = clean(body.firstName, 60);
  const lastName = clean(body.lastName, 60);
  const phone = clean(body.phone, 30);
  const email = clean(body.email, 120);
  const street = clean(body.street, 150);
  const city = clean(body.city, 60);
  const zip = clean(body.zip, 10);
  const service = clean(body.service, 80);
  const date = clean(body.date, 10);
  const windowKey = clean(body.window, 20) || "first";
  const details = clean(body.details, 1500);
  const returning = body.returning === true;
  const textOk = body.textOk === true;
  const powerOut = clean(body.powerOut, 40);
  const propertyType = clean(body.propertyType, 40);
  const ownRent = clean(body.ownRent, 10);
  const homeAge = clean(body.homeAge, 20);
  const panelSize = clean(body.panelSize, 20);
  const evCharger = clean(body.evCharger, 40);
  const evParking = clean(body.evParking, 40);
  const generator = clean(body.generator, 40);
  const access = clean(body.access, 200);
  const contactPref = clean(body.contactPref, 10);
  const heardFrom = clean(body.heardFrom, 40);
  const adSource = clean(body.adSource, 30) === "Google Ads" ? "Google Ads" : "";

  if (!firstName || !lastName || phone.replace(/\D/g, "").length < 10 || (email !== "" && !/^\S+@\S+\.\S+$/.test(email)) || !street || !city || !/^\d{5}$/.test(zip) || !service) {
    return NextResponse.json({ ok: false, error: "Please fill in all required fields." }, { status: 400 });
  }

  const win = WINDOWS[windowKey] ?? WINDOWS.first;
  const startUtc = date && win.hour !== null ? chicagoToUtcIso(date, win.hour) : undefined;

  // Campaign: a link like /book?campaign=36221366 tags the booking, but only for allowed campaign ids.
  const allowed = (process.env.ST_ALLOWED_CAMPAIGN_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const requested = clean(body.campaign, 20);
  // Otherwise "How did you hear about us?" can map to a campaign, e.g.
  // ST_HEARD_CAMPAIGN_MAP={"Facebook":4353,"Friend / neighbor":17880418,"Past customer":330}
  let heardCampaign: string | undefined;
  try {
    const map = JSON.parse(process.env.ST_HEARD_CAMPAIGN_MAP || "{}") as Record<string, number>;
    if (heardFrom && map[heardFrom]) heardCampaign = String(map[heardFrom]);
  } catch {
    console.error("[book] ST_HEARD_CAMPAIGN_MAP is not valid JSON");
  }
  // Visitors who arrived from a Google Ads click go to the "Google Ads" campaign (ST_GOOGLE_ADS_CAMPAIGN_ID).
  const adsCampaign = adSource ? (process.env.ST_GOOGLE_ADS_CAMPAIGN_ID ?? "").trim() || undefined : undefined;
  const campaignId = Number(
    requested && allowed.includes(requested)
      ? requested
      : adsCampaign ?? heardCampaign ?? process.env.ST_DEFAULT_CAMPAIGN_ID ?? "",
  ) || undefined;

  const line = (label: string, value: string) => (value ? `${label}: ${value}` : "");
  const summary = [
    `ONLINE BOOKING: ${service}`,
    `Preferred: ${date || "any day"}, ${win.label}`,
    line("Power out", powerOut),
    line("Panel size", panelSize),
    line("Has EV charger", evCharger),
    line("EV parking", evParking),
    line("Generator", generator),
    [line("Property", propertyType), line("Own/rent", ownRent), line("Home age", homeAge)].filter(Boolean).join(" | "),
    line("Access notes", access),
    `Contact by: ${contactPref || "Call"} | OK to text: ${textOk ? "yes" : "no"} | Returning: ${returning ? "yes" : "no"}`,
    line("Heard about us", heardFrom),
    line("Lead source", adSource),
    details ? `Details: ${details}` : "",
  ].filter(Boolean).join("\n");

  const lead: Lead = {
    source: "Online booking",
    firstName, lastName, phone, email, street, city, zip, service,
    preferredDate: date, timeWindow: win.label, powerOut, propertyType, ownRent, homeAge,
    panelSize, evCharger, evParking, generator, access, contactPref, heardFrom,
    returning: returning ? "yes" : "no", textOk: textOk ? "yes" : "no",
    campaignId: campaignId ?? "", adSource, details,
  };

  if (isServiceTitanConfigured()) {
    try {
      const booking = await createBooking({
        name: `${firstName} ${lastName}`,
        phone,
        email: email || undefined,
        street,
        city,
        zip,
        summary,
        isFirstTimeClient: !returning,
        campaignId,
        startUtc,
        priority: powerOut === "Whole home" ? "High" : "Normal",
      });
      await logLead({ ...lead, sentTo: "ServiceTitan", serviceTitanBookingId: booking.id });
      // Also email the office (so a booking isn't missed after hours) and send the customer a confirmation.
      // Never blocks the booking: failures are only logged.
      try {
        const res = await fetch(new URL("/api/quote", request.url), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source: "booking",
            firstName,
            lastName,
            phone,
            email,
            address: `${street}, ${zip}`,
            city,
            service,
            description: `${summary}\nServiceTitan booking #${booking.id}`,
            adSource,
          }),
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) console.error("[book] notification email failed:", res.status);
      } catch (err) {
        console.error("[book] notification email failed:", err);
      }
      return NextResponse.json({ ok: true, via: "servicetitan", id: booking.id });
    } catch (err) {
      console.error("[book] ServiceTitan booking failed, falling back to email:", err);
    }
  }

  // Fallback: send through the site's existing estimate email so no request is lost.
  try {
    const res = await fetch(new URL("/api/quote", request.url), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName,
        lastName,
        phone,
        email,
        address: `${street}, ${zip}`,
        city,
        service,
        urgency: "soon",
        description: summary,
        adSource,
      }),
    });
    if (!res.ok) throw new Error(`quote email failed (${res.status})`);
    await logLead({ ...lead, sentTo: "Email" });
    return NextResponse.json({ ok: true, via: "email" });
  } catch (err) {
    console.error("[book] email fallback failed:", err);
    await logLead({ ...lead, sentTo: "FAILED - call this customer back" });
    return NextResponse.json(
      { ok: false, error: "We couldn't send your request. Please call (405) 615-8414." },
      { status: 502 },
    );
  }
}
