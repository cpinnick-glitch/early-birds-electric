import type { Metadata } from "next";
import { Clock, Phone, ShieldCheck } from "lucide-react";
import { BookingForm } from "@/components/booking/BookingForm";

export const metadata: Metadata = {
  title: "Book Online | Early Birds Electric Oklahoma",
  description:
    "Book an electrician online with Early Birds Electric. Pick a day and time window and we'll confirm fast. Serving OKC, Choctaw, Edmond, Norman and the metro.",
  alternates: { canonical: "/book" },
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const campaign = typeof params.campaign === "string" ? params.campaign : "";

  return (
    <section className="relative min-h-screen bg-gradient-to-b from-navy-950 to-navy-900 electric-grid">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20">
        <div className="grid lg:grid-cols-5 gap-12 items-start">
          <div className="lg:col-span-2">
            <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-4">
              <div className="w-8 h-px bg-electric-500" />
              Book Online
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-white mb-6 leading-tight">
              Schedule Your
              <br />
              <span className="gradient-text">Electrician</span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed mb-8">
              Pick the day and time window that works for you. We&apos;ll call or text to confirm your
              appointment, usually within one business hour.
            </p>
            <ul className="space-y-4 text-slate-300">
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-electric-500 mt-0.5 shrink-0" />
                <span>Office hours Mon-Fri, 7am-6pm. Requests after hours are confirmed the next morning.</span>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-electric-500 mt-0.5 shrink-0" />
                <span>Licensed, insured and locally owned. Serving the OKC metro.</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-electric-500 mt-0.5 shrink-0" />
                <span>
                  No power, sparking or a burning smell? Don&apos;t book online. Call{" "}
                  <a href="tel:4056158414" className="text-white font-bold underline">(405) 615-8414</a> now.
                </span>
              </li>
            </ul>
          </div>
          <div className="lg:col-span-3">
            <BookingForm campaign={campaign} />
          </div>
        </div>
      </div>
    </section>
  );
}
