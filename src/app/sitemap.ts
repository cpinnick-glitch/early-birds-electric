import type { MetadataRoute } from "next";
import { SERVICE_SEO } from "@/lib/data/seo";
import { SERVICE_AREAS } from "@/lib/data/serviceAreas";
import { GUIDES } from "@/lib/data/guides";

const BASE = "https://earlybirdselectric.com";

export default function sitemap(): MetadataRoute.Sitemap {
  // Bump this date only when page content actually changes, so Google trusts the dates.
  const now = new Date("2026-12-22");
  const main: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/services`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/service-areas`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/reviews`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    { url: `${BASE}/quote`, lastModified: now, changeFrequency: "yearly", priority: 0.7 },
    { url: `${BASE}/book`, lastModified: now, changeFrequency: "yearly", priority: 0.7 },
    { url: `${BASE}/guides`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
  const services = SERVICE_SEO.map((s) => ({
    url: `${BASE}/services/${s.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));
  const areas = SERVICE_AREAS.map((a) => ({
    url: `${BASE}/service-areas/${a.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));
  const guides = GUIDES.map((g) => ({
    url: `${BASE}/guides/${g.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  return [...main, ...services, ...areas, ...guides];
}
