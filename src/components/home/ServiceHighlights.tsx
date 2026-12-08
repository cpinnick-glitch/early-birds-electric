"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type FeaturedService = {
  title: string;
  desc: string;
  href: string;
  image: string;
  alt: string;
  remote?: boolean;
};

const FEATURED_SERVICES: FeaturedService[] = [
  {
    title: "Panel Upgrades",
    desc: "200-amp service upgrades and replacements for outdated panels.",
    href: "/services/panel-upgrades",
    image: "/jobs/panel-upgrade-labeled.jpg",
    alt: "A new electrical panel installed and labeled by Early Birds Electric",
  },
  {
    title: "Whole-Home Surge Protection",
    desc: "One surge protector at your panel guards your HVAC, appliances and electronics from storm and outage surges.",
    href: "/services/surge-protection",
    image: "/jobs/commercial-panels.jpg",
    alt: "Electrical panels wired by Early Birds Electric",
  },
  {
    title: "Generator Tune-Ups",
    desc: "Make sure your standby generator actually starts this winter. Service and repairs for most brands.",
    href: "/services/generator-maintenance",
    image: "/jobs/generator-install.jpg",
    alt: "A standby generator installed by Early Birds Electric",
  },
  {
    title: "Generator Hookup",
    desc: "We install and wire standby generators for the outages Oklahoma storms bring.",
    href: "/services/generator-installation",
    image: "/jobs/generator-install.jpg",
    alt: "A standby generator installed by Early Birds Electric",
  },
  {
    title: "Emergency Service",
    desc: "Lost power, a sparking outlet, or a breaker that won't reset? Text or call us, weekends included.",
    href: "/services/emergency-electrician",
    image: "https://images.unsplash.com/photo-1607631697491-61972eecf928?w=900&q=75&auto=format&fit=crop",
    alt: "An electrician checking wiring with a tester",
    remote: true,
  },
  {
    title: "Home Rewiring",
    desc: "Full rewires for older homes. Knob-and-tube and aluminum wiring replaced safely.",
    href: "/services/home-rewiring",
    image: "/jobs/home-rewiring-box.jpg",
    alt: "New wiring in a home being rewired by Early Birds Electric",
  },
  {
    title: "EV Charger Install",
    desc: "Level 2 EV charging stations wired and permitted. Charge your car overnight at home.",
    href: "/services/ev-charger-installation",
    image: "https://images.unsplash.com/photo-1672149165274-5991710f3881?w=900&q=75&auto=format&fit=crop",
    alt: "An electric car plugged into a home charger",
    remote: true,
  },
  {
    title: "New Construction",
    desc: "Full electrical rough-in and finish work for new homes and additions. We coordinate with your builder start to finish.",
    href: "/services/new-construction-wiring",
    image: "/jobs/new-construction-rough-in.jpg",
    alt: "Electrical rough-in wiring in a new home under construction",
  },
  {
    title: "Commercial Electrical",
    desc: "Office buildouts, retail spaces, warehouses, and restaurants across the OKC metro.",
    href: "/services/commercial-electrician",
    image: "/jobs/commercial-panels.jpg",
    alt: "Commercial electrical panels installed by Early Birds Electric",
  },
];

function Photo({ s, className, sizes }: { s: FeaturedService; className?: string; sizes: string }) {
  if (s.remote) {
    // Remote stock photos aren't on the image optimizer's allow-list, so a plain img is intended here.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={s.image} alt={s.alt} loading="lazy" decoding="async" className={cn("object-cover", className)} />;
  }
  return <Image src={s.image} alt={s.alt} fill sizes={sizes} className={cn("object-cover", className)} />;
}

export function ServiceHighlights() {
  const [active, setActive] = useState(0);
  const current = FEATURED_SERVICES[active];

  return (
    <section className="py-24 lg:py-32" aria-labelledby="services-title">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12 lg:mb-16">
          <h2 id="services-title" className="font-display text-4xl sm:text-5xl lg:text-6xl text-ink leading-[0.98]">
            What we fix, install
            <br className="hidden sm:block" /> and wire.
          </h2>
          <p className="text-lg text-ink-2 max-w-md">
            Residential and commercial electrical work across the OKC metro, from one outlet to a full rewire.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr_1.05fr] gap-10 lg:gap-14 items-start">
          {/* The list: hovering or focusing a row shows its job photo */}
          <ul className="border-t border-ink/12">
            {FEATURED_SERVICES.map((s, i) => (
              <li key={s.title} className="border-b border-ink/12">
                <Link
                  href={s.href}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className={cn(
                    "group grid grid-cols-[4.5rem_1fr_auto] sm:grid-cols-[1fr_auto] items-center gap-4 py-5 sm:py-6 pr-1 transition-colors rounded-lg",
                    active === i ? "lg:text-ink" : "lg:text-ink-2"
                  )}
                >
                  <span className="relative h-16 w-[4.5rem] overflow-hidden rounded-xl sm:hidden">
                    <Photo s={s} sizes="72px" className="absolute inset-0 h-full w-full" />
                  </span>
                  <span>
                    <span className="block font-display text-xl sm:text-2xl lg:text-[1.65rem] text-ink group-hover:text-lime-700 transition-colors">
                      {s.title}
                    </span>
                    <span className="mt-1 block text-[0.95rem] leading-snug text-ink-2 max-w-md lg:hidden">{s.desc}</span>
                  </span>
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
                      active === i ? "lg:bg-lime lg:text-ink" : "",
                      "bg-white text-ink group-hover:bg-lime"
                    )}
                    aria-hidden="true"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {/* The photo panel (large screens) */}
          <div className="hidden lg:block sticky top-28">
            <div className="relative aspect-[4/3.4] overflow-hidden rounded-[2rem] bg-sky-100 shadow-[var(--shadow-lift)]">
              {FEATURED_SERVICES.map((s, i) => (
                <div
                  key={s.title}
                  className={cn(
                    "absolute inset-0 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    i === active ? "opacity-100 scale-100" : "opacity-0 scale-[1.03]"
                  )}
                  aria-hidden={i !== active}
                >
                  <Photo s={s} sizes="600px" className="absolute inset-0 h-full w-full" />
                </div>
              ))}
              <div className="absolute inset-x-0 bottom-0 p-5">
                <div className="rounded-2xl bg-white/92 backdrop-blur-md p-5 shadow-[var(--shadow-day)]">
                  <p className="font-display text-xl text-ink">{current.title}</p>
                  <p className="mt-1 text-ink-2 leading-snug">{current.desc}</p>
                  <Link href={current.href} className="mt-3 inline-flex items-center gap-1.5 font-bold text-lime-700 hover:underline" tabIndex={-1}>
                    See {current.title.toLowerCase()} <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-6 py-3.5 font-bold text-ink hover:border-ink/35 transition-colors"
          >
            See all 13 services
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
