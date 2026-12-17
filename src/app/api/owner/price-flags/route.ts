import { NextResponse } from "next/server";
import { getSession } from "@/lib/owner/auth";
import { getPriceFlags } from "@/lib/owner/priceFlags";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "signed-out" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  try {
    return NextResponse.json({ flags: await getPriceFlags() }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[owner] price flags failed:", (err as Error).message);
    return NextResponse.json({ error: "Couldn't check for price changes right now." }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
