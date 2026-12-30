"use client";

import { useState } from "react";
import { AlertTriangle, Clock } from "lucide-react";
import type { ClockView } from "@/lib/clock/view";
import { addDays, clock, hoursText } from "@/lib/clock/time";
import { OVER_12 } from "@/lib/clock/rules";
import { useClock } from "./useClock";

const dayFmt = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "short", day: "numeric" });
const dayName = (d: string) => dayFmt.format(new Date(`${d}T12:00:00Z`));
const big = "min-h-16 w-full rounded-2xl border-[3px] border-black px-4 text-2xl font-extrabold active:translate-y-[1px] disabled:opacity-50";

/** Clock in, meals and clock out. Shows only for people the office has switched on, or who still have time running. */
export function TimeClock() {
  const { view, error, busy, elapsed, send, reload } = useClock();
  const [confirmOut, setConfirmOut] = useState(false);
  const [asking, setAsking] = useState(false);

  // The "are you sure" box never carries over to the next shift.
  if (confirmOut && view && view.status !== "in") setConfirmOut(false);

  if (!view) {
    if (!error) return null;
    return (
      <div className="mt-6 rounded-xl border-[3px] border-black bg-red-100 p-4 text-lg font-semibold" role="alert">
        {error}{" "}
        <button type="button" onClick={() => void reload()} className="min-h-12 underline underline-offset-4">
          Try again
        </button>
      </div>
    );
  }
  if (!view.on && view.status === "out" && view.forgotten.length === 0 && view.earlierToday.length === 0) return null;

  const more = Math.floor(elapsed / 60000);
  const working = view.status === "in";
  const paid = view.paidSoFar + (working ? more : 0);
  const week = view.weekPaid + (working ? more : 0);
  const mealMin = view.mealStart === null ? 0 : Math.max(0, Math.floor((view.now + elapsed - view.mealStart) / 60000));
  const waiting = busy !== "";

  return (
    <section aria-label="Time clock" className="mt-6 rounded-2xl border-[3px] border-black bg-white p-4 shadow-[5px_5px_0_#000]">
      <h2 className="flex items-center gap-2 text-2xl font-bold">
        <Clock className="h-7 w-7 shrink-0" /> Time clock
      </h2>

      {view.forgotten.map((f) => (
        <p key={`${f.date}-${f.in}`} className="mt-3 flex gap-3 rounded-xl border-[3px] border-black bg-red-100 p-3 text-lg font-semibold">
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0" />
          <span>
            You didn&apos;t clock out on {dayName(f.date)}. {f.asked ? "The office has your note." : "Tell the office what time you left, or those hours won't be counted."}
          </span>
        </p>
      ))}

      <div className="mt-3" role="status">
        {view.status === "out" && (
          <p className="text-xl font-bold">
            {view.earlierToday.length ? `Clocked out at ${clock(view.earlierToday[view.earlierToday.length - 1].out)}` : "You're not clocked in."}
          </p>
        )}
        {view.status !== "out" && view.shiftIn !== null && (
          <>
            <p className="text-xl font-bold">{working ? `Clocked in at ${clock(view.shiftIn)}` : `On your meal since ${clock(view.mealStart ?? view.now)} (${mealMin} min)`}</p>
            <p className="text-3xl font-extrabold tabular-nums">{hoursText(paid)}</p>
          </>
        )}
        <p className="text-lg text-neutral-700">This week: {hoursText(week)}</p>
      </div>

      {view.job && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-lg font-semibold">
          <span>
            {view.job.start === null ? "On the way to" : "Working on"} {view.job.customer}
          </span>
          {working && (
            <button type="button" disabled={waiting} onClick={() => view.job && void send("job-finish", { jobId: view.job.jobId })} className="min-h-12 rounded-xl border-[3px] border-black bg-white px-3 font-bold disabled:opacity-50">
              {busy === "job-finish" ? "Saving…" : view.job.start === null ? "Not going" : "Done with job"}
            </button>
          )}
        </div>
      )}
      {view.status === "in" && view.meals.length === 0 && paid >= 330 && <p className="mt-3 rounded-xl bg-amber-100 p-3 text-lg font-semibold">No meal logged yet today.</p>}
      {view.status === "meal" && <p className="mt-3 rounded-xl bg-neutral-100 p-3 text-lg">You&apos;re off the clock. Tap End meal when you&apos;re back to work.</p>}
      {view.flags.includes(OVER_12) && <p className="mt-3 rounded-xl bg-amber-100 p-3 text-lg font-semibold">You&apos;ve been clocked in over 12 hours. If you already quit for the day, clock out and tell the office what time you left.</p>}

      {error && (
        <p className="mt-3 rounded-xl border-[3px] border-black bg-red-100 p-3 text-lg font-semibold" role="alert">
          {error}
        </p>
      )}

      <div className="mt-4 grid gap-3">
        {view.status === "out" && view.on && (
          <button type="button" disabled={waiting} onClick={() => void send("in")} className={`${big} bg-lime`}>
            {busy === "in" ? "Saving…" : "Clock in"}
          </button>
        )}
        {view.status === "meal" && (
          <button type="button" disabled={waiting} onClick={() => void send("meal-end")} className={`${big} bg-lime`}>
            {busy === "meal-end" ? "Saving…" : "End meal"}
          </button>
        )}
        {view.status === "in" && !confirmOut && (
          <>
            <button type="button" disabled={waiting} onClick={() => void send("meal-start")} className={`${big} bg-white`}>
              {busy === "meal-start" ? "Saving…" : "Start meal"}
            </button>
            <button type="button" disabled={waiting} onClick={() => setConfirmOut(true)} className={`${big} bg-black text-white`}>
              Clock out
            </button>
          </>
        )}
        {view.status === "in" && confirmOut && (
          <div className="rounded-xl border-[3px] border-black bg-amber-100 p-3">
            <p className="text-xl font-bold">Clock out for the day?</p>
            {view.job && <p className="mt-1 text-lg">This also ends your time on {view.job.customer}.</p>}
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={waiting}
                onClick={() =>
                  void send("out").then((ok) => {
                    if (ok) setConfirmOut(false);
                  })
                }
                className={`${big} bg-black text-white`}
              >
                {busy === "out" ? "Saving…" : "Clock out"}
              </button>
              <button type="button" disabled={waiting} onClick={() => setConfirmOut(false)} className={`${big} bg-white`}>
                Not yet
              </button>
            </div>
          </div>
        )}
      </div>

      {asking ? (
        <AskFix view={view} busy={busy === "ask-fix"} onCancel={() => setAsking(false)} onSend={(date, text) => send("ask-fix", { date, text })} />
      ) : (
        <button type="button" onClick={() => setAsking(true)} className="mt-3 min-h-12 text-lg font-semibold underline underline-offset-4">
          Something wrong with your time?
        </button>
      )}
    </section>
  );
}

