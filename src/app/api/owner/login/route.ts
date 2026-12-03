import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  checkLogin,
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
    return NextResponse.json({ error: "Owner login isn't set up yet. Ask Claude to finish setup." }, { status: 503 });
  }

  let username = "";
  let password = "";
  let remember = false;
  try {
    const body = (await req.json()) as { username?: unknown; password?: unknown; remember?: unknown };
    username = typeof body.username === "string" ? body.username.slice(0, 60) : "";
    password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
    remember = body.remember === true;
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  }

  // Lock out by device and by username, so guessing can't just switch one or the other.
  const ipKey = `ip:${clientIp(req)}`;
  const userKey = `user:${username.trim().toLowerCase()}`;
  const lockedMinutes = Math.max(loginBlockedFor(ipKey), loginBlockedFor(userKey));
  if (lockedMinutes > 0) {
    return NextResponse.json(
      { error: `Too many wrong tries. Please wait ${lockedMinutes} minute${lockedMinutes === 1 ? "" : "s"} and try again.` },
      { status: 429 },
    );
  }

  if (!username.trim() || !password) {
    return NextResponse.json({ error: "Enter your username and password." }, { status: 400 });
  }

  const account = checkLogin(username, password);
  if (!account) {
    recordFailedLogin(ipKey);
    recordFailedLogin(userKey);
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return NextResponse.json({ error: "That username or password isn't right. Try again." }, { status: 401 });
  }

  clearFailedLogins(ipKey);
  clearFailedLogins(userKey);
  const session = createSessionValue(account, remember);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, session.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: session.expires,
  });
  return res;
}
