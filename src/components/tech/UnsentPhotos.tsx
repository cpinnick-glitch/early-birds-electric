"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { isWaiting, usePhotos } from "./photoStore";

/** On every tech page: warns while photos are still waiting to reach ServiceTitan, since closing or reloading loses them. */
export function UnsentPhotos() {
  const path = usePathname();
  const waiting = usePhotos().filter(isWaiting);
  const any = waiting.length > 0;
  useEffect(() => {
    if (!any) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [any]);

  // The job page itself already shows its own photos.
  const elsewhere = waiting.filter((p) => path !== `/tech/job/${p.jobId}`);
  if (!elsewhere.length) return null;
  const jobs = [...new Set(elsewhere.map((p) => p.jobId))];
  return (
    <div className="mx-auto max-w-2xl px-4 pt-4">
      <div className="rounded-xl border-[3px] border-black bg-amber-100 p-4 text-lg font-semibold" role="status">
        <p>
          {elsewhere.some((p) => p.state === "failed") ? "Some photos didn't make it to ServiceTitan." : "Photos are still sending."} {"Don't close the website yet."}
        </p>
        {jobs.map((id, n) => (
          <Link key={id} href={`/tech/job/${id}`} className="flex min-h-12 items-center underline underline-offset-4">
            {jobs.length > 1 ? `Open job ${n + 1} with unsent photos` : "Open that job"}
          </Link>
        ))}
      </div>
    </div>
  );
}