function AskFix({ view, busy, onCancel, onSend }: { view: ClockView; busy: boolean; onCancel: () => void; onSend: (date: string, text: string) => Promise<boolean> }) {
  const [date, setDate] = useState(view.forgotten[0]?.date ?? view.today);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const input = "mt-1 min-h-14 w-full rounded-xl border-[3px] border-black bg-white p-3 text-lg";
  if (sent)
    return (
      <div className="mt-4 rounded-xl border-[3px] border-black bg-lime p-3 text-lg font-bold" role="status">
        Sent to the office. They have to fix it before your hours change.
        <button type="button" onClick={onCancel} className="ml-3 min-h-12 underline underline-offset-4">
          OK
        </button>
      </div>
    );
  return (
    <form
      className="mt-4 rounded-xl border-[3px] border-black bg-neutral-100 p-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim().length >= 5) void onSend(date, text).then((ok) => ok && setSent(true));
      }}
    >
      <label className="block text-lg font-bold">
        What day?
        <input type="date" required value={date} min={addDays(view.today, -35)} max={view.today} onChange={(e) => setDate(e.target.value)} className={input} />
      </label>
      <label className="mt-3 block text-lg font-bold">
        What needs to be fixed?
        <textarea required minLength={5} maxLength={300} rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Example: Forgot to clock out. Left at 5:15." className={input} />
      </label>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button type="submit" disabled={busy || text.trim().length < 5} className="min-h-14 rounded-xl border-[3px] border-black bg-lime text-lg font-bold disabled:opacity-50">
          {busy ? "Sending…" : "Send"}
        </button>
        <button type="button" onClick={onCancel} className="min-h-14 rounded-xl border-[3px] border-black bg-white text-lg font-bold">
          Cancel
        </button>
      </div>
    </form>
  );
}
