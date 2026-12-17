import { timingSafeEqual, createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/owner/auth";
import { AdminError, listSummaries, removeTech, sendSetupEmail, upsertTech } from "@/lib/tech/admin";
import { ST_TECHNICIANS } from "@/lib/tech/roster";

export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store" };

/** Owner dashboard (signed in) sees PINs. The admin secret (used by Claude for setup) can manage techs but never sees PINs. */
async function who(req: NextRequest): Promise<"owner" | "admin" | null> {
  if (await getSession()) return "owner";
  const secret = (process.env.TECH_ADMIN_SECRET ?? "").trim();
  const given = req.headers.get("x-admin-secret") ?? "";
  if (secret.length >= 32 && given) {
    const a = createHash("sha256").update(secret).digest();
    const b = createHash("sha256").update(given).digest();
    if (timingSafeEqual(a, b)) return "admin";
  }
  return null;
}

export async function GET(req: NextRequest) {
  const role = await who(req);
  if (!role) return NextResponse.json({ error: "signed-out" }, { status: 401, headers: NO_STORE });
  try {
    return NextResponse.json({ techs: await listSummaries(role === "owner"), serviceTitanTechs: ST_TECHNICIANS }, { headers: NO_STORE });
  } catch (err) {
    console.error("[tech-logins] list failed:", (err as Error).message);
    return NextResponse.json({ error: "Couldn't load tech logins." }, { status: 502, headers: NO_STORE });
  }
}

export async function POST(req: NextRequest) {
  const role = await who(req);
  if (!role) return NextResponse.json({ error: "signed-out" }, { status: 401, headers: NO_STORE });
  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400, headers: NO_STORE });
  }
  const action = String(body.action ?? "");
  const username = String(body.username ?? "");
  try {
    if (action === "add") {
      const tech = await upsertTech({ name: String(body.name ?? ""), email: String(body.email ?? ""), stTechId: Number(body.stTechId) });
      return NextResponse.json({ ok: true, tech }, { headers: NO_STORE });
    }
    if (action === "diag") {
      const { head, get } = await import("@vercel/blob");
      const h = await head("tech/accounts.json").catch((e: Error) => ({ error: e.message }));
      const g = await get("tech/accounts.json", { access: "private", useCache: false });
      const text = g?.stream ? await new Response(g.stream).text() : "";
      return NextResponse.json({ head: h, getEtag: g?.blob.etag, getStatus: g?.statusCode, techCount: (text.match(/"username"/g) ?? []).length, cacheHeaders: { age: g?.headers.get("age"), cache: g?.headers.get("x-vercel-cache"), cc: g?.headers.get("cache-control") } }, { headers: NO_STORE });
    }
    if (action === "send") return NextResponse.json({ ok: true, tech: await sendSetupEmail(username) }, { headers: NO_STORE });
    if (action === "remove") {
      if (role !== "owner") return NextResponse.json({ error: "Only the owner can remove a tech." }, { status: 403, headers: NO_STORE });
      await removeTech(username);
      return NextResponse.json({ ok: true }, { headers: NO_STORE });
    }
    return NextResponse.json({ error: "Unknown action." }, { status: 400, headers: NO_STORE });
  } catch (err) {
    if (err instanceof AdminError) return NextResponse.json({ error: err.message }, { status: 400, headers: NO_STORE });
    console.error("[tech-logins] action failed:", action, (err as Error).message);
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500, headers: NO_STORE });
  }
}
