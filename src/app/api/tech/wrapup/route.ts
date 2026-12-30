import { NextResponse, type NextRequest } from "next/server";
import { getTechSession } from "@/lib/tech/auth";
import { SaveError, saveWrapUp, techOwnsJob } from "@/lib/tech/servicetitan";
import type { WrapUpRequest } from "@/lib/tech/types";

export const dynamic = "force-dynamic";
export const maxDuration = 30;
const NO_STORE = { "Cache-Control": "no-store" };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: NO_STORE });

export async function POST(req: NextRequest) {
  const s = await getTechSession();
  if (!s) return fail("signed-out", 401);
  let body: WrapUpRequest;
  try {
    const raw = (await req.json()) as Partial<WrapUpRequest>;
    const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 300) : "");
    if (raw.time !== "on" && raw.time !== "long" && raw.time !== "short") return fail("Pick how long the job took.", 400);
    body = {
      jobId: Number(raw.jobId),
      done: Array.isArray(raw.done) ? raw.done.map(String).slice(0, 20) : [],
      time: raw.time,
      timeReason: text(raw.timeReason),
      zeroReason: text(raw.zeroReason),
    };
  } catch {
    return fail("Something went wrong. Try again.", 400);
  }
  if (!Number.isInteger(body.jobId) || body.jobId <= 0) return fail("Missing job.", 400);
  try {
    if (!(await techOwnsJob(s.stTechId, body.jobId))) return fail("This job isn't assigned to you.", 403);
    await saveWrapUp(body, s.name);
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  } catch (err) {
    if (err instanceof SaveError) return fail(err.message, 400);
    console.error("[tech] wrap-up failed:", (err as Error).message);
    return fail("That didn't send. Try again, or call the office.", 502);
  }
}
