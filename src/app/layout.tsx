import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StickyMobileCTA } from "@/components/layout/StickyMobileCTA";
import { PageTransition } from "@/components/layout/PageTransition";
import { COMPANY } from "@/lib/data/company";
import { PublicChrome, SiteAnalytics } from "@/components/layout/PublicChrome";
import { GoogleAds } from "@/components/analytics/GoogleAds";
import { AhrefsAnalytics } from "@/components/analytics/AhrefsAnalytics";
import { MetaPixel } from "@/components/analytics/MetaPixel";
import { SERVICE_AREAS } from "@/lib/data/serviceAreas";
import { SERVICE_SEO } from "@/lib/data/seo";

// Self-hosted variable fonts (see DESIGN.md): no third-party font request on page load.
const archivo = localFont({
  src: "./fonts/Archivo.woff2",
  weight: "100 900",
  variable: "--font-archivo",
  display: "swap",
});
const shoulders = localFont({
  src: "./fonts/BigShouldersDisplay.woff2",
  weight: "100 900",
  variable: "--font-shoulders",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://earlybirdselectric.com"),
  title: {
    default: "Early Birds Electric | Licensed Electricians in Oklahoma City",
    template: "%s | Early Birds Electric",
  },
  description:
    "Oklahoma's trusted electricians since 2013. Residential and commercial electrical service in OKC, Choctaw, Edmond, Norman and nearby. Call (405) 615-8414.",
  authors: [{ name: COMPANY.legalName }],
  creator: COMPANY.legalName,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: COMPANY.name,
    title: "Early Birds Electric | Licensed Electricians in Oklahoma City",
    description:
      "Trusted Oklahoma electricians since 2013. Panel upgrades, rewiring, EV chargers & more. Serving OKC, Choctaw, Edmond, Norman & surrounding areas.",
    images: [{ url: "/og-early-birds.jpg", width: 1200, height: 630 }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${shoulders.variable} h-full`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": ["Organization", "Electrician"],
              "@id": "https://earlybirdselectric.com/#business",
              name: COMPANY.legalName,
              alternateName: [COMPANY.name, "Early Bird Electric", "Early Birds Electric OKC"],
              image: "https://earlybirdselectric.com/og-early-birds.jpg",
              logo: "https://earlybirdselectric.com/eb-logo.png",
              sameAs: [COMPANY.social.facebook, "https://g.page/r/CT7gu8VdCNf6EBM"],
              foundingDate: COMPANY.founded,
              telephone: COMPANY.phone,
              email: COMPANY.email,
              address: {
                "@type": "PostalAddress",
                streetAddress: COMPANY.address.street,
                addressLocality: COMPANY.address.city,
                addressRegion: COMPANY.address.state,
                postalCode: COMPANY.address.zip,
                addressCountry: "US",
              },
              geo: {
                "@type": "GeoCoordinates",
                latitude: 35.4969,
                longitude: -97.2696,
              },
              url: "https://earlybirdselectric.com",
              openingHoursSpecification: [
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                  opens: "07:00",
                  closes: "18:00",
                },
              ],
              priceRange: "$$",
              areaServed: SERVICE_AREAS.map((a) => ({ "@type": "City", name: `${a.name}, OK` })),
              hasCredential: {
                "@type": "EducationalOccupationalCredential",
                name: "Oklahoma electrical contractor license",
                credentialCategory: "license",
                identifier: COMPANY.license,
              },
              description:
                "Licensed, locally owned electrical contractor in Choctaw, Oklahoma, serving homes and businesses across the Oklahoma City metro since 2013. Panel upgrades, whole-home surge protection, generator installs and tune-ups, EV chargers, rewiring, repairs and new construction.",
              slogan: COMPANY.tagline,
              founder: { "@type": "Person", name: "Chris Pinnick", jobTitle: "Founder & Owner" },
              knowsAbout: SERVICE_SEO.map((s) => s.keyword),
              contactPoint: {
                "@type": "ContactPoint",
                telephone: COMPANY.phone,
                contactType: "customer service",
                areaServed: "US-OK",
                availableLanguage: "English",
              },
              potentialAction: {
                "@type": "ReserveAction",
                target: "https://earlybirdselectric.com/book",
                name: "Book an electrician online",
              },
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Electrical services",
                itemListElement: SERVICE_SEO.map((s) => ({
                  "@type": "Offer",
                  itemOffered: {
                    "@type": "Service",
                    name: s.h1,
                    url: `https://earlybirdselectric.com/services/${s.slug}`,
                  },
                })),
              },
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <PublicChrome>
          <Navbar />
        </PublicChrome>
        {/* pt-20 clears the fixed navbar (h-20); footer carries pb-16 below lg to clear the sticky CTA */}
        <main className="flex-1 pt-20">
          <PageTransition>{children}</PageTransition>
        </main>
        <PublicChrome>
          <Footer />
          <StickyMobileCTA />
          <GoogleAds />
          <AhrefsAnalytics />
          <MetaPixel />
        </PublicChrome>
        <SiteAnalytics />
      </body>
    </html>
  );
}
