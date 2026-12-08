import Image from "next/image";

export function MeetTheCrew() {
  return (
    <section className="py-16 bg-paper">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl lg:text-4xl font-black text-ink leading-tight">
            Local Electricians. <span className="gradient-text">Real People.</span>
          </h2>
        </div>
        <Image
          src="/team/hero-crew.jpg"
          alt="The Early Birds Electric crew with one of our service trucks"
          width={1920}
          height={1440}
          sizes="(max-width: 1152px) 100vw, 1104px"
          className="w-full h-auto rounded-[14px] border border-ink/15 shadow-2xl"
        />
        <p className="text-center text-ink/75 text-lg mt-6">
          The same licensed, uniformed team shows up at your door. Text or call us when you need help.
        </p>
      </div>
    </section>
  );
}
