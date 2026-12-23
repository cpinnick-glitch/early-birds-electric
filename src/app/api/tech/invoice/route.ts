import { NextResponse, type NextRequest } from "next/server";
import { getTechSession } from "@/lib/tech/auth";
import { SaveError, getEstimateItems, getTechInvoice, noteInvoiceActivity, notePriceChanges, readInvoiceAfterSave, saveTechInvoice, techOwnsJob } from "@/lib/tech/servicetitan";
import type { SaveRequest } from "@/lib/tech/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const NO_STORE = { "Cache-Control": "no-store" };

function jobIdFrom(v: unknown): number {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : 0;
}

export async function GET(req: NextRequest) {
  const s = await getTechSession();
  if (!s) return NextResponse.json({ error: "signed-out" }, { status: 401, headers: NO_STORE });
  const jobId = jobIdFrom(req.nextUrl.searchParams.get("jobId"));
  if (!jobId) return NextResponse.json({ error: "Missing job." }, { status: 400, headers: NO_STORE });
  try {
    if (!(await techOwnsJob(s.stTechId, jobId))) {
      return NextResponse.json({ error: "This job isn't assigned to you." }, { status: 403, headers: NO_STORE });
    }
    const [invoice, estimateItems] = await Promise.all([getTechInvoice(jobId), getEstimateItems(jobId)]);
    if (!invoice) return NextResponse.json({ error: "This job doesn't have an invoice yet in ServiceTitan." }, { status: 404, headers: NO_STORE });
    return NextResponse.json({ invoice, estimateItems }, { headers: NO_STORE });
  } catch (err) {
    console.error("[tech] invoice read failed:", (err as Error).message);
    return NextResponse.json({ error: "Couldn't load the invoice from ServiceTitan. Try again in a minute." }, { status: 502, headers: NO_STORE });
  }
}

export async function POST(req: NextRequest) {
  const s = await getTechSession();
  if (!s) return NextResponse.json({ error: "signed-out" }, { status: 401, headers: NO_STORE });
  let body: SaveRequest;
  try {
    const raw = (await req.json()) as Partial<SaveRequest>;
    body = {
      jobId: jobIdFrom(raw.jobId),
      lines: Array.isArray(raw.lines)
        ? raw.lines.slice(0, 300).map((l) => ({
            itemId: l && Number.isInteger(l.itemId) ? Number(l.itemId) : null,
            skuId: Number(l?.skuId) || 0,
            quantity: Number(l?.quantity) || 0,
            price: Number(l?.price),
            priceReason: typeof l?.priceReason === "string" ? l.priceReason.slice(0, 300) : undefined,
          }))
        : [],
      removeItemIds: Array.isArray(raw.removeItemIds) ? raw.removeItemIds.map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 300) : [],
    };
  } catch {
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 400, headers: NO_STORE });
  }
  if (!body.jobId) return NextResponse.json({ error: "Missing job." }, { status: 400, headers: NO_STORE });
  try {
    if (!(await techOwnsJob(s.stTechId, body.jobId))) {
      return NextResponse.json({ error: "This job isn't assigned to you." }, { status: 403, headers: NO_STORE });
    }
    const { priceChanges, activity, expect } = await saveTechInvoice(body, { stTechId: s.stTechId, name: s.name });
    const [noted, , invoice] = await Promise.all([
      notePriceChanges(body.jobId, s.name, priceChanges),
      noteInvoiceActivity(body.jobId, s.name, activity),
      readInvoiceAfterSave(body.jobId, expect),
    ]);
    return NextResponse.json({ ok: true, invoice, priceChangesNoted: noted }, { headers: NO_STORE });
  } catch (err) {
    if (err instanceof SaveError) return NextResponse.json({ error: err.message }, { status: 400, headers: NO_STORE });
    console.error("[tech] invoice save failed:", (err as Error).message);
    return NextResponse.json(
      { error: "ServiceTitan didn't accept the changes. Nothing was lost on your screen. Try Save again, or call the office." },
      { status: 502, headers: NO_STORE },
    );
  }
}
