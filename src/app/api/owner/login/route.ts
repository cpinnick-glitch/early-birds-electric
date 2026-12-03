import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  checkPassword,
  clearFailedLogins,
  createSessionValue,
  isAuthConfigured,
  loginBlockedFor,
  recordFailedLogin,
} from "@/lib/owner/auth";

export const dynamic = "force-dynamic";

function clientIp(req: NextRequest): string {
  return (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  if (!isAuthConfigured()) {
    return NextResponse.json({ error: "Owner login isn't set up yet. Call Claude to finish setup." }, { status: 503 });
  }

  const ip = clientIp(req);
  const lockedMinutes = loginBlockedFor(ip);
  if (lockedMinutes > 0) {
    return NextResponse.json(
      { error: `Too many wrong tries. Please wait ${lockedMinutes} minute${lockedMinutes === 1 ? "" : "s"} and try again.` },
      { status: 429 },
    );
  }

  let password = "";
  let remember = false;
  try {
    const body = (await req.json()) as { password?: unknown; remember?: unknown };
    password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
    remember = body.remember === true;
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  }

  const role = checkPassword(password);
  if (!role) {
    recordFailedLogin(ip);
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return NextResponse.json({ error: "That password isn't right. Check caps and dashes and try again." }, { status: 401 });
  }

  clearFailedLogins(ip);
  const session = createSessionValue(role, remember);
  const res = NextResponse.json({ ok: true, role });
  res.cookies.set(SESSION_COOKIE, session.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: session.expires,
  });
  return res;
}
