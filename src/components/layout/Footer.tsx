import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin, Clock, Zap, Star, Shield, Award, ExternalLink, Users } from "lucide-react";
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

export function Footer() {
  return (
    <footer className="bg-navy-950 border-t border-white/10 pb-16 lg:pb-0">
      {/* Emergency bar */}
      <div className="bg-electric-500 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-navy-900 font-bold">
            <Zap className="w-5 h-5" />
            <span>Electrical Emergency? Text or Call Us</span>
          </div>
          <a
            href={`tel:${COMPANY.phone}`}
            className="bg-navy-900 text-electric-500 font-bold px-6 py-1.5 rounded-full text-sm hover:bg-navy-800 transition-colors"
          >
            Call Now: {COMPANY.phone}
          </a>
        </div>
      </div>

      {/* Careers bar */}
      <div className="bg-navy-900 border-b border-white/10 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <Users className="w-5 h-5 text-electric-500 flex-shrink-0 hidden sm:block" />
            <div>
              <div className="text-white font-bold">Thinking about joining our team?</div>
              <div className="text-slate-400 text-sm">We&apos;re always glad to hear from people who take pride in good work.</div>
            </div>
          </div>
          <a
            href={APPLY_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center bg-electric-500/15 hover:bg-electric-500/25 border border-electric-500/50 hover:border-electric-500 text-electric-400 hover:text-electric-300 font-bold px-6 py-2 rounded-full text-sm transition-all whitespace-nowrap"
          >
            Apply Here
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-white rounded-xl p-1 flex-shrink-0">
                <Image src="/eb-logo-sm.png" alt="Early Birds Electric" width={200} height={217} className="w-full h-full object-contain" />
              </div>
              <div className="leading-none">
                <div className="font-black text-lg text-white">EARLY BIRDS</div>{" "}
                <div className="font-black text-lg text-electric-500 -mt-0.5">ELECTRIC</div>
              </div>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              Licensed Oklahoma electricians serving the OKC metro since 2013. We show up on time, do it right, and treat your home like our own.
            </p>
            {/* Trust badges */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Shield className="w-4 h-4 text-electric-500 flex-shrink-0" />
                <span>Licensed & Insured · {COMPANY.license}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Award className="w-4 h-4 text-electric-500 flex-shrink-0" />
                <span>BBB Rating: A+</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Star className="w-4 h-4 text-electric-500 flex-shrink-0 fill-electric-500" />
                <span>5.0 Stars on Google · 100% Recommend on Facebook</span>
              </div>
            </div>
            <a
              href={COMPANY.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              Follow on Facebook
            </a>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">Services</h3>
            <ul className="space-y-2">
              {SERVICES_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-electric-400 text-sm transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-electric-500">›</span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="font-bold text-white mt-8 mb-4 text-sm uppercase tracking-wider">Help &amp; Guides</h3>
            <ul className="space-y-2">
              {GUIDE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-electric-400 text-sm transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-electric-500">›</span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Service Areas */}
          <div>
            <h3 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">Service Areas</h3>
            <ul className="space-y-2">
              {AREA_LINKS.map((area) => (
                <li key={area.slug}>
                  <Link
                    href={`/service-areas/${area.slug}`}
                    className="text-slate-400 hover:text-electric-400 text-sm transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-electric-500">›</span>
                    {area.name}, OK
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">Contact Us</h3>
            <ul className="space-y-4">
              <li>
                <a href={`tel:${COMPANY.phone}`} className="flex items-start gap-3 group">
                  <Phone className="w-4 h-4 text-electric-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-sm text-slate-400 mb-0.5">Phone</div>
                    <div className="text-white font-semibold group-hover:text-electric-400 transition-colors">
                      {COMPANY.phone}
                    </div>
                  </div>
                </a>
              </li>
              <li>
                <a href={`mailto:${COMPANY.email}`} className="flex items-start gap-3 group">
                  <Mail className="w-4 h-4 text-electric-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-sm text-slate-400 mb-0.5">Email</div>
                    <div className="text-white text-sm group-hover:text-electric-400 transition-colors break-all">
                      {COMPANY.email}
                    </div>
                  </div>
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-electric-500 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-sm text-slate-400 mb-0.5">Location</div>
                  <div className="text-white text-sm">{COMPANY.address.full}</div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-electric-500 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-sm text-slate-400 mb-0.5">Hours</div>
                  <div className="text-white text-sm">{COMPANY.hours.weekdays}</div>
                  <div className="text-white text-sm">{COMPANY.hours.weekends}</div>
                  <div className="text-electric-400 text-sm font-medium">{COMPANY.hours.emergency}</div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="electric-divider my-10" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <p>© {new Date().getFullYear()} {COMPANY.legalName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/contact" className="hover:text-electric-400 transition-colors whitespace-nowrap">Contact</Link>
            <Link href="/quote" className="hover:text-electric-400 transition-colors whitespace-nowrap">Virtual Estimate</Link>
            <span className="whitespace-nowrap">{COMPANY.license}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
