"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Phone } from "lucide-react";
import { motion, useScroll, useSpring, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { COMPANY } from "@/lib/data/company";

const NAV_LINKS = [
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/service-areas", label: "Service Areas" },
  { href: "/reviews", label: "Reviews" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });
  const tel = `tel:${COMPANY.phone.replace(/[^\d+]/g, "")}`;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-paper border-b-[3px] border-ink">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main">
        <div className="flex items-center justify-between h-20 gap-4">
          <Link href="/" className="relative flex items-center gap-3 flex-shrink-0" aria-label="Early Birds Electric home">
            {/* Logo sticker hangs below the bar at the top of the page, then tucks in once you scroll */}
            <span
              className={cn(
                "relative block transition-all duration-300 ease-out",
                scrolled ? "w-[52px] translate-y-0 -rotate-0" : "w-[52px] lg:w-[88px] translate-y-0 lg:translate-y-6 -rotate-3"
              )}
            >
              <Image
                src="/eb-logo-sticker.png"
                alt="Early Birds Electric logo"
                width={673}
                height={728}
                priority
                sizes="(max-width: 1024px) 52px, 88px"
                className="w-full h-auto drop-shadow-[3px_3px_0_rgba(0,0,0,1)]"
              />
            </span>
            <span className="font-display font-extrabold uppercase leading-[0.85] text-[1.55rem] tracking-[0.01em]">
              Early Birds
              <span className="block text-[1rem] tracking-[0.08em] text-lime-deep">Electric</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname?.startsWith(link.href + "/");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "px-3 py-2 text-[0.95rem] font-semibold rounded-full transition-colors whitespace-nowrap",
                    active ? "bg-ink text-paper" : "hover:bg-concrete"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
            <a href={tel} className="font-display text-2xl font-extrabold tracking-wide whitespace-nowrap hover:text-lime-deep transition-colors">
              {COMPANY.phone}
            </a>
            <Link href="/book" className="btn btn-lime !min-h-11 !px-5 !text-[0.95rem]">
              Book online
            </Link>
          </div>

          <div className="lg:hidden flex items-center gap-2">
            <a
              href={tel}
              aria-label={`Call Early Birds Electric at ${COMPANY.phone}`}
              className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-ink bg-lime"
            >
              <Phone className="w-5 h-5" />
            </a>
            <button
              onClick={() => setOpen(!open)}
              className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-ink bg-paper"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Scroll progress, drawn as a live wire along the bottom of the bar */}
      {!reduce && (
        <motion.div
          aria-hidden="true"
          className="absolute left-0 right-0 -bottom-[3px] h-[3px] bg-lime origin-left"
          style={{ scaleX: progress }}
        />
      )}

      {open && (
        <div id="mobile-menu" className="lg:hidden border-t-[3px] border-ink bg-paper max-h-[calc(100svh-5rem)] overflow-y-auto">
          <div className="px-4 py-4 flex flex-col">
            {[{ href: "/", label: "Home" }, ...NAV_LINKS].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="font-display uppercase text-3xl font-extrabold py-2.5 border-b-2 border-ink/10"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-5 grid gap-3">
              <a href={tel} className="btn btn-ink btn-lg w-full">
                <Phone className="w-5 h-5" /> Call {COMPANY.phone}
              </a>
              <Link href="/book" onClick={() => setOpen(false)} className="btn btn-lime btn-lg w-full">Book online</Link>
              <Link href="/quote" onClick={() => setOpen(false)} className="btn btn-paper btn-lg w-full">Get a virtual estimate</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
