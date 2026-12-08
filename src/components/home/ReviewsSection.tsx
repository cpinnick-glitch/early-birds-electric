import Link from "next/link";
import { Star } from "lucide-react";
import { REVIEWS } from "@/lib/data/reviews";
import { COMPANY } from "@/lib/data/company";

const TILTS = ["md:-rotate-[1.5deg]", "md:rotate-[1deg] md:translate-y-6", "md:-rotate-[0.5deg]"];

export function ReviewsSection() {
  const featured = REVIEWS.slice(0, 3);

  return (
    <section className="bg-sky border-b-[3px] border-ink py-16 sm:py-24" aria-labelledby="reviews-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12 sm:mb-16">
          <h2 id="reviews-heading" className="text-6xl sm:text-7xl lg:text-8xl max-w-3xl">
            {COMPANY.googleReviewCount} reviews. All five stars.
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/reviews" className="btn btn-ink">Read all reviews</Link>
            <a href={COMPANY.googleReviewUrl} target="_blank" rel="noopener noreferrer" className="btn btn-paper">
              Review us on Google
            </a>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 md:gap-6 lg:gap-8 items-start">
          {featured.map((review, i) => (
            <figure
              key={review.id}
              className={`bg-paper rounded-[14px] border-[3px] border-ink shadow-[6px_6px_0_#000] p-6 sm:p-8 ${TILTS[i]}`}
            >
              <div className="flex gap-0.5" role="img" aria-label={`${review.rating} out of 5 stars`}>
                {Array.from({ length: review.rating }).map((_, j) => (
                  <Star key={j} className="w-6 h-6 fill-beak text-ink" strokeWidth={1.5} />
                ))}
              </div>
              <blockquote className="mt-5 text-lg leading-relaxed">{review.text}</blockquote>
              <figcaption className="mt-6 pt-5 border-t-2 border-ink flex items-baseline justify-between gap-4">
                <span className="font-display uppercase font-extrabold text-2xl">{review.author}</span>
                <span className="text-sm text-right">{review.service}, on {review.source}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
