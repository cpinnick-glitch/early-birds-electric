import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { Stats } from "@/components/home/Stats";
import { ServiceHighlights } from "@/components/home/ServiceHighlights";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { ServiceAreaMap } from "@/components/home/ServiceAreaMap";
import { EmergencyBanner } from "@/components/home/EmergencyBanner";
import { FAQSection } from "@/components/home/FAQSection";
import { ServiceTicker } from "@/components/home/ServiceTicker";
import { PowerStory } from "@/components/home/PowerStory";
import { HolidaySpecials } from "@/components/home/HolidaySpecials";
import { JsonLd, faqLd } from "@/components/seo/JsonLd";
import { FAQS } from "@/lib/data/faqs";

// Re-render at most every 6 hours so the holiday section drops off on its own after Jan 2.
export const revalidate = 21600;

export const metadata: Metadata = {
  title: { absolute: "Electrician in Oklahoma City, OK | Early Birds Electric" },
  description:
    "Licensed Oklahoma City electricians since 2013. Repairs, panel upgrades, rewiring, EV chargers and emergency service across the OKC metro. Call (405) 615-8414.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={faqLd(FAQS)} />
      <Hero />
      <ServiceTicker />
      <PowerStory />
      <Stats />
      <ServiceHighlights />
      <HolidaySpecials />
      <WhyChooseUs />
      <ReviewsSection />
      <EmergencyBanner />
      <ServiceAreaMap />
      <FAQSection />
    </>
  );
}
