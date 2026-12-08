import Link from "next/link";
import { SERVICE_AREAS } from "@/lib/data/serviceAreas";
import { COMPANY } from "@/lib/data/company";

export function ServiceAreaMap() {
  const tel = `tel:${COMPANY.phone.replace(/[^\d+]/g, "")}`;
  return (
    <section className="bg-paper border-b-[3px] border-ink py-16 sm:py-24" aria-labelledby="areas-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4">
          <h2 id="areas-heading" className="text-6xl sm:text-7xl">Where we work</h2>
          <p className="mt-5 text-lg leading-relaxed max-w-sm">
            We&apos;re based in Choctaw and cover the whole Oklahoma City metro. Don&apos;t see your town?{" "}
            <a href={tel} className="link-ink">Call us</a>{" "}and we&apos;ll tell you right away if we can get there, and when.
          </p>
          <Link href="/service-areas" className="btn btn-paper mt-8">All service areas</Link>
        </div>

        <ul className="lg:col-span-8 flex flex-wrap gap-x-4 gap-y-1 sm:gap-x-6 content-start">
          {SERVICE_AREAS.map((area) => (
            <li key={area.slug}>
              <Link
                href={`/service-areas/${area.slug}`}
                className="font-display uppercase font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-[1.05] decoration-lime decoration-[6px] underline-offset-[6px] hover:underline"
              >
                {area.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
