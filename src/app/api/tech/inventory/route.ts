import { NextResponse } from "next/server";
import { getTechSession } from "@/lib/tech/auth";
import { getLoadList } from "@/lib/tech/loadList";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  const s = await getTechSession();
  if (!s) return NextResponse.json({ error: "signed-out" }, { status: 401, headers: NO_STORE });
  try {
    return NextResponse.json(await getLoadList(s.stTechId), { headers: NO_STORE });
  } catch (err) {
    console.error("[tech] inventory failed:", (err as Error).message);
    return NextResponse.json({ error: "Couldn't load today's inventory from ServiceTitan. Try again in a minute." }, { status: 502, headers: NO_STORE });
  }
}
