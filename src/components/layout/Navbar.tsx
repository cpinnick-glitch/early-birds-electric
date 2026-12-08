"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Phone, CalendarCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { COMPANY } from "@/lib/data/company";
import { useSkyState } from "@/lib/skyState";

const NAV_LINKS = [
  { href: "/", label: "Home" },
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
  const sky = useSkyState();
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-[background-color,box-shadow,border-color] duration-300",
        scrolled || open
          ? "bg-paper/92 backdrop-blur-md border-b border-ink/10 shadow-[0_8px_24px_-16px_rgba(15,34,64,0.35)]"
          : "bg-transparent border-b border-transparent"
      )}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main">
        <div className="flex items-center justify-between h-20 gap-4">
          <Link href="/" className="flex items-center gap-3 flex-shrink-0 rounded-xl" aria-label="Early Birds Electric home">
            <Image
              src="/eb-logo-sm.png"
              alt=""
              width={200}
              height={217}
              priority
              className="h-14 w-auto drop-shadow-[0_2px_3px_rgba(15,34,64,0.18)]"
            />
            <span className="flex flex-col leading-[0.95]">
              <span className="font-display text-[1.05rem] text-ink whitespace-nowrap">Early Birds</span>
              <span className="font-display text-[1.05rem] text-lime-700 whitespace-nowrap">Electric</span>
            </span>
          </Link>

          <div className="hidden xl:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "px-3.5 py-2 text-[0.95rem] font-semibold rounded-full transition-colors whitespace-nowrap",
                    active ? "text-ink bg-white/80 shadow-[0_1px_2px_rgba(15,34,64,0.08)]" : "text-ink-2 hover:text-ink hover:bg-white/60"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-2 flex-shrink-0">
            <a
              href={`tel:${digits}`}
              className="group flex items-center gap-2.5 rounded-full pl-1.5 pr-4 py-1.5 text-ink hover:bg-white/70 transition-colors whitespace-nowrap"
            >
              <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-[0_1px_3px_rgba(15,34,64,0.15)]">
                <Phone className="w-4 h-4 text-lime-700" aria-hidden="true" />
                {sky && (
                  <span
                    className={cn("absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white", sky.open ? "bg-lime" : "bg-sun")}
                    aria-hidden="true"
                  />
                )}
              </span>
              <span className="flex flex-col leading-tight">
                <span className="tabular text-[0.95rem] font-extrabold">{COMPANY.phone}</span>
                <span className="text-[0.72rem] font-semibold text-ink-3">{sky ? sky.status : "Call or text"}</span>
              </span>
            </a>
            <Link
              href="/quote"
              className="hidden 2xl:inline-flex items-center rounded-full border border-ink/15 bg-white/70 px-4 py-2.5 text-sm font-bold text-ink hover:bg-white hover:border-ink/30 transition-colors whitespace-nowrap"
            >
              Virtual Estimate
            </Link>
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-full bg-lime px-5 py-3 text-[0.95rem] font-extrabold text-ink shadow-[0_8px_20px_-8px_rgba(59,112,18,0.7)] hover:bg-lime-hover active:translate-y-px transition-colors whitespace-nowrap"
            >
              <CalendarCheck className="w-4 h-4" aria-hidden="true" />
              Book Online
            </Link>
            <button
              onClick={() => setOpen(!open)}
              className="xl:hidden ml-1 p-2.5 text-ink hover:bg-white/70 rounded-full transition-colors"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          <div className="lg:hidden flex items-center gap-1.5">
            <a
              href={`tel:${digits}`}
              aria-label={`Call Early Birds Electric at ${COMPANY.phone}`}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-lime-700 shadow-[0_1px_3px_rgba(15,34,64,0.15)]"
            >
              <Phone className="w-5 h-5" />
            </a>
            <button
              onClick={() => setOpen(!open)}
              className="flex h-11 w-11 items-center justify-center text-ink hover:bg-white/70 rounded-full transition-colors"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="xl:hidden overflow-hidden border-t border-ink/10 bg-paper"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="px-4 py-3 text-lg font-semibold text-ink hover:bg-sky-100 rounded-xl transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-3 pt-4 border-t border-ink/10 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Link
                  href="/book"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-lime px-5 py-3.5 font-extrabold text-ink"
                >
                  <CalendarCheck className="w-5 h-5" aria-hidden="true" />
                  Book Online
                </Link>
                <a
                  href={`tel:${digits}`}
                  className="flex items-center justify-center gap-2 rounded-xl border border-ink/15 bg-white px-5 py-3.5 font-bold text-ink"
                >
                  <Phone className="w-5 h-5 text-lime-700" aria-hidden="true" />
                  <span className="tabular">{COMPANY.phone}</span>
                </a>
                <Link
                  href="/quote"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center rounded-xl border border-ink/15 bg-white px-5 py-3.5 font-bold text-ink"
                >
                  Virtual Estimate
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
