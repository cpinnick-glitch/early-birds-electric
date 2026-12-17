import { NextResponse, type NextRequest } from "next/server";
import {
  TECH_COOKIE,
  checkTechLogin,
  clearFailedTechLogins,
  createTechSessionValue,
  isTechAuthConfigured,
  recordFailedTechLogin,
  techLoginBlockedFor,
} from "@/lib/tech/auth";

export const dynamic = "force-dynamic";

function clientIp(req: NextRequest): string {
  return (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  if (!isTechAuthConfigured()) {
    return NextResponse.json({ error: "Tech logins aren't set up yet. Ask the office." }, { status: 503 });
  }
  let username = "";
  let pin = "";
  try {
    const body = (await req.json()) as { username?: unknown; pin?: unknown };
    username = typeof body.username === "string" ? body.username.slice(0, 60) : "";
    pin = typeof body.pin === "string" ? body.pin.slice(0, 12) : "";
  } catch {
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 400 });
  }
  const ipKey = `ip:${clientIp(req)}`;
  const userKey = `user:${username.trim().toLowerCase()}`;
  const locked = Math.max(techLoginBlockedFor(ipKey), techLoginBlockedFor(userKey));
  if (locked > 0) {
    return NextResponse.json({ error: `Too many wrong PINs. Wait ${locked} minute${locked === 1 ? "" : "s"} or call the office.` }, { status: 429 });
  }
  const account = await checkTechLogin(username, pin);
  if (!account) {
    recordFailedTechLogin(ipKey);
    recordFailedTechLogin(userKey);
    await new Promise((r) => setTimeout(r, 700));
    return NextResponse.json({ error: "That PIN isn't right. Try again." }, { status: 401 });
  }
  clearFailedTechLogins(ipKey);
  clearFailedTechLogins(userKey);
  const s = createTechSessionValue(account);
  const res = NextResponse.json({ ok: true, name: account.name });
  res.cookies.set(TECH_COOKIE, s.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: s.expires,
  });
  return res;
}
