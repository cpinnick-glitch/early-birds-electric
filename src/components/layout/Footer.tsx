import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin, Clock, MessageSquare, CalendarCheck, ArrowUpRight } from "lucide-react";
import { COMPANY } from "@/lib/data/company";

const APPLY_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSd3Uu5nVYmqx9lcQKTGAj8Uw5DcB0jvHZJBr9EqEhUC0G6auA/viewform?usp=header";

const GUIDE_LINKS = [
  { href: "/guides/breaker-keeps-tripping", label: "Breaker Keeps Tripping" },
  { href: "/guides/outlet-not-working", label: "Outlet Not Working" },
  { href: "/guides/what-size-generator-do-i-need", label: "What Size Generator?" },
  { href: "/guides/do-whole-house-surge-protectors-work", label: "Do Surge Protectors Work?" },
  { href: "/guides", label: "All Help & Guides" },
];

const SERVICES_LINKS = [
  { href: "/services/residential-electrician", label: "Residential Electrical" },
  { href: "/services/commercial-electrician", label: "Commercial Electrical" },
  { href: "/services/panel-upgrades", label: "Panel Upgrades" },
  { href: "/services/home-rewiring", label: "Rewiring" },
  { href: "/services/ev-charger-installation", label: "EV Charger Installation" },
  { href: "/services/generator-installation", label: "Generator Installation" },
  { href: "/services/emergency-electrician", label: "Emergency Electrician" },
];

const AREA_LINKS = [
  { name: "Oklahoma City", slug: "oklahoma-city" },
  { name: "Choctaw", slug: "choctaw" },
  { name: "Edmond", slug: "edmond" },
  { name: "Norman", slug: "norman" },
  { name: "Midwest City", slug: "midwest-city" },
  { name: "Yukon", slug: "yukon" },
  { name: "Moore", slug: "moore" },
  { name: "Jones", slug: "jones" },
  { name: "Harrah", slug: "harrah" },
];

const linkCls = "text-clay-soft hover:text-white transition-colors text-[0.95rem]";

