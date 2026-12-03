import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/owner"] },
    sitemap: "https://earlybirdselectric.com/sitemap.xml",
    host: "https://earlybirdselectric.com",
  };
}
