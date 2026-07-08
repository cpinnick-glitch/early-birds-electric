import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StickyMobileCTA } from "@/components/layout/StickyMobileCTA";
import { PageTransition } from "@/components/layout/PageTransition";
import { COMPANY } from "@/lib/data/company";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://earlybirdselectric.com"),
  title: {
    default: "Early Birds Electric | Licensed Electricians in Oklahoma City",
    template: "%s | Early Birds Electric",
  },
  description:
    "Oklahoma's trusted electricians since 2013. Early Birds Electric provides residential & commercial electrical services in OKC, Choctaw, Edmond, Norman & surrounding areas. Call (405) 615-8414.",
  keywords: [
    "electrician Oklahoma City",
    "electrician Choctaw OK",
    "electrical contractor OKC",
    "panel upgrade Oklahoma",
    "EV charger installation Oklahoma",
    "emergency electrician OKC",
    "licensed electrician Oklahoma",
    "residential electrical OKC",
    "commercial electrician Oklahoma City",
    "rewiring Oklahoma City",
  ],
  authors: [{ name: COMPANY.legalName }],
  creator: COMPANY.legalName,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: COMPANY.name,
    title: "Early Birds Electric | Licensed Electricians in Oklahoma City",
    description:
      "Trusted Oklahoma electricians since 2013. Panel upgrades, rewiring, EV chargers & more. Serving OKC, Choctaw, Edmond, Norman & surrounding areas.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ElectricalContractor",
              name: COMPANY.legalName,
              image: "/logo.svg",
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
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: "4.9",
                reviewCount: "47",
                bestRating: "5",
              },
              areaServed: [
                "Oklahoma City, OK",
                "Choctaw, OK",
                "Edmond, OK",
                "Norman, OK",
                "Midwest City, OK",
                "Yukon, OK",
                "Moore, OK",
                "Harrah, OK",
              ],
              hasCredential: COMPANY.license,
              foundingDate: COMPANY.founded,
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-navy-900 text-slate-50">
        <Navbar />
        {/* pt-20 clears the fixed navbar (h-20); pb-16 on mobile reserves space for sticky CTA */}
        <main className="flex-1 pt-20 pb-16 lg:pb-0">
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer />
        <StickyMobileCTA />
        <Analytics />
      </body>
    </html>
  );
}
