import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { SERVICE_AREAS } from "@/lib/data/serviceAreas";
import { COMPANY } from "@/lib/data/company";

export function ServiceAreaMap() {
  const digits = COMPANY.phone.replace(/[^\d+]/g, "");
  return (
    <section className="py-24 lg:py-28" aria-labelledby="areas-title">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16">
          <div>
            <h2 id="areas-title" className="font-display text-4xl sm:text-5xl text-ink leading-[0.98]">
              Home base: Choctaw.
              <br />
              Working the whole metro.
            </h2>
            <p className="mt-5 text-lg text-ink-2 max-w-md">
              We serve Oklahoma City and the surrounding communities. Don&apos;t see your town?{" "}
              <a href={`tel:${digits}`} className="font-bold text-ink underline decoration-ink/30 hover:decoration-ink">
                Call us
              </a>{" "}
              and we&apos;ll tell you right away if we can get to you, and when.
            </p>
            <Link
              href="/service-areas"
              className="mt-7 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-6 py-3.5 font-bold text-ink hover:border-ink/35 transition-colors"
            >
              Full service area <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Towns along the horizon */}
          <ul className="flex flex-wrap items-baseline gap-x-2 gap-y-3 self-center">
            {SERVICE_AREAS.map((area) => {
              const home = area.slug === "choctaw";
              return (
                <li key={area.slug}>
                  <Link
                    href={`/service-areas/${area.slug}`}
                    className={
                      home
                        ? "inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-display text-xl sm:text-2xl text-white hover:bg-ink-2 transition-colors"
                        : "inline-flex items-center rounded-full bg-white/80 px-5 py-2.5 font-display text-xl sm:text-2xl text-ink shadow-[0_1px_2px_rgba(15,34,64,0.06)] hover:bg-lime hover:text-ink transition-colors"
                    }
                  >
                    {home && <MapPin className="w-5 h-5 text-sun" aria-hidden="true" />}
                    {area.name}
                    <span className="sr-only">, {area.county}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
