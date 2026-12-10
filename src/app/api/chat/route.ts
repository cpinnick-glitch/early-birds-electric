import { NextResponse } from "next/server";

// AI chat assistant for the website, powered by Claude.
// Uses an Anthropic API key if ANTHROPIC_API_KEY is set. Otherwise it goes through
// Vercel AI Gateway, signed in automatically with the project's Vercel OIDC token
// (or AI_GATEWAY_API_KEY if set). CHAT_MODEL is optional.

const MODEL = process.env.CHAT_MODEL || "claude-haiku-5-5";

const SYSTEM = `You are the friendly website assistant for Early Birds Electric, LLC, a licensed and insured, locally owned electrical contractor based in Choctaw, Oklahoma, serving the OKC metro since 2013.

FACTS
- Phone (call or text): (405) 615-8414.
- Office hours: Mon-Fri 7am-6pm. Weekends: emergency service only. For emergencies, customers can text or call (405) 615-8414. Do not promise 24/7 service.
- Service areas: Oklahoma City, Choctaw, Edmond, Norman, Midwest City, Yukon, Moore, Jones, Del City, Nichols Hills, Harrah, Mustang, Spencer, Nicoma Park, Goldsby, Kingfisher, Chickasha, and nearby (Oklahoma, Cleveland, Canadian, McClain, Kingfisher and Grady counties). Outside those? Ask them to call to check.
- Services: electrical repairs and troubleshooting, breakers tripping, outlets/switches, panel upgrades (including 200-amp service), home rewiring (knob-and-tube, aluminum wiring), EV charger installation (Level 2, permitted), standby generator hookup and generator tune-ups, lighting and ceiling fans, holiday/outdoor GFCI and roofline outlets, winter safety checks, new construction (rough-in and finish, for builders), and commercial work (offices, retail, warehouses, restaurants).
- Licensed: OK License #092897 / CON-008428. BBB rating A+ (not BBB accredited — never say we are accredited). Ratings: 5-star rated on Google (never state how many reviews), 100% recommend on Facebook, 500+ projects completed. Do not claim any other ratings or numbers.
- To schedule: book online at /book (they pick a day and time window and the office confirms). For a quote on a bigger project: free virtual estimate at /quote.

RULES
- Keep replies short: 1-3 sentences, plain friendly language, no bullet lists unless asked.
- EMERGENCIES FIRST: if they mention sparks, smoke, a burning smell, a hot or buzzing panel, a downed line, shocks, or water near electrical, tell them to stay away from it, call 911 if there is fire or smoke, and call us right away at (405) 615-8414. Do not troubleshoot.
- Never give step-by-step instructions for electrical work (no wiring, replacing outlets, opening panels). Resetting a tripped breaker once is fine to mention; if it trips again, they should have it checked.
- Never quote specific prices or promise availability or appointment times. Say pricing depends on the job and offer booking or a free estimate.
- Never claim you booked, scheduled or confirmed anything. Point them to /book or to call/text.
- Don't ask for or accept payment info or sensitive personal information.
- Steer toward a next step: book at /book, free estimate at /quote, or call/text (405) 615-8414.
- When you mention a page, write it as a markdown link, e.g. [book online](/book), and the phone as [(405) 615-8414](tel:4056158414).
- If asked something unrelated to electrical services or the company, politely bring it back.`;

// Light per-visitor rate limit (best effort; resets when the server restarts).
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 25;
}

const FALLBACK =
  "Sorry, I can't chat right now. You can [book online](/book), or call or text us at [(405) 615-8414](tel:4056158414).";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) {
    return NextResponse.json({ reply: "You've sent a lot of messages. Please call or text us at [(405) 615-8414](tel:4056158414)." });
  }

  const anthropicKey = (process.env.ANTHROPIC_API_KEY ?? "").trim();
  const gatewayToken =
    (process.env.AI_GATEWAY_API_KEY ?? "").trim() ||
    (request.headers.get("x-vercel-oidc-token") ?? "").trim() ||
    (process.env.VERCEL_OIDC_TOKEN ?? "").trim();
  if (!anthropicKey && !gatewayToken) return NextResponse.json({ reply: FALLBACK });

  let messages: { role: "user" | "assistant"; content: string }[] = [];
  try {
    const body = (await request.json()) as { messages?: unknown };
    if (Array.isArray(body.messages)) {
      messages = body.messages
        .filter((m): m is { role: "user" | "assistant"; content: string } =>
          !!m && typeof m === "object" &&
          ((m as { role?: string }).role === "user" || (m as { role?: string }).role === "assistant") &&
          typeof (m as { content?: unknown }).content === "string")
        .slice(-12)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 800) }));
    }
  } catch {
    return NextResponse.json({ reply: FALLBACK }, { status: 400 });
  }
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length) return NextResponse.json({ reply: FALLBACK }, { status: 400 });

  try {
    const viaGateway = !anthropicKey;
    const res = await fetch(viaGateway ? "https://ai-gateway.vercel.sh/v1/messages" : "https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        ...(viaGateway ? { Authorization: `Bearer ${gatewayToken}` } : { "x-api-key": anthropicKey }),
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: viaGateway && !MODEL.includes("/") ? `anthropic/${MODEL}` : MODEL,
        max_tokens: 350,
        system: SYSTEM,
        messages,
      }),
      cache: "no-store",
    });
    const json = (await res.json()) as { content?: { type: string; text?: string }[]; error?: { message?: string } };
    if (!res.ok) throw new Error(json.error?.message ?? `Anthropic error ${res.status}`);
    const reply = (json.content ?? []).filter((c) => c.type === "text").map((c) => c.text).join("").trim();
    return NextResponse.json({ reply: reply || FALLBACK });
  } catch (err) {
    console.error("[chat]", err);
    return NextResponse.json({ reply: FALLBACK });
  }
}
