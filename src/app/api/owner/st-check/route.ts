import { NextResponse, type NextRequest } from "next/server";
import { timingSafeEqual, createHash } from "node:crypto";
import { getSession } from "@/lib/owner/auth";
import { checkServiceTitanAccess } from "@/lib/owner/reports";

export const dynamic = "force-dynamic";

// Shows which ServiceTitan areas the website is allowed to read. Returns only yes/no per area, never customer data.
// Signed-in dashboard users can open it; Claude can also check it with ?key=<OWNER_DIAG_SECRET>.
function keyOk(key: string | null): boolean {
  const secret = (process.env.OWNER_DIAG_SECRET ?? "").trim();
  if (!secret || !key) return false;
  const a = createHash("sha256").update(key).digest();
  const b = createHash("sha256").update(secret).digest();
  return timingSafeEqual(a, b);
}

export async function GET(req: NextRequest) {
  if (!(await getSession()) && !keyOk(req.nextUrl.searchParams.get("key"))) {
    return NextResponse.json({ error: "signed-out" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  const result = await checkServiceTitanAccess();
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
