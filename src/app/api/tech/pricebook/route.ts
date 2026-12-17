import { NextResponse } from "next/server";
import { getTechSession } from "@/lib/tech/auth";
import { getPricebook } from "@/lib/tech/pricebook";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET() {
  const s = await getTechSession();
  if (!s) return NextResponse.json({ error: "signed-out" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  try {
    const pb = await getPricebook();
    return NextResponse.json(pb, { headers: { "Cache-Control": "private, max-age=300" } });
  } catch {
    return NextResponse.json({ error: "Couldn't load the pricebook from ServiceTitan." }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
