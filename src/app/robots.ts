import type { MetadataRoute } from "next";

// AI assistants (ChatGPT, Claude, Perplexity, Google AI) are named explicitly so they can
// read and recommend the site. Private pages stay blocked for everyone.
const PRIVATE = ["/api/", "/owner", "/tech"];
const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_BOTS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: "https://earlybirdselectric.com/sitemap.xml",
    host: "https://earlybirdselectric.com",
  };
}
