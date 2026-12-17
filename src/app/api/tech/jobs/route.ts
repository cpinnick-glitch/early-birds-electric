import { NextResponse } from "next/server";
import { getTechSession } from "@/lib/tech/auth";
import { getTechJobs } from "@/lib/tech/servicetitan";

export const dynamic = "force-dynamic";
export const maxDuration = 30;
const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  const s = await getTechSession();
  if (!s) return NextResponse.json({ error: "signed-out" }, { status: 401, headers: NO_STORE });
  try {
    const jobs = await getTechJobs(s.stTechId);
    return NextResponse.json({ jobs }, { headers: NO_STORE });
  } catch (err) {
    console.error("[tech] jobs failed:", (err as Error).message);
    return NextResponse.json({ error: "Couldn't load your jobs from ServiceTitan. Try again in a minute." }, { status: 502, headers: NO_STORE });
  }
}