export function Footer() {
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");
  return (
    <footer className="pb-16 lg:pb-0">
      {/* Evening: the last of the sky before the ground */}
      <div className="sky-evening relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -bottom-40 left-[8%] h-80 w-80 rounded-full sun-disc opacity-70"
          style={{ ["--sun-core" as string]: "#FFC170", ["--sun-edge" as string]: "#F0793F" }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 grid lg:grid-cols-[1.3fr_1fr] gap-10 items-end">
          <div>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-ink leading-[0.98]">
              Done for the day.
              <br />
              Up early tomorrow.
            </h2>
            <p className="mt-5 text-lg text-ink-2 max-w-xl">
              Book tonight and we&apos;ll confirm your time in the morning. Electrical emergency? Text or call us, weekends included.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 lg:justify-self-end">
            <Link
              href="/book"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-lime px-7 py-4 text-lg font-extrabold text-ink shadow-[0_12px_28px_-12px_rgba(59,112,18,0.8)] hover:bg-lime-hover transition-colors"
            >
              <CalendarCheck className="w-5 h-5" aria-hidden="true" />
              Book Online
            </Link>
            <a
              href={`sms:${digits}`}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/80 border border-ink/10 px-7 py-4 text-lg font-bold text-ink hover:bg-white transition-colors"
            >
              <MessageSquare className="w-5 h-5 text-lime-700" aria-hidden="true" />
              Text <span className="tabular">{COMPANY.phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* The ground */}
      <div className="red-dirt text-clay-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] gap-x-10 gap-y-12">
            <div>
              <Link href="/" className="inline-flex items-center gap-3 rounded-xl" aria-label="Early Birds Electric home">
                <span className="rounded-2xl bg-white p-1.5 shadow-[0_6px_16px_-8px_rgba(0,0,0,0.5)]">
                  <Image src="/eb-logo-sm.png" alt="" width={200} height={217} className="h-14 w-auto" />
                </span>
                <span className="flex flex-col leading-[0.95]">
                  <span className="font-display text-lg text-white">Early Birds</span>
                  <span className="font-display text-lg text-lime-hover">Electric</span>
                </span>
              </Link>
              <p className="mt-5 text-[0.95rem] leading-relaxed text-clay-soft max-w-sm">
                Licensed Oklahoma electricians serving the OKC metro since {COMPANY.founded}. We show up on time, do it right, and treat your home like our own.
              </p>
              <dl className="mt-6 grid grid-cols-3 gap-3 max-w-sm tabular">
                <div className="rounded-xl bg-white/8 px-3 py-2.5">
                  <dt className="text-[0.72rem] font-semibold text-clay-soft">Google</dt>
                  <dd className="text-lg font-extrabold text-white">{COMPANY.rating} ★</dd>
                </div>
                <div className="rounded-xl bg-white/8 px-3 py-2.5">
                  <dt className="text-[0.72rem] font-semibold text-clay-soft">BBB</dt>
                  <dd className="text-lg font-extrabold text-white">{COMPANY.bbbRating}</dd>
                </div>
                <div className="rounded-xl bg-white/8 px-3 py-2.5">
                  <dt className="text-[0.72rem] font-semibold text-clay-soft">Since</dt>
                  <dd className="text-lg font-extrabold text-white">{COMPANY.founded}</dd>
                </div>
              </dl>
              <a
                href={COMPANY.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 text-[0.95rem] font-semibold text-white hover:underline"
              >
                Follow on Facebook <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            <div>
              <h3 className="font-wide font-extrabold text-white mb-4">Services</h3>
              <ul className="space-y-2.5">
                {SERVICES_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkCls}>{link.label}</Link>
                  </li>
                ))}
              </ul>
              <h3 className="font-wide font-extrabold text-white mt-9 mb-4">Help &amp; Guides</h3>
              <ul className="space-y-2.5">
                {GUIDE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkCls}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-wide font-extrabold text-white mb-4">Service Areas</h3>
              <ul className="space-y-2.5">
                {AREA_LINKS.map((area) => (
                  <li key={area.slug}>
                    <Link href={`/service-areas/${area.slug}`} className={linkCls}>{area.name}, OK</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-wide font-extrabold text-white mb-4">Contact</h3>
              <ul className="space-y-4 text-[0.95rem]">
                <li>
                  <a href={`tel:${digits}`} className="flex items-start gap-3 group">
                    <Phone className="w-4 h-4 mt-1 flex-shrink-0 text-sun" aria-hidden="true" />
                    <span className="tabular text-lg font-extrabold text-white group-hover:underline">{COMPANY.phone}</span>
                  </a>
                </li>
                <li>
                  <a href={`mailto:${COMPANY.email}`} className="flex items-start gap-3 group">
                    <Mail className="w-4 h-4 mt-1 flex-shrink-0 text-sun" aria-hidden="true" />
                    <span className="break-all text-white group-hover:underline">{COMPANY.email}</span>
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 mt-1 flex-shrink-0 text-sun" aria-hidden="true" />
                  <span className="text-white">{COMPANY.address.full}</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="w-4 h-4 mt-1 flex-shrink-0 text-sun" aria-hidden="true" />
                  <span className="text-white">
                    {COMPANY.hours.weekdays}
                    <br />
                    {COMPANY.hours.weekends}
                    <br />
                    <span className="font-bold text-[#FFE3A3]">{COMPANY.hours.emergency}</span>
                  </span>
                </li>
              </ul>
              <div className="mt-7 rounded-2xl bg-clay-dark/60 p-4">
                <p className="font-bold text-white">Thinking about joining our team?</p>
                <p className="mt-1 text-sm text-clay-soft">We&apos;re always glad to hear from people who take pride in good work.</p>
                <a
                  href={APPLY_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-extrabold text-clay-dark hover:bg-clay-soft transition-colors"
                >
                  Apply Here <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Signed at the foot */}
          <div className="mt-14 pt-8 border-t border-white/15 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex items-center gap-4">
              <Image
                src="/owner-headshot.png"
                alt="Chris Pinnick"
                width={56}
                height={56}
                className="h-14 w-14 rounded-full object-cover ring-2 ring-white/30"
              />
              <p className="text-[0.95rem] leading-snug">
                <span className="block font-display text-lg text-white">Chris Pinnick</span>
                <span className="text-clay-soft">Founder &amp; owner · in electrical work since 2002 · Choctaw, OK</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-clay-soft">
              <span>© {new Date().getFullYear()} {COMPANY.legalName}</span>
              <span className="tabular">{COMPANY.license}</span>
              <Link href="/contact" className="hover:text-white">Contact</Link>
              <Link href="/quote" className="hover:text-white">Virtual Estimate</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
