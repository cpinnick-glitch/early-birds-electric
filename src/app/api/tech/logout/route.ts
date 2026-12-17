import { NextResponse } from "next/server";
import { TECH_COOKIE } from "@/lib/tech/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(TECH_COOKIE, "", { httpOnly: true, path: "/", expires: new Date(0) });
  return res;
}
