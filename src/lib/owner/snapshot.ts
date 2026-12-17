// Reads the Google Ads + website traffic + form-lead snapshot that Claude's scheduled sync
// writes into the "owner-dashboard" Edge Config store (key: owner_snapshot).
// Env var: EDGE_CONFIG = https://edge-config.vercel.com/<id>?token=<read token>

export type AdsPeriod = { spend: number; clicks: number; impr: number; conv: number };
export type TrafficPeriod = { views: number; visitors: number };
export type MetaPeriod = { spend: number; impr: number; reach: number; clicks: number; calls: number };
export type PeriodKey = "today" | "d7" | "d30" | "mtd" | "lastMonth";

export type Snapshot = {
  v?: number;
  syncedAt: string | null;
  ads?: {
    periods?: Partial<Record<PeriodKey, AdsPeriod>>;
    campaigns?: { name: string; status: string; budget: number; spend: number; clicks: number; impr: number; conv: number }[];
    daily?: [string, number, number, number, number][]; // day, spend, clicks, impressions, conversions
    terms?: [string, number, number, number][]; // search term, clicks, spend, conversions
    error?: string | null;
  };
  meta?: {
    periods?: Partial<Record<PeriodKey, MetaPeriod>>;
    ads?: { name: string; spend: number; impr: number; clicks: number; calls: number }[];
    daily?: [string, number, number][]; // day, spend, calls
    error?: string | null;
  };
  traffic?: {
    periods?: Partial<Record<PeriodKey, TrafficPeriod>>;
    daily?: [string, number, number][]; // day, views, visitors
    pages?: [string, number][];
    referrers?: [string, number][];
    devices?: [string, number][];
    error?: string | null;
  };
  formLeads?: {
    rows?: { t: string; name?: string; phone?: string; email?: string; city?: string; service?: string; type?: string; source?: string; msg?: string }[];
    sheetUrl?: string;
    error?: string | null;
  };
};

export async function readSnapshot(): Promise<{ snapshot: Snapshot | null; error?: string }> {
  const conn = (process.env.EDGE_CONFIG ?? "").trim();
  if (!conn) return { snapshot: null, error: "Ads/traffic sync isn't connected yet." };
  let url: URL;
  try {
    url = new URL(conn);
  } catch {
    return { snapshot: null, error: "Ads/traffic sync connection is set up wrong." };
  }
  const token = url.searchParams.get("token") ?? "";
  const id = url.pathname.replace(/^\/+|\/+$/g, "");
  try {
    const res = await fetch(`https://edge-config.vercel.com/${id}/item/owner_snapshot?token=${encodeURIComponent(token)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (res.status === 404) return { snapshot: null, error: "No ads/traffic data synced yet." };
    if (!res.ok) return { snapshot: null, error: `Couldn't read ads/traffic data (${res.status}).` };
    const snapshot = (await res.json()) as Snapshot;
    if (!snapshot || !snapshot.syncedAt) return { snapshot: null, error: "No ads/traffic data synced yet." };
    return { snapshot };
  } catch {
    return { snapshot: null, error: "Couldn't reach the ads/traffic data right now." };
  }
}
