import Image from "next/image";

export function MeetTheCrew() {
  return (
    <section className="py-16 bg-navy-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-electric-500 text-sm font-bold uppercase tracking-widest mb-3">
            <div className="w-8 h-px bg-electric-500" />
            Meet the Crew
            <div className="w-8 h-px bg-electric-500" />
          </div>
          <h2 className="text-3xl lg:text-4xl font-black text-white leading-tight">
            Local Electricians. <span className="gradient-text">Real People.</span>
          </h2>
        </div>
        <Image
          src="/team/hero-crew.jpg"
          alt="The Early Birds Electric crew with one of our service trucks"
          width={1920}
          height={1440}
          sizes="(max-width: 1152px) 100vw, 1104px"
          className="w-full h-auto rounded-3xl border border-white/10 shadow-2xl shadow-black/60"
        />
        <p className="text-center text-slate-400 text-lg mt-6">
          The same licensed, uniformed team shows up at your door. Text or call us when you need help.
        </p>
      </div>
    </section>
  );
}
