import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { jpegSize } from "@/lib/jpeg";
import { stUpload } from "@/lib/servicetitan";
import { dayOf, hm } from "@/lib/clock/time";
import { getTechSession, type TechSession } from "@/lib/tech/auth";
import { addJobNote, getTechInvoice, techOwnsJob } from "@/lib/tech/servicetitan";

// The signed page goes straight to the ServiceTitan job, with an office note. Nothing is saved on the website.
export const dynamic = "force-dynamic";
export const maxDuration = 60;
const NO_STORE = { "Cache-Control": "no-store" };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: NO_STORE });
const MAX_BYTES = 2_000_000;

export async function POST(req: NextRequest) {
  let s: TechSession | null;
  try {
    s = await getTechSession();
  } catch {
    return fail("The website is having trouble. Try again in a minute.", 502);
  }
  if (!s) return fail("signed-out", 401);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES + 100_000) return fail("Something went wrong. Clear it and sign again.", 413);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("That didn't come through. Try again.", 400);
  }
  const jobId = Number(form.get("jobId"));
  const field = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" ? v : "";
  };
  const signer = field("name").replace(/\p{Cf}/gu, "").replace(/\s+/g, " ").trim().slice(0, 80);
  const total = field("total") === "" ? NaN : Number(field("total"));
  const file = form.get("file");
  if (!Number.isInteger(jobId) || jobId <= 0 || !Number.isFinite(total) || !(file instanceof Blob) || file.size > MAX_BYTES) return fail("Something went wrong. Try again.", 400);
  if ((signer.match(/\p{L}/gu) ?? []).length < 2) return fail("Type the customer's name.", 400);
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!jpegSize(bytes)) return fail("Something went wrong. Clear it and sign again.", 400);
  try {
    if (!(await techOwnsJob(s.stTechId, jobId))) return fail("This job isn't assigned to you.", 403);
    const inv = await getTechInvoice(jobId);
    if (!inv) return fail("This job doesn't have an invoice yet.", 409);
    if (Math.abs(inv.total - total) > 0.005) return fail("The invoice changed since this page loaded. Reload, show the customer the new total and have them sign again.", 409);
    const now = Date.now();
    const name = `signature-${dayOf(now)}-${hm(now).replace(":", "")}-${randomBytes(3).toString("hex")}.jpg`;
    await stUpload(`/forms/v2/tenant/{tenant}/jobs/${jobId}/attachments`, new Blob([new Uint8Array(bytes)], { type: "image/jpeg" }), name);
    const noted = await addJobNote(jobId, `CUSTOMER SIGNED: ${signer} signed for $${inv.total.toFixed(2)} before tax. Collected by ${s.name} on the tech page. File: ${name}`);
    return NextResponse.json({ ok: true, noted }, { headers: NO_STORE });
  } catch (err) {
    console.error("[signature] failed:", (err as Error).message);
    return fail("ServiceTitan didn't take the signature. Try again, or get it in the ServiceTitan app.", 502);
  }
}
