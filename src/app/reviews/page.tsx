import type { Metadata } from "next";
import Link from "next/link";
import { Star, Quote, Phone, ArrowRight } from "lucide-react";
import { REVIEWS } from "@/lib/data/reviews";
import { COMPANY } from "@/lib/data/company";

export const metadata: Metadata = {
  title: "Reviews & Testimonials | Early Birds Electric Oklahoma",
  description:
    "Read verified customer reviews for Early Birds Electric — 4.9 stars from Oklahoma homeowners and businesses. See why we're the OKC metro's most trusted electricians.",
  alternates: { canonical: "/reviews" },
};

export default function ReviewsPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-24 pb-20 bg-gradient-to-b from-navy-950 to-navy-900 overflow-hidden electric-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-4">
            <div className="w-8 h-px bg-electric-500" />
            Customer Reviews
            <div className="w-8 h-px bg-electric-500" />
          </div>
          <h1 className="text-5xl lg:text-6xl font-black text-white mb-6">
            Don't Take Our Word For It
          </h1>
          {/* Stars */}
          <div className="flex items-center justify-center gap-2 mb-3">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-8 h-8 fill-electric-500 text-electric-500" />
            ))}
          </div>
          <p className="text-slate-400 text-xl mb-4">
            <span className="text-white font-bold">4.9 average</span> from 47+ verified reviews
          </p>
          <p className="text-slate-500 text-sm">
            Google · HomeAdvisor · Facebook · BBB
          </p>
          <a
            href={COMPANY.googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-xl bg-electric-500 hover:bg-electric-400 text-navy-950 font-bold transition-colors"
          >
            <Star className="w-5 h-5 fill-navy-950" />
            Leave Us a Google Review
          </a>
        </div>
      </section>

      {/* Overall score bar */}
      <section className="py-10 bg-navy-800/40 border-y border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
            {[
              { platform: "Google", rating: "5.0", reviews: "4" },
              { platform: "HomeAdvisor", rating: "4.9", reviews: "20+" },
              { platform: "Facebook", rating: "5.0", reviews: "10+" },
              { platform: "BBB", rating: "A+", reviews: "Rated" },
            ].map((p) => (
              <div key={p.platform}>
                <div className="text-3xl font-black text-electric-500 mb-1">{p.rating}</div>
                <div className="text-white text-sm font-semibold mb-0.5">{p.platform}</div>
                <div className="text-slate-500 text-xs">{p.reviews} reviews</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Review cards */}
      <section className="py-20 bg-navy-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {REVIEWS.map((review) => (
              <div
                key={review.id}
                className="bg-navy-800/60 border border-white/10 rounded-2xl p-8 relative hover:border-electric-500/30 transition-colors card-glow"
              >
                <Quote className="w-8 h-8 text-electric-500/25 absolute top-6 right-6" />
                <div className="flex gap-1 mb-4">
                  {[...Array(review.rating)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-electric-500 text-electric-500" />
                  ))}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-6 italic">
                  "{review.text}"
                </p>
                <div className="flex items-end justify-between border-t border-white/5 pt-4">
                  <div>
                    <div className="font-bold text-white text-sm">{review.author}</div>
                    <div className="text-slate-500 text-xs">{review.location}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-electric-500 font-medium">{review.service}</div>
                    <div className="text-xs text-slate-600">{review.source}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leave a review CTA */}
      <section className="py-20 bg-navy-950 text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-black text-white mb-4">
            Had a Great Experience?
          </h2>
          <p className="text-slate-400 mb-8">
            We'd love to hear from you. Reviews help other Oklahoma homeowners find a
            trustworthy electrician — and they mean the world to our team.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={COMPANY.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-100 text-navy-900 font-bold px-6 py-3 rounded-xl transition-all"
            >
              <Star className="w-4 h-4 fill-electric-500 text-electric-500" />
              Review on Google
            </a>
            <a
              href={COMPANY.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-[#1565c0] text-white font-bold px-6 py-3 rounded-xl transition-all"
            >
              Review on Facebook
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={`tel:${COMPANY.phone}`}
              className="inline-flex items-center gap-3 bg-electric-500 hover:bg-electric-400 text-navy-900 font-bold px-6 py-3 rounded-xl transition-all"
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
