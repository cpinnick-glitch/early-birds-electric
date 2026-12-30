import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { jpegSize } from "@/lib/jpeg";
import { stUpload } from "@/lib/servicetitan";
import { dayOf, hm } from "@/lib/clock/time";
import { getTechSession, type TechSession } from "@/lib/tech/auth";
import { techOwnsJob } from "@/lib/tech/servicetitan";

// Photos go straight to the ServiceTitan job. Nothing is saved on the website.
export const dynamic = "force-dynamic";
export const maxDuration = 60;
const NO_STORE = { "Cache-Control": "no-store" };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: NO_STORE });
const MAX_BYTES = 4_000_000;
const KINDS = ["before", "after", "other"];

export async function POST(req: NextRequest) {
  let s: TechSession | null;
  try {
    s = await getTechSession();
  } catch {
    return fail("The website is having trouble. Try again in a minute.", 502);
  }
  if (!s) return fail("signed-out", 401);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES + 100_000) return fail("That photo is too big.", 413);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("That photo didn't come through. Try again.", 400);
  }
  const jobId = Number(form.get("jobId"));
  const kind = String(form.get("kind") ?? "");
  const file = form.get("file");
  if (!Number.isInteger(jobId) || jobId <= 0 || !KINDS.includes(kind) || !(file instanceof Blob)) return fail("Something went wrong. Try again.", 400);
  if (file.size > MAX_BYTES) return fail("That photo is too big.", 413);
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!jpegSize(bytes)) return fail("That isn't a photo.", 400);
  try {
    if (!(await techOwnsJob(s.stTechId, jobId))) return fail("This job isn't assigned to you.", 403);
    const now = Date.now();
    const name = `${kind}-${dayOf(now)}-${hm(now).replace(":", "")}-${s.username}-${randomBytes(3).toString("hex")}.jpg`;
    await stUpload(`/forms/v2/tenant/{tenant}/jobs/${jobId}/attachments`, new Blob([new Uint8Array(bytes)], { type: "image/jpeg" }), name);
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  } catch (err) {
    console.error("[photos] upload failed:", (err as Error).message);
    return fail("ServiceTitan didn't take that photo. It's still on your screen. Try again, or add it in the ServiceTitan app.", 502);
  }
}
