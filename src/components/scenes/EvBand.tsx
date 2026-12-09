import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SceneVideo } from "./SceneVideo";

/** Split band: the charger clip on one side, plain copy on the other. */
export function EvBand() {
  return (
    <section className="bg-ink text-paper border-b-[3px] border-ink" aria-labelledby="ev-heading">
      <div className="grid lg:grid-cols-2">
        <div className="relative aspect-video lg:aspect-auto lg:min-h-[78vh] overflow-hidden border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-ink">
          <SceneVideo name="ev" />
        </div>
        <div className="flex items-center">
          <div className="px-5 sm:px-8 lg:px-14 py-14">
            <p className="font-display font-black text-lime text-2xl">EV chargers</p>
            <h2 id="ev-heading" className="mt-1 text-paper text-6xl sm:text-7xl lg:text-8xl leading-[0.85]">Plug in at home.</h2>
            <p className="mt-5 text-lg leading-relaxed max-w-lg">
              We install Level 2 EV chargers on a dedicated 240-volt circuit, check that your panel can carry the load,
              and upgrade it if it can&apos;t.
            </p>
            <Link href="/services/ev-charger-installation" className="mt-7 btn btn-lime">
              EV charger installation <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
