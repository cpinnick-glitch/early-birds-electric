import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { Stats } from "@/components/home/Stats";
import { TrustBar } from "@/components/home/TrustBar";
import { ServiceHighlights } from "@/components/home/ServiceHighlights";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { ServiceAreaMap } from "@/components/home/ServiceAreaMap";
import { EmergencyBanner } from "@/components/home/EmergencyBanner";
import { FAQSection } from "@/components/home/FAQSection";
import { BigPhoneBanner } from "@/components/home/BigPhoneBanner";
import { HolidaySpecials } from "@/components/home/HolidaySpecials";

export const metadata: Metadata = {
  title: "Early Birds Electric | Licensed Oklahoma City Electricians",
  description:
    "Early Birds Electric — trusted Oklahoma electricians since 2013. Panel upgrades, rewiring, EV chargers, emergency service & more. Serving OKC, Choctaw, Edmond, Norman. Call (405) 615-8414.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <HolidaySpecials />
      <BigPhoneBanner />
      <Stats />
      <TrustBar />
      <ServiceHighlights />
      <WhyChooseUs />
      <ReviewsSection />
      <EmergencyBanner />
      <ServiceAreaMap />
      <FAQSection />
    </>
  );
}
