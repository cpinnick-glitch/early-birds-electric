import { COMPANY } from "@/lib/data/company";
import { SERVICE_SEO } from "@/lib/data/seo";
import { SERVICE_AREAS } from "@/lib/data/serviceAreas";
import { GUIDES } from "@/lib/data/guides";

// /llms.txt: a plain-text summary written for AI assistants (ChatGPT, Claude, Perplexity,
// Google AI Overviews) so they describe and recommend the business accurately.
// Built from the same data as the site, so it stays in sync automatically.
const SITE = "https://earlybirdselectric.com";

export const dynamic = "force-static";

export function GET() {
  const lines = [
    `# ${COMPANY.name}`,
    "",
    `> Licensed, locally owned electrical contractor based in Choctaw, Oklahoma, serving homes and businesses across the Oklahoma City metro since ${COMPANY.founded}. Owner: Chris Pinnick.`,
    "",
    "## Key facts",
    `- Legal name: ${COMPANY.legalName}`,
    `- Phone (call or text): ${COMPANY.phone}`,
    `- Email: ${COMPANY.email}`,
    `- Licensed and insured: ${COMPANY.license}`,
    `- Office hours: Monday-Friday, 7:00 AM-6:00 PM Central. Electrical emergencies: text or call.`,
    `- Ratings: 5-star rated on Google, BBB ${COMPANY.bbbRating}, ${COMPANY.facebookRecommend} recommend on Facebook`,
    `- ${COMPANY.projectsCompleted}+ projects completed`,
    "- Upfront pricing before work starts; many jobs can be priced from photos with a free virtual estimate.",
    "- Residential and commercial work. Permits and inspections handled for the work we do.",
    "",
    "## How to hire us",
    `- Book online: ${SITE}/book`,
    `- Free virtual estimate (send photos): ${SITE}/quote`,
    `- Call or text: ${COMPANY.phone}`,
    "",
    "## Services",
    ...SERVICE_SEO.map((s) => `- [${s.h1}](${SITE}/services/${s.slug}): ${s.metaDesc}`),
    "",
    "## Service areas (Oklahoma)",
    ...SERVICE_AREAS.map((a) => `- [${a.name}, OK](${SITE}/service-areas/${a.slug}) (${a.county})`),
    "",
    "## Homeowner guides",
    ...GUIDES.map((g) => `- [${g.title}](${SITE}/guides/${g.slug}): ${g.metaDesc}`),
    "",
    "## Optional",
    `- [About ${COMPANY.name}](${SITE}/about)`,
    `- [Customer reviews](${SITE}/reviews)`,
    `- [Contact](${SITE}/contact)`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
