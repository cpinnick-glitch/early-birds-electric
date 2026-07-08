"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Phone } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { COMPANY } from "@/lib/data/company";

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

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-black/95 backdrop-blur-md border-b border-white/10 shadow-lg shadow-black/60"
          : "bg-black/40 backdrop-blur-sm"
      )}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">

          {/* Logo — real bird photo + name */}
          <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
            <div className="w-12 h-12 rounded-xl bg-white p-1 flex-shrink-0 shadow-md group-hover:shadow-electric-500/30 transition-shadow">
              <img
                src="/birds-logo.jpg"
                alt="Early Birds Electric"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-black text-lg text-white tracking-tight whitespace-nowrap">EARLY BIRDS</span>
              <span className="font-black text-lg text-electric-500 tracking-tight whitespace-nowrap">ELECTRIC</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-[6px]">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-200 whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
            <a
              href={`tel:${COMPANY.phone}`}
              className="flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 text-electric-500 flex-shrink-0" />
              {COMPANY.phone}
            </a>
            <Link
              href="/quote"
              className="bg-electric-500 hover:bg-electric-400 text-black font-bold px-5 py-2.5 rounded-full text-sm transition-all hover:shadow-lg hover:shadow-electric-500/30 active:scale-95 whitespace-nowrap"
            >
              Virtual Estimate
            </Link>
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLSd3Uu5nVYmqx9lcQKTGAj8Uw5DcB0jvHZJBr9EqEhUC0G6auA/viewform?usp=header"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center bg-electric-500/15 hover:bg-electric-500/25 border border-electric-500/50 hover:border-electric-500 text-electric-400 hover:text-electric-300 font-bold px-5 py-2.5 rounded-full text-sm transition-all active:scale-95 whitespace-nowrap"
            >
              Apply Here
            </a>
          </div>

          {/* Mobile: phone + hamburger */}
          <div className="lg:hidden flex items-center gap-2">
            <a
              href={`tel:${COMPANY.phone}`}
              className="flex items-center gap-1.5 text-electric-400 text-sm font-bold"
            >
              <Phone className="w-4 h-4" />
              <span className="hidden sm:inline">{COMPANY.phone}</span>
            </a>
            <button
              onClick={() => setOpen(!open)}
              className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              aria-label="Toggle menu"
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden overflow-hidden bg-black/98 backdrop-blur-md border-t border-white/10"
          >
            <div className="px-4 py-4 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="px-4 py-3 text-base font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
                <a
                  href={`tel:${COMPANY.phone}`}
                  className="flex items-center gap-3 px-4 py-3 bg-electric-500/10 border border-electric-500/30 rounded-xl text-electric-400 font-semibold"
                >
                  <Phone className="w-5 h-5 flex-shrink-0" />
                  <span>{COMPANY.phone}</span>
                </a>
                <Link
                  href="/quote"
                  onClick={() => setOpen(false)}
                  className="text-center bg-electric-500 hover:bg-electric-400 text-black font-bold px-5 py-3 rounded-xl transition-all"
                >
                  Get Virtual Estimate
                </Link>
                <a
                  href="https://docs.google.com/forms/d/e/1FAIpQLSd3Uu5nVYmqx9lcQKTGAj8Uw5DcB0jvHZJBr9EqEhUC0G6auA/viewform?usp=header"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center bg-electric-500/15 border border-electric-500/50 text-electric-400 font-bold px-5 py-3 rounded-xl transition-all whitespace-nowrap"
                >
                  Apply Here
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
