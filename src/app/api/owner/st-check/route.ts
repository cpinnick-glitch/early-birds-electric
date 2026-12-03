import { NextResponse } from "next/server";
import { getSession } from "@/lib/owner/auth";
import { checkServiceTitanAccess } from "@/lib/owner/reports";

export const dynamic = "force-dynamic";

// Shows signed-in dashboard users which ServiceTitan areas the website is allowed to read.
// Returns only yes/no per area, never customer data.
export async function GET() {
  if (!(await getSession())) {
    return NextResponse.json({ error: "signed-out" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  const result = await checkServiceTitanAccess();
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
