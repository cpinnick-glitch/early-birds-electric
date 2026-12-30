"use client";

import Link from "next/link";
import { clock, hoursText } from "@/lib/clock/time";
import { useClock } from "./useClock";

const btn = "min-h-16 w-full rounded-2xl border-[3px] border-black px-3 text-xl font-extrabold disabled:opacity-50";

/** Dispatch, Arrive, Done: the same words ServiceTitan uses. Needs the website clock. */
export function JobTimer({ jobId }: { jobId: number }) {
  const { view, error, busy, elapsed, send, reload } = useClock();
  if (!view && error)
    return (
      <p className="mt-5 rounded-xl border-[3px] border-black bg-red-100 p-4 text-lg font-semibold" role="alert">
        {error}{" "}
        <button type="button" onClick={() => void reload()} className="min-h-12 underline underline-offset-4">
          Try again
        </button>
      </p>
    );
  if (!view || (!view.on && view.status === "out")) return null;
  const mine = view.job?.jobId === jobId ? view.job : null;
  const other = view.job && !mine ? view.job : null;
  const done = view.jobsDone.filter((j) => j.jobId === jobId && j.start !== null);
  const now = view.now + elapsed;
  const meals = (from: number, to: number) => view.meals.reduce((t, m) => t + Math.max(0, Math.min(m.end ?? to, to) - Math.max(m.start, from)), 0);
  const min = (from: number, to: number) => Math.max(0, Math.round((to - from - meals(from, to)) / 60000));
  const waiting = busy !== "";
  const go = (a: "job-enroute" | "job-start" | "job-finish", id = jobId) => void send(a, { jobId: id });

  return (
    <section aria-label="Job time" className="mt-5 rounded-2xl border-[3px] border-black bg-white p-4">
      <h2 className="text-2xl font-bold">Job time</h2>
      <div className="text-lg" role="status">
        {mine?.start != null && (
          <p>
            Arrived {clock(mine.start)} · <b className="tabular-nums">{hoursText(min(mine.start, now))}</b>
          </p>
        )}
        {mine && mine.start === null && <p>Dispatched at {clock(mine.enroute ?? now)}</p>}
        {done.map((j) => (
          <p key={j.id}>
            {clock(j.start as number)} to {clock(j.end as number)} · {hoursText(j.minutes)}
          </p>
        ))}
      </div>
      {error && (
        <p className="mt-3 rounded-xl border-[3px] border-black bg-red-100 p-3 text-lg font-semibold" role="alert">
          {error}
        </p>
      )}
      {view.status === "out" ? (
        <p className="mt-2 text-lg">
          <Link href="/tech" className="font-bold underline underline-offset-4">
            Clock in
          </Link>{" "}
          first to track time on this job.
        </p>
      ) : view.status === "meal" ? (
        <p className="mt-2 text-lg">You&apos;re on your meal. End it on the My jobs page.</p>
      ) : other ? (
        <div className="mt-2 text-lg">
          You&apos;re still {other.start === null ? "on the way to" : "on"}{" "}
          <Link href={`/tech/job/${other.jobId}`} className="font-bold underline underline-offset-4">
            {other.customer}
          </Link>
          .
          <button type="button" disabled={waiting} onClick={() => go("job-finish", other.jobId)} className={`${btn} mt-3 bg-white`}>
            {busy === "job-finish" ? "Saving…" : other.start === null ? "I'm not going there" : `Done with ${other.customer}`}
          </button>
        </div>
      ) : (
        <div className="mt-3 grid gap-3">
          {!mine && (
            <button type="button" disabled={waiting} onClick={() => go("job-enroute")} className={`${btn} bg-white`}>
              {busy === "job-enroute" ? "Saving…" : "Dispatch"}
            </button>
          )}
          {(!mine || mine.start === null) && (
            <button type="button" disabled={waiting} onClick={() => go("job-start")} className={`${btn} bg-lime`}>
              {busy === "job-start" ? "Saving…" : done.length ? "Arrive again" : "Arrive"}
            </button>
          )}
          {mine && mine.start === null && (
            <button type="button" disabled={waiting} onClick={() => go("job-finish")} className={`${btn} bg-white`}>
              {busy === "job-finish" ? "Saving…" : "Not going"}
            </button>
          )}
          {mine?.start != null && (
            <button type="button" disabled={waiting} onClick={() => go("job-finish")} className={`${btn} bg-black text-white`}>
              {busy === "job-finish" ? "Saving…" : "Done"}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
