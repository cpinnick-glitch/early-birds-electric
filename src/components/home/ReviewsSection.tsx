import Link from "next/link";
import { Star, ArrowRight, ArrowUpRight } from "lucide-react";
import { REVIEWS } from "@/lib/data/reviews";
import { COMPANY } from "@/lib/data/company";

function Stars({ n, size = "w-5 h-5" }: { n: number; size?: string }) {
  return (
    <span className="flex gap-0.5" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: n }).map((_, i) => (
        <Star key={i} className={`${size} fill-sun text-[#E9A92C]`} aria-hidden="true" />
      ))}
    </span>
  );
}

export function ReviewsSection() {
  const [lead, ...rest] = REVIEWS.slice(0, 3);

  return (
    <section className="py-24 lg:py-32" aria-labelledby="reviews-title">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <h2 id="reviews-title" className="font-display text-4xl sm:text-5xl lg:text-6xl text-ink leading-[0.98]">
            What the neighbors say.
          </h2>
          <div className="flex items-center gap-4">
            <span className="tabular font-display text-6xl text-ink leading-none">{COMPANY.rating}</span>
            <span>
              <Stars n={5} size="w-6 h-6" />
              <span className="mt-1 block text-ink-2 font-semibold">
                {COMPANY.googleReviewCount} Google reviews · {COMPANY.facebookRecommend} recommend on Facebook
              </span>
            </span>
          </div>
        </div>

        <div className="mt-14 grid lg:grid-cols-[1.35fr_1fr] gap-8">
          {/* Lead review, set large */}
          <figure className="relative rounded-[2rem] bg-white p-8 sm:p-12 shadow-[var(--shadow-day)]">
            <Stars n={lead.rating} />
            <blockquote className="mt-6 font-wide text-2xl sm:text-[1.85rem] leading-[1.3] font-semibold text-ink">
              &ldquo;{lead.text}&rdquo;
            </blockquote>
            <figcaption className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-6">
              <span>
                <span className="block font-bold text-ink">{lead.author}</span>
                <span className="text-ink-3">{lead.location}</span>
              </span>
              <span className="rounded-full bg-lime-soft px-3.5 py-1.5 text-sm font-bold text-lime-700">{lead.service}</span>
            </figcaption>
          </figure>

          <div className="grid gap-8">
            {rest.map((r) => (
              <figure key={r.id} className="rounded-[2rem] bg-white/75 p-7 sm:p-8 shadow-[0_1px_2px_rgba(15,34,64,0.06)]">
                <Stars n={r.rating} size="w-4 h-4" />
                <blockquote className="mt-4 text-ink leading-relaxed">&ldquo;{r.text}&rdquo;</blockquote>
                <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-ink">
                    {r.author} <span className="font-normal text-ink-3">· {r.location}</span>
                  </span>
                  <span className="font-bold text-lime-700">{r.service}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link href="/reviews" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 font-bold text-white hover:bg-ink-2 transition-colors">
            Read all reviews <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <a
            href={COMPANY.googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-bold text-ink underline decoration-ink/25 hover:decoration-ink"
          >
            Worked with us? Leave a Google review <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
