import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/owner/auth";
import { resolveRange, type RangeKey } from "@/lib/owner/dates";
import { buildReport, type Report } from "@/lib/owner/reports";
import { readSnapshot, type Snapshot } from "@/lib/owner/snapshot";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const KEYS: RangeKey[] = ["today", "yesterday", "d7", "d30", "mtd", "lastMonth", "ytd", "custom"];
const CACHE_MS = 60_000;
const cache = new Map<string, { at: number; report: Report }>();

export type DashboardPayload = {
  user: string;
  report: Report;
  snapshot: Snapshot | null;
  snapshotError?: string;
  cachedSeconds: number;
};

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "signed-out" }, { status: 401, headers: { "Cache-Control": "no-store" } });

  const sp = req.nextUrl.searchParams;
  const rawKey = sp.get("range") as RangeKey | null;
  const key: RangeKey = rawKey && KEYS.includes(rawKey) ? rawKey : "d30";
  const range = resolveRange(key, new Date(), sp.get("from"), sp.get("to"));
  const cacheKey = `${range.start}|${range.end}`;
  const fresh = sp.get("refresh") === "1";

  let entry = cache.get(cacheKey);
  if (fresh || !entry || Date.now() - entry.at > CACHE_MS) {
    const report = await buildReport(range);
    entry = { at: Date.now(), report };
    cache.set(cacheKey, entry);
    if (cache.size > 50) cache.delete(cache.keys().next().value as string);
  }
  const snap = await readSnapshot();

  const payload: DashboardPayload = {
    user: session.name,
    report: entry.report,
    snapshot: snap.snapshot,
    snapshotError: snap.error,
    cachedSeconds: Math.round((Date.now() - entry.at) / 1000),
  };
  return NextResponse.json(payload, { headers: { "Cache-Control": "private, no-store" } });
}
