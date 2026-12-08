import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone, ArrowRight, CheckCircle2, MapPin, ChevronRight, ShieldCheck, Star, MessageSquare } from "lucide-react";
import { SERVICES } from "@/lib/data/services";
import { SERVICE_AREAS } from "@/lib/data/serviceAreas";
import { SERVICE_SEO, cityBySlug } from "@/lib/data/seo";
import { COMPANY } from "@/lib/data/company";
import { JsonLd, breadcrumbLd, faqLd, BUSINESS_REF, SITE_URL } from "@/components/seo/JsonLd";

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICE_AREAS.map((a) => ({ slug: a.slug }));
}

function getArea(slug: string) {
  const area = SERVICE_AREAS.find((a) => a.slug === slug);
  const city = cityBySlug(slug);
  return area && city ? { area, city } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const found = getArea(slug);
  if (!found) return {};
  const { area } = found;
  // The home page already uses "Electrician in Oklahoma City, OK", so give this page its own title.
  const title =
    area.slug === "oklahoma-city"
      ? "Oklahoma City Service Area | Local Licensed Electricians"
      : `Electrician in ${area.name}, OK`;
  const description = `Licensed electrician serving ${area.name}, OK: repairs, panel upgrades, rewiring, EV chargers and generators. Upfront pricing. Call ${COMPANY.phone}.`;
  return {
    title,
    description,
    alternates: { canonical: `/service-areas/${area.slug}` },
    openGraph: {
      title: `${title} | Early Birds Electric`,
      description,
      url: `/service-areas/${area.slug}`,
      images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
    },
  };
}

