import { COMPANY } from "@/lib/data/company";

// Real values rendered straight into the HTML (no count-up), so Google and ad reviewers see them.
const STATS = [
  { value: `${COMPANY.yearsInBusiness}`, label: `years in business, since ${COMPANY.founded}` },
  { value: `${COMPANY.projectsCompleted}+`, label: "jobs finished across the OKC metro" },
  { value: "5★", label: "every Google review is five stars" },
  { value: COMPANY.bbbRating, label: "rating with the Better Business Bureau" },
];

export function Stats() {
  return (
    <section aria-label="Early Birds Electric by the numbers" className="bg-paper border-b-[3px] border-ink">
      <dl className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4">
        {STATS.map((s, i) => (
          <div
            key={s.label}
            className={[
              "flex flex-col-reverse justify-end px-5 sm:px-8 py-8 sm:py-10 border-ink",
              i % 2 === 0 ? "border-r-[3px]" : "",
              i < 2 ? "border-b-[3px] lg:border-b-0" : "",
              i === 1 ? "lg:border-r-[3px]" : "",
              i === 2 ? "lg:border-r-[3px]" : "",
            ].join(" ")}
          >
            <dt className="mt-2 text-sm sm:text-base font-medium max-w-[14rem]">{s.label}</dt>
            <dd className="font-display font-extrabold text-6xl sm:text-7xl lg:text-8xl leading-none">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
