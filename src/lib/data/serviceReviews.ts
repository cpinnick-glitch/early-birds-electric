import { REVIEWS, type Review } from "./reviews";

// Short, real Google review quotes for the top of each service page.
// Text stays word-for-word; long reviews are cut at a sentence end and marked with "…".
const PREFERRED: Record<string, string[]> = {
  "panel-upgrades": ["Adam A.", "Lindsay A.", "Elizabeth P."],
  "generator-installation": ["Elizabeth P.", "Adam A.", "Don P."],
  "generator-maintenance": ["Elizabeth P.", "Don P.", "Adam A."],
  "electrical-repairs": ["Lindsay A.", "Elizabeth P.", "Adam A."],
  "emergency-electrician": ["Elizabeth P.", "Lindsay A.", "Don P."],
};
const DEFAULT = ["Lindsay A.", "Adam A.", "Elizabeth P."];

function shorten(text: string, max = 170): string {
  if (text.length <= max) return text;
  const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [text];
  let out = "";
  for (const s of sentences) {
    if ((out + s).trim().length > max) break;
    out += s;
  }
  return out ? `${out.trim()} …` : text;
}

export function reviewsForService(slug: string): Pick<Review, "author" | "text">[] {
  const names = PREFERRED[slug] ?? DEFAULT;
  return names
    .map((n) => REVIEWS.find((r) => r.author === n))
    .filter((r): r is Review => Boolean(r))
    .map((r) => ({ author: r.author, text: shorten(r.text) }));
}
