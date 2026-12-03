import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Phone, ArrowRight, Shield, Award, CheckCircle2, MapPin, Zap } from "lucide-react";
import { COMPANY } from "@/lib/data/company";

export const metadata: Metadata = {
  title: "About Our Oklahoma City Electricians",
  description:
    "Early Birds Electric — founded in Choctaw, Oklahoma in 2013 by Chris Pinnick. Licensed, insured, A+ BBB rated electrical contractor serving the OKC metro area.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  {
    icon: Shield,
    title: "Safety First. Always.",
    desc: "Every job starts with a safety assessment. We follow code to the letter because cutting corners isn't just unprofessional — it's dangerous.",
  },
  {
    icon: CheckCircle2,
    title: "Honest Pricing",
    desc: "You'll get a straight quote upfront. No hidden fees, no surprise charges when the job is done. What we quote is what you pay.",
  },
  {
    icon: Award,
    title: "Quality Workmanship",
    desc: "We don't rush. Every wire, every connection, every panel is installed with care and precision. We back our work with a satisfaction guarantee.",
  },
  {
    icon: MapPin,
    title: "Local & Invested",
    desc: "We're your neighbors. Our trucks, our techs, and our families are all right here in Oklahoma. This community's safety matters to us personally.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-24 pb-20 bg-gradient-to-b from-navy-950 to-navy-900 overflow-hidden electric-grid">
        <div className="absolute -right-40 top-20 w-96 h-96 bg-electric-500/5 rounded-full blur-[100px]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-4">
              <div className="w-8 h-px bg-electric-500" />
              Our Story
            </div>
            <h1 className="text-5xl lg:text-6xl font-black text-white mb-6 leading-tight">
              Oklahoma Electricians
              <br />
              <span className="gradient-text">You Can Trust</span>
            </h1>
            <p className="text-slate-300 text-xl leading-relaxed">
              Founded in Choctaw, built on hard work. Early Birds Electric has been keeping
              Oklahoma homes and businesses safe and powered since 2013.
            </p>
          </div>
        </div>
      </section>

      {/* Meet the owner */}
      <section className="py-16 bg-navy-900 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-[auto,1fr] gap-10 lg:gap-16 items-center">
            <div className="flex flex-col items-center sm:items-start">
              <div className="relative">
                <Image
                  src="/owner-headshot.png"
                  alt="Chris Pinnick, Founder & Owner"
                  width={208}
                  height={208}
                  className="w-52 h-52 rounded-2xl object-cover border-4 border-electric-500/30 shadow-xl shadow-black/60"
                />
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-electric-500 text-black text-xs font-black px-4 py-1.5 rounded-full whitespace-nowrap">
                  Founder & Owner
                </div>
              </div>
              <div className="mt-8 text-center sm:text-left">
                <div className="font-black text-white text-xl">Chris Pinnick</div>
                <div className="text-slate-400 text-sm">Licensed Electrical Contractor</div>
              </div>
            </div>
            <div>
              <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-4">
                <div className="w-8 h-px bg-electric-500" />
                Meet the Owner
              </div>
              <h2 className="text-3xl lg:text-4xl font-black text-white mb-5 leading-tight">
                Built on Hard Work
                <br />
                <span className="gradient-text">& Honest Service</span>
              </h2>
              <div className="space-y-4 text-slate-300 leading-relaxed">
                <p>
                  Chris Pinnick founded Early Birds Electric in 2013 with one simple goal: deliver honest, reliable electrical work that Oklahoma families and businesses can truly count on. A licensed electrical contractor with over a decade of hands-on experience, Chris personally ensures every job is done to code — and done right the first time.
                </p>
                <p>
                  From Choctaw to all across the OKC metro, Chris and his team have built a reputation for showing up on time, being straight with customers, and standing behind their work. When you call Early Birds, you&apos;re talking to your neighbor — not a call center.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Meet the crew */}
      <section className="py-16 bg-navy-900 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-4">
              <div className="w-8 h-px bg-electric-500" />
              Meet the Crew
              <div className="w-8 h-px bg-electric-500" />
            </div>
            <h2 className="text-3xl lg:text-4xl font-black text-white leading-tight">
              The Team Behind <span className="gradient-text">Early Birds</span>
            </h2>
            <p className="text-slate-400 text-lg mt-4 max-w-2xl mx-auto">
              Local electricians you&apos;ll actually see at your door: uniformed, licensed and insured, rolling up in the green trucks.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <Image
              src="/team/hero-crew.jpg"
              alt="The Early Birds Electric crew with one of our service trucks"
              width={1920}
              height={1440}
              sizes="(max-width: 768px) 100vw, 600px"
              className="w-full h-auto rounded-2xl border border-white/10"
            />
            <Image
              src="/team/truck-side.jpg"
              alt="Early Birds Electric service truck"
              width={1200}
              height={900}
              sizes="(max-width: 768px) 100vw, 600px"
              className="w-full h-auto rounded-2xl border border-white/10"
            />
          </div>
        </div>
      </section>

      {/* Story section */}
      <section className="py-20 bg-navy-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Text */}
            <div>
              <h2 className="text-3xl lg:text-4xl font-black text-white mb-6">
                Started Right, Built to Last
              </h2>
              <div className="space-y-5 text-slate-300 leading-relaxed">
                <p>
                  Early Birds Electric was founded in 2013 by Chris Pinnick with one simple
                  idea: do the job right and treat every customer the way you&apos;d want to be
                  treated. Starting as a small residential electrical company in Choctaw,
                  Oklahoma, we&apos;ve grown into one of the most trusted electrical contractors
                  in the OKC metro area.
                </p>
                <p>
                  Over the past {COMPANY.yearsInBusiness}{" "}years, we&apos;ve completed hundreds of permitted projects
                  ranging from simple outlet repairs to complete home rewires and commercial
                  buildouts. Our BuildZoom score of 99 puts us in the top 15% of all licensed
                  electrical contractors in Oklahoma — a ranking earned job by job.
                </p>
                <p>
                  We&apos;re not a franchise. We&apos;re not a call center. When you call Early Birds,
                  you talk to a local Oklahoma electrician who knows your neighborhood, knows
                  the code, and will give you a straight answer. That&apos;s the Early Birds way —
                  and it always will be.
                </p>
              </div>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <a
                  href={`tel:${COMPANY.phone}`}
                  className="inline-flex items-center gap-3 bg-electric-500 hover:bg-electric-400 text-navy-900 font-bold px-6 py-3 rounded-xl transition-all"
                >
                  <Phone className="w-4 h-4" />
                  {COMPANY.phone}
                </a>
                <Link
                  href="/quote"
                  className="inline-flex items-center gap-3 bg-white/5 hover:bg-white/10 border border-white/20 text-white font-bold px-6 py-3 rounded-xl transition-all"
                >
                  Virtual Estimate
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Stats / credentials card */}
            <div className="space-y-4">
              {[
                { label: "Founded", value: "2013", desc: `${COMPANY.yearsInBusiness} years serving Oklahoma` },
                { label: "License", value: "Active", desc: "OK License CON-008428 / #092897" },
                { label: "BBB Rating", value: "A+", desc: "Better Business Bureau" },
                { label: "BuildZoom Score", value: "99", desc: "Top 15% of OK contractors" },
                { label: "Reviews", value: "5.0★", desc: "5-star rated on Google & Facebook" },
                { label: "Projects", value: "500+", desc: "Permitted electrical projects" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-6 bg-navy-800/60 border border-white/10 rounded-xl p-5 hover:border-electric-500/30 transition-colors"
                >
                  <div className="w-16 h-16 bg-electric-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="font-black text-electric-500 text-lg">{item.value}</span>
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">{item.label}</div>
                    <div className="text-slate-400 text-xs">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-navy-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-black text-white mb-4">How We Work</h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              These aren&apos;t just values on a wall. They&apos;re the way every Early Birds electrician
              shows up to every single job.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((v) => (
              <div
                key={v.title}
                className="bg-navy-800/60 border border-white/10 rounded-2xl p-6 hover:border-electric-500/30 transition-colors"
              >
                <div className="w-12 h-12 bg-electric-500/15 rounded-xl flex items-center justify-center mb-5">
                  <v.icon className="w-6 h-6 text-electric-500" />
                </div>
                <h3 className="font-bold text-white mb-3">{v.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Licensing section */}
      <section className="py-20 bg-navy-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-electric-500/5 border border-electric-500/20 rounded-2xl p-10">
            <Zap className="w-12 h-12 text-electric-500 mx-auto mb-6" />
            <h2 className="text-3xl font-black text-white mb-4">
              Licensed, Insured & Oklahoma Proud
            </h2>
            <p className="text-slate-300 leading-relaxed mb-6">
              Every Early Birds electrician is a licensed professional who has passed the
              Oklahoma Construction Industries Board exam and carries all required certifications.
              We maintain full general liability insurance so you&apos;re protected on every job.
            </p>
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              {[
                "Oklahoma Electrical License #092897",
                "Contractor License CON-008428",
                "Fully Insured",
                "Background Checked",
                "Continuing Education",
              ].map((badge) => (
                <span
                  key={badge}
                  className="bg-electric-500/10 border border-electric-500/30 text-electric-400 text-sm font-medium px-4 py-1.5 rounded-full"
                >
                  {badge}
                </span>
              ))}
            </div>
            <a
              href={`tel:${COMPANY.phone}`}
              className="inline-flex items-center gap-3 bg-electric-500 hover:bg-electric-400 text-navy-900 font-black px-8 py-4 rounded-2xl transition-all hover:shadow-lg hover:shadow-electric-500/30"
            >
              <Phone className="w-5 h-5" />
              Call Us Today
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
