import Link from "next/link";
import Image from "next/image";
import { Phone, MessageSquare } from "lucide-react";
import { COMPANY } from "@/lib/data/company";
import { SERVICE_AREAS } from "@/lib/data/serviceAreas";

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


export function Footer() {
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");
  const colHead = "font-display uppercase font-extrabold text-2xl text-lime mb-3";
  const linkCls = "text-paper/80 hover:text-paper hover:underline underline-offset-4";
  return (
    // pb-24 below lg clears the sticky Call / Text / Book bar
    <footer className="bg-ink text-paper pb-24 lg:pb-0">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-16 sm:pt-20">
        <div className="grid lg:grid-cols-12 gap-10 pb-12 border-b-2 border-paper/20">
          <div className="lg:col-span-7 flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-8">
            <Image
              src="/eb-logo-sticker.png"
              alt="Early Birds Electric logo"
              width={673}
              height={728}
              sizes="160px"
              className="w-32 sm:w-40 h-auto -rotate-6 flex-shrink-0"
            />
            <div>
              <p className="font-display uppercase font-extrabold text-5xl sm:text-6xl leading-[0.9]">Need an electrician?</p>
              <a href={`tel:${digits}`} className="mt-2 block font-display font-extrabold text-5xl sm:text-6xl text-lime hover:text-paper leading-none whitespace-nowrap">
                {COMPANY.phone}
              </a>
            </div>
          </div>
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end lg:items-center gap-3">
            <a href={`tel:${digits}`} className="btn btn-lime"><Phone className="w-5 h-5" aria-hidden="true" /> Call</a>
            <a href={`sms:${digits}`} className="btn btn-paper"><MessageSquare className="w-5 h-5" aria-hidden="true" /> Text</a>
            <Link href="/book" className="btn btn-paper">Book online</Link>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10 py-12">
          <div>
            <h2 className={colHead}>Services</h2>
            <ul className="space-y-2">
              {SERVICES_LINKS.map((l) => (
                <li key={l.href}><Link href={l.href} className={linkCls}>{l.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={colHead}>Help &amp; guides</h2>
            <ul className="space-y-2">
              {GUIDE_LINKS.map((l) => (
                <li key={l.href}><Link href={l.href} className={linkCls}>{l.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={colHead}>Service areas</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
              {SERVICE_AREAS.map((a) => (
                <li key={a.slug}><Link href={`/service-areas/${a.slug}`} className={linkCls}>{a.name}, OK</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={colHead}>Contact</h2>
            <ul className="space-y-3 text-paper/80">
              <li><a href={`mailto:${COMPANY.email}`} className={`${linkCls} break-all`}>{COMPANY.email}</a></li>
              <li>{COMPANY.address.full}</li>
              <li>
                {COMPANY.hours.weekdays}
                <br />
                {COMPANY.hours.weekends}
              </li>
              <li>
                <a href={COMPANY.social.facebook} target="_blank" rel="noopener noreferrer" className={linkCls}>Facebook</a>
              </li>
              <li>
                <Link href="/privacy" className={linkCls}>Privacy Policy</Link>
              </li>
              <li>
                <Link href="/tech" prefetch={false} className={linkCls}>Tech Login</Link>
              </li>
              <li>
                <Link href="/owner" prefetch={false} className={linkCls}>Owner Login</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="rounded-[14px] border-2 border-paper/30 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p>
            <span className="font-bold">Want to join the crew?</span>{" "}
            <span className="text-paper/80">We&apos;re always glad to hear from people who take pride in good work.</span>
          </p>
          <a href={APPLY_FORM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-lime !min-h-11 self-start sm:self-auto">
            Apply
          </a>
        </div>

        <div className="py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-paper/70">
          <p>© {new Date().getFullYear()} {COMPANY.legalName}</p>
          <p>Licensed &amp; insured. {COMPANY.license}. BBB A+.</p>
        </div>
      </div>
    </footer>
  );
}
