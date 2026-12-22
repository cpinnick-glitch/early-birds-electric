import { NextResponse } from "next/server";
import sitemap from "@/app/sitemap";

// Runs once a day (see vercel.json). Tells Bing and other IndexNow search engines about pages
// whose sitemap date changed in the last two days. Does nothing when no page changed.
// The key is public on purpose: it has to match the file /public/<key>.txt.
const HOST = "earlybirdselectric.com";
const KEY = "bc993f96e5973c089d865c081a30751a";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const since = Date.now() - 2 * 24 * 3600_000;
  const urlList = sitemap()
    .filter((p) => p.lastModified && new Date(p.lastModified).getTime() >= since)
    .map((p) => p.url);
  if (!urlList.length) return NextResponse.json({ ok: true, submitted: 0 });

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, urlList }),
  });
  if (!res.ok) console.error("IndexNow refused the submission", res.status);
  return NextResponse.json({ ok: res.ok, status: res.status, submitted: urlList.length }, { status: res.ok ? 200 : 502 });
}
