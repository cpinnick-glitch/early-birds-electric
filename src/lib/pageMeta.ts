import type { Metadata } from "next";

const OG_IMAGE = { url: "/og-early-birds.jpg", width: 1200, height: 630, alt: "Early Birds Electric" };

/** Share tags for one page. Next.js replaces the whole openGraph object per page, so every page must set all of them. */
export function pageOg(title: string, description: string, path: string) {
  return {
    type: "website",
    locale: "en_US",
    siteName: "Early Birds Electric",
    title,
    description,
    url: path,
    images: [OG_IMAGE],
  } satisfies Metadata["openGraph"];
}
