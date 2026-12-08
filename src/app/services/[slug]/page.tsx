import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Phone, ArrowRight, CheckCircle2, MapPin, ChevronRight, ShieldCheck, Star, MessageSquare } from "lucide-react";
import { SERVICES } from "@/lib/data/services";
import { SERVICE_AREAS } from "@/lib/data/serviceAreas";
import { SERVICE_SEO, serviceBySlug } from "@/lib/data/seo";
import { guidesForService } from "@/lib/data/guides";
import { COMPANY } from "@/lib/data/company";
import { QuickQuoteForm } from "@/components/ui/QuickQuoteForm";
import { JsonLd, breadcrumbLd, faqLd, BUSINESS_REF, SITE_URL } from "@/components/seo/JsonLd";

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICE_SEO.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const seo = serviceBySlug(slug);
  if (!seo) return {};
  return {
    title: seo.metaTitle,
    description: seo.metaDesc,
    alternates: { canonical: `/services/${seo.slug}` },
    openGraph: {
      title: `${seo.metaTitle} | Early Birds Electric`,
      description: seo.metaDesc,
      url: `/services/${seo.slug}`,
      images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
    },
  };
}

const STEPS = [
  { title: "Text, call or send photos", body: "Tell us what's going on. For many jobs we can give you a price from photos through our virtual estimate." },
  { title: "Upfront price", body: "You get a clear price before any work starts. No surprises on the invoice." },
  { title: "Done right, to code", body: "A licensed electrician does the work, pulls permits when required, and cleans up before leaving." },
];

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const seo = serviceBySlug(slug);
  if (!seo) notFound();
  const service = SERVICES.find((s) => s.id === seo.id)!;
  const related = seo.related.map((r) => SERVICE_SEO.find((s) => s.slug === r)).filter(Boolean) as typeof SERVICE_SEO;
  const relatedTitle = (id: string) => SERVICES.find((s) => s.id === id)?.title ?? "";
  const guides = guidesForService(seo.slug);

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    serviceType: seo.keyword,
    description: seo.metaDesc,
    url: `${SITE_URL}/services/${seo.slug}`,
    provider: BUSINESS_REF,
    areaServed: SERVICE_AREAS.map((a) => ({ "@type": "City", name: `${a.name}, OK` })),
  };

  return (
    <>
      <JsonLd data={serviceLd} />
      <JsonLd data={breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: service.title, path: `/services/${seo.slug}` },
      ])} />
      <JsonLd data={faqLd(seo.faqs)} />

      {/* Hero */}
      <section className="relative pt-24 pb-16 bg-gradient-to-b from-navy-950 to-navy-900 overflow-hidden electric-grid">
        <div className="absolute top-0 right-0 w-96 h-96 bg-electric-500/5 rounded-full blur-[80px]" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-1.5 text-sm text-slate-500 mb-6">
            <Link href="/" className="hover:text-electric-400">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/services" className="hover:text-electric-400">Services</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-300">{service.title}</span>
          </nav>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-6 leading-tight">{seo.h1}</h1>
          {seo.intro.map((p) => (
            <p key={p.slice(0, 20)} className="text-slate-300 text-lg lg:text-xl max-w-3xl mx-auto mb-4 leading-relaxed">{p}</p>
          ))}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8 mb-8">
            <a href={`tel:${COMPANY.phone}`} className="inline-flex items-center justify-center gap-3 bg-electric-500 hover:bg-electric-400 text-black font-black text-lg h-14 px-8 rounded-2xl transition-all hover:shadow-lg hover:shadow-electric-500/15">
              <Phone className="w-5 h-5" />
              {COMPANY.phone}
            </a>
            <a href="#quote" className="inline-flex items-center justify-center gap-3 bg-white/5 hover:bg-white/10 border border-white/20 text-white font-bold text-lg h-14 px-8 rounded-2xl transition-all">
              Get a Quote
              <ArrowRight className="w-5 h-5" />
            </a>
          </div>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-slate-400">
            <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-electric-500" />Licensed & Insured</span>
            <span className="flex items-center gap-2"><Star className="w-4 h-4 text-electric-500" />5-Star Rated on Google</span>
            <span className="flex items-center gap-2"><MessageSquare className="w-4 h-4 text-electric-500" />Text or Call Us</span>
          </div>
        </div>
      </section>

      {/* Quick quote form */}
      <section id="quote" className="scroll-mt-24 py-16 bg-navy-950">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-navy-800/60 border border-electric-500/30 rounded-3xl p-6 sm:p-8">
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-2 text-center">Get a Quote for {service.title}</h2>
            <p className="text-slate-400 text-center mb-6">Tell us what you need and we&apos;ll text or call you back with next steps.</p>
            <QuickQuoteForm service={service.title} />
          </div>
        </div>
      </section>

      {/* Signs + included */}
      <section className="py-16 bg-navy-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-navy-800/60 border border-white/10 rounded-2xl p-8">
            <h2 className="text-2xl font-black text-white mb-6">{seo.signsTitle}</h2>
            <ul className="space-y-3">
              {seo.signs.map((s) => (
                <li key={s} className="flex items-start gap-3 text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-electric-500 flex-shrink-0 mt-0.5" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-navy-800/60 border border-white/10 rounded-2xl p-8">
            <h2 className="text-2xl font-black text-white mb-4">{service.title} from Early Birds Electric</h2>
            <p className="text-slate-300 leading-relaxed mb-6">{service.fullDesc}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {service.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-electric-500 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {seo.photo && (
        <section className="pb-16 bg-navy-900">
          <figure className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative aspect-[4/3] sm:aspect-[16/9] overflow-hidden rounded-3xl border border-white/10">
              <Image
                src={seo.photo.src}
                alt={seo.photo.alt}
                fill
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-cover"
              />
            </div>
            <figcaption className="text-center text-sm text-slate-400 mt-3">{seo.photo.caption}</figcaption>
          </figure>
        </section>
      )}

      {/* How it works */}
      <section className="py-16 bg-navy-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black text-white text-center mb-10">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((step, i) => (
              <div key={step.title} className="bg-navy-800/60 border border-white/10 rounded-2xl p-6">
                <div className="w-10 h-10 rounded-xl bg-electric-500 text-black font-black flex items-center justify-center mb-4">{i + 1}</div>
                <h3 className="text-lg font-black text-white mb-2">{step.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-navy-900">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black text-white text-center mb-8">{service.title} FAQs</h2>
          <div className="space-y-3">
            {seo.faqs.map((f) => (
              <details key={f.q} className="group bg-navy-800/60 border border-white/10 rounded-2xl p-6 open:border-electric-500/40">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-bold text-white">
                  <h3 className="text-base">{f.q}</h3>
                  <ChevronRight className="w-5 h-5 text-electric-500 flex-shrink-0 transition-transform group-open:rotate-90" />
                </summary>
                <p className="text-slate-300 leading-relaxed mt-4">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Areas + related */}
      <section className="py-16 bg-navy-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <h2 className="text-2xl font-black text-white mb-6">{service.title} Near You</h2>
            <div className="flex flex-wrap gap-2">
              {SERVICE_AREAS.map((a) => (
                <Link key={a.slug} href={`/service-areas/${a.slug}`} className="inline-flex items-center gap-1.5 text-sm text-slate-300 bg-white/5 hover:bg-electric-500/15 hover:text-electric-400 border border-white/10 rounded-full px-4 py-2 transition-colors">
                  <MapPin className="w-3.5 h-3.5 text-electric-500" />
                  {a.name}, OK
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-black text-white mb-6">Related Services</h2>
            <div className="space-y-3">
              {related.map((r) => (
                <Link key={r.slug} href={`/services/${r.slug}`} className="flex items-center justify-between bg-navy-800/60 border border-white/10 hover:border-electric-500/40 rounded-xl px-5 py-4 text-white font-bold transition-colors">
                  {relatedTitle(r.id)}
                  <ArrowRight className="w-4 h-4 text-electric-500" />
                </Link>
              ))}
            </div>
            {guides.length > 0 && (
              <>
                <h2 className="text-2xl font-black text-white mt-10 mb-6">Helpful Guides</h2>
                <div className="space-y-3">
                  {guides.map((g) => (
                    <Link key={g.slug} href={`/guides/${g.slug}`} className="flex items-center justify-between gap-3 bg-navy-800/60 border border-white/10 hover:border-electric-500/40 rounded-xl px-5 py-4 text-slate-200 font-semibold transition-colors">
                      {g.title}
                      <ArrowRight className="w-4 h-4 text-electric-500 flex-shrink-0" />
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 bg-navy-900 text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-black text-white mb-4">Ready to Get Started?</h2>
          <p className="text-slate-400 mb-8">Text or call Early Birds Electric anywhere in the Oklahoma City metro for an honest answer and an upfront price.</p>
          <a href={`tel:${COMPANY.phone}`} className="inline-flex items-center gap-3 bg-electric-500 hover:bg-electric-400 text-black font-black text-xl px-10 py-5 rounded-2xl transition-all hover:shadow-xl hover:shadow-electric-500/15">
            <Phone className="w-6 h-6" />
            {COMPANY.phone}
          </a>
        </div>
      </section>
    </>
  );
}