export default async function CityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = getArea(slug);
  if (!found) notFound();
  const { area, city } = found;
  const nearby = city.nearby.map((n) => SERVICE_AREAS.find((a) => a.slug === n)).filter(Boolean) as typeof SERVICE_AREAS;

  const faqs = [
    {
      q: `Do you serve ${area.name}, OK?`,
      a: `Yes. Early Birds Electric serves homes and businesses throughout ${area.name} and ${area.county}. We're based in Choctaw and work across the Oklahoma City metro every day.`,
    },
    {
      q: `Are you licensed to do electrical work in ${area.name}?`,
      a: `Yes. Early Birds Electric, LLC is a licensed Oklahoma electrical contractor (${COMPANY.license}) and fully insured. We pull permits and schedule inspections when the job requires them.`,
    },
    {
      q: `How do I get a price for electrical work in ${area.name}?`,
      a: `Text or call us at ${COMPANY.phone}, or send photos through our virtual estimate form. For many jobs we can give you an upfront price before we ever come out.`,
    },
    ...(city.localFaqs ?? []),
  ];

  const pageLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Electrician in ${area.name}, OK`,
    serviceType: "Electrician",
    url: `${SITE_URL}/service-areas/${area.slug}`,
    provider: BUSINESS_REF,
    areaServed: { "@type": "City", name: `${area.name}, OK` },
  };

  return (
    <>
      <JsonLd data={pageLd} />
      <JsonLd data={breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Service Areas", path: "/service-areas" },
        { name: `${area.name}, OK`, path: `/service-areas/${area.slug}` },
      ])} />
      <JsonLd data={faqLd(faqs)} />

      {/* Hero */}
      <section className="relative pt-24 pb-16 bg-gradient-to-b from-navy-950 to-navy-900 overflow-hidden electric-grid">
        <div className="absolute top-0 left-1/2 w-96 h-96 -translate-x-1/2 bg-electric-500/5 rounded-full blur-[100px]" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-1.5 text-sm text-slate-500 mb-6">
            <Link href="/" className="hover:text-electric-400">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/service-areas" className="hover:text-electric-400">Service Areas</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-300">{area.name}</span>
          </nav>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-6 leading-tight">
            Electrician in <span className="gradient-text">{area.name}, OK</span>
          </h1>
          <p className="text-slate-300 text-lg lg:text-xl max-w-3xl mx-auto mb-4 leading-relaxed">{city.intro}</p>
          <p className="text-slate-400 max-w-3xl mx-auto leading-relaxed">{area.description}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8 mb-8">
            <a href={`tel:${COMPANY.phone}`} className="inline-flex items-center justify-center gap-3 bg-electric-500 hover:bg-electric-400 text-black font-black text-lg h-14 px-8 rounded-2xl transition-all hover:shadow-lg hover:shadow-electric-500/15">
              <Phone className="w-5 h-5" />
              {COMPANY.phone}
            </a>
            <Link href="/quote" className="inline-flex items-center justify-center gap-3 bg-white/5 hover:bg-white/10 border border-white/20 text-white font-bold text-lg h-14 px-8 rounded-2xl transition-all">
              Get Virtual Estimate
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-slate-400">
            <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-electric-500" />Licensed & Insured</span>
            <span className="flex items-center gap-2"><Star className="w-4 h-4 text-electric-500" />5-Star Rated on Google</span>
            <span className="flex items-center gap-2"><MessageSquare className="w-4 h-4 text-electric-500" />Text or Call Us</span>
          </div>
        </div>
      </section>

      {city.local && (
        <section className="py-16 bg-navy-950">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-black text-white mb-6">{city.local.heading}</h2>
            {city.local.paras.map((p) => (
              <p key={p.slice(0, 24)} className="text-slate-300 text-lg leading-relaxed mb-4">{p}</p>
            ))}
          </div>
        </section>
      )}

      {/* Services in this city */}
      <section className="py-16 bg-navy-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black text-white text-center mb-3">Electrical Services in {area.name}</h2>
          <p className="text-slate-400 text-center max-w-2xl mx-auto mb-10">Every job is done by a licensed electrician, with an upfront price before work starts.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SERVICE_SEO.map((seo) => {
              const s = SERVICES.find((x) => x.id === seo.id)!;
              return (
                <Link key={seo.slug} href={`/services/${seo.slug}`} className="group bg-navy-800/60 border border-white/10 hover:border-electric-500/40 rounded-2xl p-6 transition-colors">
                  <h3 className="font-black text-white mb-2 group-hover:text-electric-400 transition-colors">{s.title} in {area.name}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-3">{s.shortDesc}</p>
                  <span className="inline-flex items-center gap-1.5 text-electric-500 text-sm font-bold">
                    Learn more <ArrowRight className="w-4 h-4" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why us */}
      <section className="py-16 bg-navy-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black text-white text-center mb-8">Why {area.name} Chooses Early Birds Electric</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              `Locally owned in Choctaw since ${COMPANY.founded}`,
              `Licensed & insured (${COMPANY.license})`,
              "5-star rating on Google & Facebook",
              "Upfront, flat-rate pricing on most repairs",
              "Permits and inspections handled for you",
              "Text or call us, whichever is easier",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3 bg-navy-800/60 border border-white/10 rounded-xl p-4 text-slate-300">
                <CheckCircle2 className="w-5 h-5 text-electric-500 flex-shrink-0 mt-0.5" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-navy-900">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black text-white text-center mb-8">{area.name} Electrician FAQs</h2>
          <div className="space-y-3">
            {faqs.map((f) => (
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

      {/* Nearby */}
      <section className="py-16 bg-navy-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-black text-white mb-6">Nearby Areas We Serve</h2>
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {nearby.map((a) => (
              <Link key={a.slug} href={`/service-areas/${a.slug}`} className="inline-flex items-center gap-1.5 text-sm text-slate-300 bg-white/5 hover:bg-electric-500/15 hover:text-electric-400 border border-white/10 rounded-full px-4 py-2 transition-colors">
                <MapPin className="w-3.5 h-3.5 text-electric-500" />
                Electrician in {a.name}
              </Link>
            ))}
            <Link href="/service-areas" className="inline-flex items-center gap-1.5 text-sm text-electric-400 border border-electric-500/40 rounded-full px-4 py-2">
              All service areas <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <a href={`tel:${COMPANY.phone}`} className="inline-flex items-center gap-3 bg-electric-500 hover:bg-electric-400 text-black font-black text-xl px-10 py-5 rounded-2xl transition-all hover:shadow-xl hover:shadow-electric-500/15">
            <Phone className="w-6 h-6" />
            {COMPANY.phone}
          </a>
        </div>
      </section>
    </>
  );
}
