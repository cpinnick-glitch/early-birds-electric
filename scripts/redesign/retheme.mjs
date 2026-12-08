#!/usr/bin/env node
/**
 * Re-theme script for the Dec 2026 redesign (see DESIGN.md).
 *
 * Converts the old dark "neon on black" Tailwind classes on the public pages to the
 * new light truck-wrap theme: black ink on white, 3px outlines, lime accents.
 *
 *   node scripts/redesign/retheme.mjs            # rewrite files
 *   node scripts/redesign/retheme.mjs --dry-run  # only report what would change
 *
 * The private /owner dashboard is never touched. Safe to run twice: a second run
 * finds nothing left to change.
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("../../", import.meta.url).pathname;
const DRY = process.argv.includes("--dry-run");

// Public files whose styling still uses the old dark theme. Home sections, navbar
// and footer were rebuilt by hand, so they are not listed here.
const TARGETS = [
  "src/app/about", "src/app/book", "src/app/contact", "src/app/guides",
  "src/app/quote", "src/app/reviews", "src/app/service-areas", "src/app/services",
  "src/components/ui", "src/components/booking", "src/components/chat",
  "src/components/holiday/CouponPopup.tsx",
  "src/components/home/MeetTheCrew.tsx", "src/components/home/TrustBar.tsx",
];
const NEVER = [/\/owner\//];

// [pattern, replacement]. Patterns match one Tailwind class; variant prefixes like
// hover: or lg: are left as they are, because the match starts after the colon.
const RULES = [
  // text
  [/text-white(\/\d+)?/, (_, o) => `text-ink${o ?? ""}`],
  [/text-slate-(?:50|100|200)/, "text-ink"],
  [/text-slate-300/, "text-ink/85"],
  [/text-slate-400/, "text-ink/75"],
  [/text-slate-500/, "text-ink/65"],
  [/text-slate-600/, "text-ink/60"],
  [/placeholder-slate-\d+/, "placeholder:text-ink/45"],
  [/text-electric-\d+(?:\/\d+)?/, "text-lime-deep"],
  [/text-navy-\d+/, "text-ink"],
  [/text-red-(?:200|300|400)/, "text-red-700"],
  [/fill-electric-\d+/, "fill-beak"],
  // backgrounds
  [/bg-navy-950(?:\/\d+)?/, "bg-concrete"],
  [/bg-navy-900(?:\/\d+)?/, "bg-paper"],
  [/bg-navy-(?:800|700|600)(?:\/\d+)?/, "bg-concrete"],
  [/bg-grey-\d+(?:\/\d+)?/, "bg-concrete"],
  [/bg-white\/(?:3|5|8)/, "bg-ink/5"],
  [/bg-white\/10/, "bg-ink/10"],
  [/bg-white\/(?:15|20)/, "bg-ink/15"],
  [/from-navy-\d+(?:\/\d+)?/, "from-concrete"],
  [/via-navy-\d+(?:\/\d+)?/, "via-paper"],
  [/to-navy-\d+(?:\/\d+)?/, "to-paper"],
  // borders and rings
  [/border-white\/(?:5|8|10)/, "border-ink/15"],
  [/border-white\/(?:15|20|30)/, "border-ink/40"],
  [/border-white(?![\/\w-])/, "border-ink"],
  [/border-grey-\d+/, "border-ink/30"],
  [/border-electric-\d+(?:\/\d+)?/, "border-ink"],
  [/divide-white\/\d+/, "divide-ink/15"],
  [/ring-electric-\d+(?:\/\d+)?/, "ring-ink/30"],
  // glow effects and blur: removed (the "AI template" look, and slow on phones)
  [/shadow-electric-\d+\/\d+/, ""],
  [/shadow-black\/\d+/, ""],
  [/backdrop-blur(?:-\w+)?/, ""],
  // one big radius on everything reads as a template
  [/rounded-3xl/, "rounded-[14px]"],
  [/rounded-2xl/, "rounded-xl"],
];

// text-white stays white where it sits on a photo, a red button or a black box.
const KEEP_WHITE_ON = /bg-red-\d|bg-black|from-black|bg-ink|bg-gradient-to-t/;

function files(path) {
  const abs = join(ROOT, path);
  if (statSync(abs).isFile()) return [abs];
  return readdirSync(abs).flatMap((f) => files(join(path, f)));
}

function retheme(src) {
  let changes = 0;
  // Only touch class strings: className="…", className={`…`}, cn("…") args etc.
  const out = src.replace(/(["'`])((?:(?!\1)[^\n])*?)\1/g, (whole, q, body) => {
    if (!/(?:^|\s)(?:[\w:[\]-]+:)?(?:text|bg|border|from|via|to|ring|shadow|fill|divide|placeholder|rounded|backdrop)-/.test(body)) return whole;
    const keepWhite = KEEP_WHITE_ON.test(body);
    const tokens = body.split(/(\s+)/).map((tok) => {
      if (/^\s*$/.test(tok)) return tok;
      const i = tok.lastIndexOf(":");
      const prefix = tok.slice(0, i + 1);
      let core = tok.slice(i + 1);
      const bang = core.startsWith("!") ? "!" : "";
      if (bang) core = core.slice(1);
      if (keepWhite && /^text-white/.test(core)) return tok;
      for (const [re, rep] of RULES) {
        const full = new RegExp(`^${re.source}$`);
        if (full.test(core)) {
          const next = core.replace(full, rep);
          if (next !== core) changes++;
          return next ? prefix + bang + next : "";
        }
      }
      return tok;
    });
    let next = tokens.join("").replace(/ {2,}/g, " ");
    if (!/^\s/.test(body)) next = next.replace(/^\s+/, "");
    if (!/\s$/.test(body)) next = next.replace(/\s+$/, "");
    return q + next + q;
  });
  return { out, changes };
}

// Second pass: patterns, not single classes.
const STRUCTURE = [
  // Tracked-out ALL-CAPS "eyebrow" labels with little lines above headings: a template tell.
  [/[ \t]*<div className="inline-flex items-center gap-2 text-lime-deep text-sm font-bold uppercase tracking-widest[^"]*">\s*<div className="w-8 h-px bg-electric-500" \/>\s*[^<]+?\s*(?:<div className="w-8 h-px bg-electric-500" \/>\s*)?<\/div>\n/g, ""],
  // Lime buttons get the outlined, hard-shadow button look.
  [/(["`])([^"`\n]*?bg-electric-500 hover:bg-electric-400[^"`\n]*?)\1/g, (m, q, body) =>
    body.includes("border-[3px]") ? m
      : q + body.replace(/\brounded-(?:xl|lg|2xl)\b/, "rounded-full").replace(/\s*hover:shadow-\w+/g, "") + " border-[3px] border-ink shadow-[4px_4px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none" + q],
];

let total = 0;
for (const target of TARGETS) {
  for (const file of files(target)) {
    if (!/\.tsx?$/.test(file) || NEVER.some((re) => re.test(file))) continue;
    const src = readFileSync(file, "utf8");
    let { out, changes } = retheme(src);
    for (const [re, rep] of STRUCTURE) {
      out = out.replace(re, (...args) => {
        const next = typeof rep === "function" ? rep(...args) : rep;
        if (next !== args[0]) changes++;
        return next;
      });
    }
    if (!changes) continue;
    total += changes;
    console.log(`${DRY ? "would change" : "changed"} ${String(changes).padStart(3)} classes  ${relative(ROOT, file)}`);
    if (!DRY) writeFileSync(file, out);
  }
}
console.log(`${total} classes ${DRY ? "to change" : "changed"}.`);
