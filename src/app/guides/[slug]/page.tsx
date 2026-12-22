import type { Metadata } from "next";
import { pageOg } from "@/lib/pageMeta";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone, ArrowRight, CheckCircle2, ChevronRight, AlertTriangle, MessageSquare, ShieldCheck, Star, Search } from "lucide-react";
import { GUIDES, guideBySlug } from "@/lib/data/guides";
import { SERVICE_SEO } from "@/lib/data/seo";
import { SERVICES } from "@/lib/data/services";
import { COMPANY } from "@/lib/data/company";
import { QuickQuoteForm } from "@/components/ui/QuickQuoteForm";
import { JsonLd, breadcrumbLd, faqLd, BUSINESS_REF, SITE_URL } from "@/components/seo/JsonLd";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = guideBySlug(slug);
  if (!g) return {};
  return {
    title: { absolute: g.metaTitle },
    description: g.metaDesc,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: {
      ...pageOg(g.metaTitle, g.metaDesc, `/guides/${g.slug}`),
      type: "article",
      publishedTime: g.published,
      modifiedTime: g.updated,
    },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = guideBySlug(slug);
  if (!g) notFound();
  const serviceSeo = SERVICE_SEO.find((s) => s.slug === g.service);
  const serviceTitle = SERVICES.find((s) => s.id === serviceSeo?.id)?.title ?? "Electrical Service";
  const related = g.related.map((r) => guideBySlug(r)).filter(Boolean) as typeof GUIDES;

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    description: g.metaDesc,
    url: `${SITE_URL}/guides/${g.slug}`,
    mainEntityOfPage: `${SITE_URL}/guides/${g.slug}`,
    image: `${SITE_URL}/og-early-birds.jpg`,
    author: BUSINESS_REF,
    publisher: BUSINESS_REF,
    datePublished: g.published,
    dateModified: g.updated,
    about: g.searches.map((name) => ({ "@type": "Thing", name })),
  };

  return (
    <>
      <JsonLd data={articleLd} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Help & Guides", path: "/guides" },
          { name: g.title, path: `/guides/${g.slug}` },
        ])}
      />
      <JsonLd data={faqLd(g.faqs)} />

      {/* Hero */}
      <section className="relative pt-24 pb-14 bg-gradient-to-b from-concrete to-paper overflow-hidden electric-grid">
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-ink/65 mb-6">
            <Link href="/" className="hover:text-lime-deep">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/guides" className="hover:text-lime-deep">Help &amp; Guides</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-ink/85">{g.title}</span>
          </nav>
          <h1 className="text-3xl sm:text-5xl font-black text-ink mb-6 leading-tight">{g.title}</h1>
          {g.intro.map((p) => (
            <p key={p.slice(0, 24)} className="text-ink/85 text-lg leading-relaxed mb-4">{p}</p>
          ))}
          <div className="flex flex-col sm:flex-row gap-3 mt-8">
            <a href={`tel:${COMPANY.phone}`} className="inline-flex items-center justify-center gap-3 bg-electric-500 hover:bg-electric-400 text-black font-black text-lg h-14 px-8 rounded-full transition-all border-[3px] border-ink shadow-[4px_4px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none">
              <Phone className="w-5 h-5" />
              Text or Call {COMPANY.phone}
            </a>
            <a href="#quote" className="inline-flex items-center justify-center gap-2 bg-ink/5 hover:bg-ink/10 border border-ink/40 text-ink font-bold text-lg h-14 px-8 rounded-xl transition-all">
              Get a Quote <ArrowRight className="w-5 h-5" />
            </a>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/75 mt-6">
            <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-lime-deep" />Licensed &amp; Insured</span>
            <span className="flex items-center gap-2"><Star className="w-4 h-4 text-lime-deep" />5-Star Rated on Google</span>
            <span className="flex items-center gap-2"><MessageSquare className="w-4 h-4 text-lime-deep" />Text or Call Us</span>
          </div>
        </div>
      </section>

      {/* Article */}
      <article className="py-14 bg-paper">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {g.safety && (
            <div className="flex items-start gap-3 rounded-xl border border-yellow-500/40 bg-yellow-500/10 p-5 text-yellow-100">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-yellow-400" aria-label="Safety" />
              <p className="leading-relaxed"><span className="font-bold">Safety first: </span>{g.safety}</p>
            </div>
          )}

          {g.sections.map((s) => (
            <section key={s.h2}>
              <h2 className="text-2xl sm:text-3xl font-black text-ink mb-4">{s.h2}</h2>
              {s.paras?.map((p) => (
                <p key={p.slice(0, 24)} className="text-ink/85 text-lg leading-relaxed mb-4">{p}</p>
              ))}
              {s.bullets && (
                <ul className="space-y-3">
                  {s.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-3 text-ink/85 text-lg leading-relaxed">
                      <CheckCircle2 className="w-5 h-5 text-lime-deep flex-shrink-0 mt-1" />
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section className="rounded-xl border border-ink bg-concrete p-6 sm:p-8">
            <h2 className="text-2xl font-black text-ink mb-4">When to call an electrician</h2>
            <ul className="space-y-3 mb-6">
              {g.callWhen.map((c) => (
                <li key={c} className="flex items-start gap-3 text-ink">
                  <ArrowRight className="w-5 h-5 text-lime-deep flex-shrink-0 mt-0.5" />
                  {c}
                </li>
              ))}
            </ul>
            <p className="text-ink/85">
              Early Birds Electric is a licensed electrical contractor based in Choctaw, serving the Oklahoma City metro since 2013. Text or call{" "}
              <a href={`tel:${COMPANY.phone}`} className="font-bold text-lime-deep hover:underline">{COMPANY.phone}</a>{" "}
              or see our{" "}
              <Link href={`/services/${g.service}`} className="font-bold text-lime-deep hover:underline">{serviceTitle.toLowerCase()}</Link>{" "}
              page.
            </p>
          </section>
        </div>
      </article>

      {/* Quote */}
      <section id="quote" className="scroll-mt-24 py-14 bg-concrete">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-concrete border border-ink rounded-[14px] p-6 sm:p-8">
            <h2 className="text-2xl sm:text-3xl font-black text-ink mb-2 text-center">Get Help From a Licensed Electrician</h2>
            <p className="text-ink/75 text-center mb-6">Tell us what&apos;s going on and we&apos;ll text or call you back with next steps and an upfront price.</p>
            <QuickQuoteForm service={g.quoteService} />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 bg-paper">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black text-ink text-center mb-8">Common Questions</h2>
          <div className="space-y-3">
            {g.faqs.map((f) => (
              <details key={f.q} className="group bg-concrete border border-ink/15 rounded-xl p-6 open:border-ink">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-bold text-ink">
                  <h3 className="text-base">{f.q}</h3>
                  <ChevronRight className="w-5 h-5 text-lime-deep flex-shrink-0 transition-transform group-open:rotate-90" />
                </summary>
                <p className="text-ink/85 leading-relaxed mt-4">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Related + searches */}
      <section className="py-14 bg-concrete">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <h2 className="text-2xl font-black text-ink mb-5">Related Guides</h2>
            <div className="space-y-3">
              {related.map((r) => (
                <Link key={r.slug} href={`/guides/${r.slug}`} className="flex items-center justify-between gap-3 bg-concrete border border-ink/15 hover:border-ink rounded-xl px-5 py-4 text-ink font-bold transition-colors">
                  {r.title}
                  <ArrowRight className="w-4 h-4 text-lime-deep flex-shrink-0" />
                </Link>
              ))}
              <Link href={`/services/${g.service}`} className="flex items-center justify-between gap-3 bg-electric-500/10 border border-ink rounded-xl px-5 py-4 text-lime-deep font-bold">
                {serviceTitle} in Oklahoma City
                <ArrowRight className="w-4 h-4 flex-shrink-0" />
              </Link>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-black text-ink mb-5">People Also Search For</h2>
            <ul className="flex flex-wrap gap-2">
              {g.searches.map((s) => (
                <li key={s} className="inline-flex items-center gap-1.5 text-sm text-ink/85 bg-ink/5 border border-ink/15 rounded-full px-4 py-2">
                  <Search className="w-3.5 h-3.5 text-lime-deep" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
