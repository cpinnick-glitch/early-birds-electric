import type { Metadata } from "next";
import { pageOg } from "@/lib/pageMeta";
import Link from "next/link";
import { ArrowRight, ChevronRight, Phone } from "lucide-react";
import { GUIDES } from "@/lib/data/guides";
import { COMPANY } from "@/lib/data/company";
import { JsonLd, breadcrumbLd, SITE_URL } from "@/components/seo/JsonLd";

const DESCRIPTION =
  "Plain-English help for tripping breakers, dead outlets, flickering lights, generators, surge protection and panel upgrades from OKC electricians.";

export const metadata: Metadata = {
  title: "Home Electrical Help & Guides",
  description: DESCRIPTION,
  openGraph: pageOg("Home Electrical Help & Guides | Early Birds Electric", DESCRIPTION, "/guides"),
  alternates: { canonical: "/guides" },
};

const GROUPS: { title: string; slugs: string[] }[] = [
  { title: "Something's not working", slugs: ["breaker-keeps-tripping", "outlet-not-working", "gfci-outlet-keeps-tripping", "lights-flickering", "power-out-in-part-of-house", "burning-smell-from-outlet"] },
  { title: "Generators & storm prep", slugs: ["what-size-generator-do-i-need", "whole-house-generator-cost", "portable-generator-hookup", "generator-wont-start", "do-whole-house-surge-protectors-work"] },
  { title: "Upgrades", slugs: ["signs-you-need-a-new-electrical-panel", "home-ev-charger-installation"] },
];

export default function GuidesIndex() {
  const bySlug = new Map(GUIDES.map((g) => [g.slug, g]));
  const listed = new Set(GROUPS.flatMap((x) => x.slugs));
  const other = GUIDES.filter((g) => !listed.has(g.slug));
  const groups = other.length ? [...GROUPS, { title: "More guides", slugs: other.map((g) => g.slug) }] : GROUPS;

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Help & Guides", path: "/guides" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: GUIDES.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/guides/${g.slug}`, name: g.title })),
        }}
      />
      <section className="pt-24 pb-12 bg-gradient-to-b from-concrete to-paper electric-grid">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-1.5 text-sm text-ink/65 mb-6">
            <Link href="/" className="hover:text-lime-deep">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-ink/85">Help &amp; Guides</span>
          </nav>
          <h1 className="text-4xl sm:text-5xl font-black text-ink mb-5">Electrical Help &amp; Guides</h1>
          <p className="text-ink/85 text-lg max-w-2xl mx-auto">
            Straight answers from licensed Oklahoma electricians: what&apos;s causing the problem, what you can safely check yourself, and when to call.
          </p>
        </div>
      </section>
      <section className="py-12 bg-paper">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {groups.map((grp) => (
            <div key={grp.title}>
              <h2 className="text-2xl font-black text-ink mb-5">{grp.title}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {grp.slugs.map((s) => {
                  const g = bySlug.get(s);
                  if (!g) return null;
                  return (
                    <Link key={g.slug} href={`/guides/${g.slug}`} className="group block bg-concrete border border-ink/15 hover:border-ink rounded-xl p-6 transition-colors">
                      <h3 className="text-lg font-black text-ink mb-2 group-hover:text-lime-deep">{g.title}</h3>
                      <p className="text-sm text-ink/75 leading-relaxed mb-3">{g.intro[0]}</p>
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-lime-deep">
                        Read guide <ArrowRight className="w-4 h-4" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="py-14 bg-concrete text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-black text-ink mb-4">Rather Have Us Take a Look?</h2>
          <p className="text-ink/75 mb-8">Text or call Early Birds Electric anywhere in the Oklahoma City metro for an honest answer and an upfront price.</p>
          <a href={`tel:${COMPANY.phone}`} className="inline-flex items-center gap-3 bg-electric-500 hover:bg-electric-400 text-black font-black text-xl px-10 py-5 rounded-full transition-all border-[3px] border-ink shadow-[4px_4px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none">
            <Phone className="w-6 h-6" />
            {COMPANY.phone}
          </a>
        </div>
      </section>
    </>
  );
}
