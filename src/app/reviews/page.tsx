import type { Metadata } from "next";
import { pageOg } from "@/lib/pageMeta";
import { Star, Quote, Phone, ArrowRight } from "lucide-react";
import { REVIEWS } from "@/lib/data/reviews";
import { COMPANY } from "@/lib/data/company";

const DESCRIPTION =
  "Early Birds Electric reviews: 5-star rated on Google and 100% recommended on Facebook by Oklahoma homeowners and businesses. See what customers say.";

export const metadata: Metadata = {
  title: "Customer Reviews",
  description: DESCRIPTION,
  openGraph: pageOg("Customer Reviews | Early Birds Electric", DESCRIPTION, "/reviews"),
  alternates: { canonical: "/reviews" },
};

export default function ReviewsPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-24 pb-20 bg-gradient-to-b from-concrete to-paper overflow-hidden electric-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl lg:text-6xl font-black text-ink mb-6">
            Don&apos;t Take Our Word For It
          </h1>
          {/* Stars */}
          <div className="flex items-center justify-center gap-2 mb-3">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-8 h-8 fill-beak text-lime-deep" />
            ))}
          </div>
          <p className="text-ink/75 text-xl mb-4">
            <span className="text-ink font-bold">5-star</span>{" "}rated on Google
          </p>
          <p className="text-ink/65 text-sm">
            100% recommend on Facebook
          </p>
          <a
            href={COMPANY.googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-full bg-electric-500 hover:bg-electric-400 text-ink font-bold transition-colors border-[3px] border-ink shadow-[4px_4px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none"
          >
            <Star className="w-5 h-5 fill-navy-950" />
            Leave Us a Google Review
          </a>
        </div>
      </section>

      {/* Review cards */}
      <section className="py-20 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {REVIEWS.map((review) => (
              <div
                key={review.id}
                className="bg-concrete border border-ink/15 rounded-xl p-8 relative hover:border-ink transition-colors card-glow"
              >
                <Quote className="w-8 h-8 text-lime-deep absolute top-6 right-6" />
                <div className="flex gap-1 mb-4">
                  {[...Array(review.rating)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-beak text-lime-deep" />
                  ))}
                </div>
                <p className="text-ink/85 text-sm leading-relaxed mb-6 italic">
                  &quot;{review.text}&quot;
                </p>
                <div className="flex items-end justify-between border-t border-ink/15 pt-4">
                  <div>
                    <div className="font-bold text-ink text-sm">{review.author}</div>
                    <div className="text-ink/65 text-xs">{review.location}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-lime-deep font-medium">{review.service}</div>
                    <div className="text-xs text-ink/60">{review.source}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leave a review CTA */}
      <section className="py-20 bg-concrete text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-black text-ink mb-4">
            Had a Great Experience?
          </h2>
          <p className="text-ink/75 mb-8">
            We&apos;d love to hear from you. Reviews help other Oklahoma homeowners find a
            trustworthy electrician — and they mean the world to our team.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={COMPANY.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-100 text-ink font-bold px-6 py-3 rounded-xl transition-all"
            >
              <Star className="w-4 h-4 fill-beak text-lime-deep" />
              Review on Google
            </a>
            <a
              href={COMPANY.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-[#1565c0] text-ink font-bold px-6 py-3 rounded-xl transition-all"
            >
              Review on Facebook
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={`tel:${COMPANY.phone}`}
              className="inline-flex items-center gap-3 bg-electric-500 hover:bg-electric-400 text-ink font-bold px-6 py-3 rounded-full transition-all border-[3px] border-ink shadow-[4px_4px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              <Phone className="w-4 h-4" />
              Call Us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
