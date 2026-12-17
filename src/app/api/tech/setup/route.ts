import { NextResponse, type NextRequest } from "next/server";
import { TECH_COOKIE, createTechSessionValue, recordFailedTechLogin, techLoginBlockedFor } from "@/lib/tech/auth";
import { AdminError, setPinFromToken } from "@/lib/tech/admin";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ipKey = `setup:${(req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown"}`;
  if (techLoginBlockedFor(ipKey) > 0) {
    return NextResponse.json({ error: "Too many tries. Wait a few minutes or call the office." }, { status: 429 });
  }
  let token = "";
  let pin = "";
  try {
    const body = (await req.json()) as { token?: unknown; pin?: unknown };
    token = typeof body.token === "string" ? body.token.slice(0, 80) : "";
    pin = typeof body.pin === "string" ? body.pin.slice(0, 8) : "";
  } catch {
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 400 });
  }
  try {
    const t = await setPinFromToken(token, pin);
    const s = createTechSessionValue({ username: t.username, name: t.name, stTechId: t.stTechId, hash: t.pinHash as string });
    const res = NextResponse.json({ ok: true, name: t.name });
    res.cookies.set(TECH_COOKIE, s.value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: s.expires,
    });
    return res;
  } catch (err) {
    if (err instanceof AdminError) {
      if (/expired|used/.test(err.message)) recordFailedTechLogin(ipKey);
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("[tech-setup] failed:", (err as Error).message);
    return NextResponse.json({ error: "Couldn't save your PIN. Try again in a minute." }, { status: 500 });
  }
}
