"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { OVER_12, activeShift, dayFlags, emptyDay, jobMinutes, paidMinutes, weekTotals, type Day, type Week } from "@/lib/clock/rules";
import { addDays, clock, dayOf, hm, hoursDecimal, hoursText, weekStartOf } from "@/lib/clock/time";
import { Badge, Card, Empty, SectionError } from "./ui";

type Person = { username: string; name: string; on: boolean; changedAt: number; hasLogin: boolean; weeks: Week[] };
type Data = { now: number; today: string; weeks: string[]; people: Person[] };
const dayFmt = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" });
const dayName = (d: string) => dayFmt.format(new Date(`${d}T12:00:00Z`));
const stampFmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const btn = "min-h-11 rounded-lg border border-white/20 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-50";

type Fresh = { weeks: Record<string, Week>; people: Record<string, { on: boolean; changedAt: number }> };
/** Storage can lag a few seconds after a save, so what was just saved wins over an older copy. */
const newer = (d: Data, f: Fresh): Data => ({
  ...d,
  people: d.people.map((p) => {
    const own = f.people[p.username];
    return {
      ...p,
      ...(own && own.changedAt > p.changedAt ? own : {}),
      weeks: p.weeks.map((w) => {
        const saved = f.weeks[`${p.username} ${w.weekStart}`];
        return saved && saved.rev > w.rev ? saved : w;
      }),
    };
  }),
});

export function Timesheet() {
  const justSaved = useRef<Fresh>({ weeks: {}, people: {} });
  const opener = useRef<HTMLElement | null>(null);
  // The same save keeps the same id until it gets an answer, so sending it twice can't count twice.
  const pending = useRef<{ key: string; id: string } | null>(null);
  const [week, setWeek] = useState(() => weekStartOf(dayOf(Date.now())));
  const [two, setTwo] = useState(false);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [edit, setEdit] = useState<{ username: string; name: string; date: string; day: Day; rev: number } | null>(null);
  const query = `week=${week}&weeks=${two ? 2 : 1}`;

  const latest = useRef(0);
  const load = useCallback(async () => {
    const mine = ++latest.current; // a slow answer for a week that's no longer on screen is ignored
    try {
      const r = await fetch(`/api/owner/timesheet?${query}`, { cache: "no-store" });
      if (r.status === 401) {
        window.location.href = "/owner";
        return;
      }
      const d = (await r.json()) as Data & { error?: string };
      if (mine !== latest.current) return;
      if (!r.ok) throw new Error(d.error);
      setData(newer(d, justSaved.current));
      setError("");
    } catch (e) {
      if (mine === latest.current) setError((!(e instanceof TypeError) && (e as Error).message) || "Couldn't load the timesheets. Check your connection.");
    }
  }, [query]);

  useEffect(() => {
    void load();
  }, [load]);

  async function post(body: Record<string, unknown>, done: string): Promise<string> {
    setNote("");
    try {
      const key = JSON.stringify(body);
      if (pending.current?.key !== key) pending.current = { key, id: crypto.randomUUID() };
      const r = await fetch("/api/owner/timesheet", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, requestId: pending.current.id }) });
      const d = (await r.json().catch(() => ({}))) as { error?: string; week?: Week; person?: { username: string; on: boolean; changedAt: number } };
      if (r.status < 500) pending.current = null;
      if (!r.ok) return d.error ?? "That didn't save. Try again.";
      if (d.week) justSaved.current.weeks[`${d.week.username} ${d.week.weekStart}`] = d.week;
      if (d.person) justSaved.current.people[d.person.username] = { on: d.person.on, changedAt: d.person.changedAt };
      setData((old) => old && newer(old, justSaved.current)); // show the saved version right away
      setNote(done);
      void load();
      return "";
    } catch {
      return "That didn't save. Check your connection and try again.";
    }
  }

  const closeEdit = useCallback(() => {
    setEdit(null);
    setTimeout(() => opener.current?.focus(), 0);
  }, []);

  const fresh = data && data.weeks[0] === week && data.weeks.length === (two ? 2 : 1) ? data : null;
  return (
    <main className="mx-auto max-w-4xl px-4 pb-20 pt-6">
      <Link href="/owner/dashboard" className="inline-flex min-h-11 items-center gap-2 font-semibold text-white">
        <ArrowLeft className="h-5 w-5" /> Dashboard
      </Link>
      <h1 className="mt-2 text-3xl font-bold text-white">Timesheets</h1>
      <p className="mt-1 text-sm text-slate-400">Hours from the website clock only. Anyone still on the ServiceTitan clock won&apos;t show up here. Weeks run Sunday to Saturday. Meals aren&apos;t paid.</p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button type="button" aria-label="Earlier" className={btn} onClick={() => setWeek(addDays(week, -7))}>
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="min-w-44 text-center font-semibold text-white">
          {dayName(week)} to {dayName(addDays(week, two ? 13 : 6))}
        </span>
        <button type="button" aria-label="Later" className={btn} disabled={!data || addDays(week, two ? 7 : 0) >= weekStartOf(data.today)} onClick={() => setWeek(addDays(week, 7))}>
          <ChevronRight className="h-5 w-5" />
        </button>
        <button type="button" className={btn} aria-pressed={two} onClick={() => {
            // Two weeks means this one and the one before it.
            setWeek(addDays(week, two ? 7 : -7));
            setTwo(!two);
          }}>
          {two ? "Show 1 week" : "Show 2 weeks"}
        </button>
        <a href={`/api/owner/timesheet?${query}&format=csv`} className={`${btn} inline-flex items-center gap-2`}>
          <Download className="h-4 w-4" /> Download for payroll
        </a>
      </div>

      {note && (
        <p className="mt-4 rounded-lg bg-electric-500/15 px-3 py-2 text-sm font-semibold text-white" role="status">
          {note}
        </p>
      )}
      {error && (
        <div className="mt-4" role="alert">
          <SectionError message={error} />
        </div>
      )}
      {!fresh && !error && <p className="mt-6 text-slate-400">Loading…</p>}

      <div className="mt-6 grid gap-5">
        {fresh?.people
          .filter((p) => p.on || p.weeks.some((w) => Object.values(w.days).some((d) => d.shifts.length || d.requests.length)))
          .map((p) => (
            <PersonCard key={p.username} p={p} data={fresh} onEdit={(date, day, rev) => {
              opener.current = document.activeElement as HTMLElement | null;
              setEdit({ username: p.username, name: p.name, date, day, rev });
            }} post={post} />
          ))}
        {fresh && !fresh.people.some((p) => p.on) && <Empty>Nobody is on the website clock yet. Turn it on below when you&apos;re ready.</Empty>}
        {fresh && (
          <Card title="Who uses the website clock" subtitle="Turn it on at the start of a pay period, and have them stop using the ServiceTitan clock the same day.">
            <ul className="grid gap-2">
              {fresh.people
                .filter((p) => p.hasLogin || p.on)
                .map((p) => (
                  <li key={p.username} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 p-3">
                    <span className="font-semibold text-white">
                      {p.name} <Badge tone={p.on ? "green" : "gray"}>{p.on ? "On" : "Off"}</Badge>
                    </span>
                    <button
                      type="button"
                      className={btn}
                      onClick={() => {
                        const msg = p.on ? `Turn the website clock off for ${p.name}? Their saved hours stay here.` : `Turn the website clock on for ${p.name}? They should stop clocking in on ServiceTitan.`;
                        if (window.confirm(msg)) void post({ action: p.on ? "clock-off" : "clock-on", username: p.username }, `Website clock is ${p.on ? "off" : "on"} for ${p.name}.`).then((e) => e && setError(e));
                      }}
                    >
                      Turn {p.on ? "off" : "on"}
                    </button>
                  </li>
                ))}
            </ul>
          </Card>
        )}
      </div>

      {edit && (
        <EditDay
          key={`${edit.username}-${edit.date}`}
          {...edit}
          onClose={closeEdit}
          onSave={async (shifts, reason) => {
            const err = await post({ action: "edit-day", username: edit.username, date: edit.date, rev: edit.rev, shifts, reason }, `Saved ${edit.name}'s time for ${dayName(edit.date)}.`);
            if (!err) closeEdit();
            else if (err.startsWith("This time changed")) {
              closeEdit();
              await load();
              setNote(err);
              return "";
            }
            return err;
          }}
        />
      )}
    </main>
  );
}

function PersonCard({ p, data, onEdit, post }: { p: Person; data: Data; onEdit: (date: string, day: Day, rev: number) => void; post: (b: Record<string, unknown>, done: string) => Promise<string> }) {
  const [showLog, setShowLog] = useState(false);
  const [err, setErr] = useState("");
  const totals = p.weeks.map((w) => weekTotals(w));
  const sum = (k: "total" | "regular" | "overtime") => totals.reduce((t, x) => t + x[k], 0);
  const on = p.weeks.map((w) => activeShift(w, data.now)).find(Boolean);
  return (
    <Card
      title={p.name}
      subtitle={`${hoursDecimal(sum("total"))} hours (${hoursDecimal(sum("regular"))} regular, ${hoursDecimal(sum("overtime"))} over 40)`}
      right={
        <span className="flex flex-wrap gap-2">
          {on && <Badge tone="green">On the clock since {clock(on.shift.in)}</Badge>}
          {totals.some((t) => t.incomplete) && !on && <Badge tone="red">Not complete</Badge>}
        </span>
      }
    >
      {err && <p className="mb-3 text-sm font-semibold text-red-300" role="alert">{err}</p>}
      <ul className="divide-y divide-grey-700">
        {p.weeks.flatMap((w) =>
          Array.from({ length: 7 }, (_, i) => addDays(w.weekStart, i))
            .filter((d) => d <= data.today)
            .map((date) => {
              const day = w.days[date] ?? emptyDay();
              const flags = dayFlags(date, day, data.now);
              return (
                <li key={date} className="flex flex-wrap items-start justify-between gap-2 py-3">
                  <div className="min-w-0 flex-1 text-sm text-slate-200">
                    <div className="font-semibold text-white">
                      {dayName(date)}
                      {day.shifts.some((s) => s.out !== null) && <span className="ml-2 tabular-nums text-electric-400">{hoursDecimal(day.shifts.reduce((t, s) => t + paidMinutes(s), 0))} hours</span>}
                    </div>
                    {day.shifts.length === 0 && <div className="text-slate-400">No time</div>}
                    {day.shifts.map((s) => (
                      <div key={s.id} className="tabular-nums">
                        {clock(s.in)} to {s.out === null ? (data.now - s.in > 16 * 3600000 ? "missing" : "now") : clock(s.out)}
                        {s.meals.map((m, k) => (
                          <span key={k} className="text-slate-400">
                            {" "}
                            · meal {clock(m.start)} to {m.end === null ? (data.now - s.in > 16 * 3600000 ? "missing" : "now") : clock(m.end)}
                          </span>
                        ))}
                      </div>
                    ))}
                    {day.jobs.map((j) => (
                      <div key={j.id} className="text-slate-400">
                        #{j.jobNumber} {j.customer}: {j.start === null ? "on the way only" : j.end === null && (!on || j.start < on.shift.in) ? "never finished" : hoursText(jobMinutes(j, day, j.end === null ? data.now : undefined))}
                        {j.enroute !== null && j.start !== null && ` (drive ${hoursText(Math.max(0, Math.round((j.start - j.enroute) / 60000)))})`}
                      </div>
                    ))}
                    {day.requests
                      .filter((r) => !r.done)
                      .map((r) => (
                        <div key={r.id} className="mt-2 rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-2 text-yellow-100">
                          {p.name} says: {r.text}
                          <button type="button" className={`${btn} ml-2`} onClick={() => void post({ action: "request-done", username: p.username, date, id: r.id }, "Marked done.").then(setErr)}>
                            Mark done
                          </button>
                        </div>
                      ))}
                    {flags.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {flags.map((f) => (
                          <Badge key={f} tone={f === "Missing clock-out" || f === OVER_12 ? "red" : "yellow"}>
                            {f}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <button type="button" className={btn} aria-label={`Fix time for ${p.name} on ${dayName(date)}`} onClick={() => onEdit(date, day, w.rev)}>
                    Fix time
                  </button>
                </li>
              );
            }),
        )}
      </ul>
      <button type="button" className="mt-3 min-h-11 text-sm font-semibold text-slate-300 underline" aria-expanded={showLog} onClick={() => setShowLog(!showLog)}>
        {showLog ? "Hide" : "Show"} every punch and change
      </button>
      {showLog && (
        <ul className="mt-2 grid gap-1 text-sm text-slate-300">
          {p.weeks
            .flatMap((w) => w.log)
            .sort((a, b) => b.at - a.at)
            .map((l, i) => (
              <li key={i} className={l.role === "office" ? "text-yellow-100" : ""}>
                {stampFmt.format(l.at)} · {l.by}
                {l.role === "office" ? " (office)" : ""}: {l.what}
                {l.date !== dayOf(l.at) && ` [for ${dayName(l.date)}]`}
                {l.reason && `. Reason: ${l.reason}`}
              </li>
            ))}
        </ul>
      )}
    </Card>
  );
}

type Row = { id?: string; in: string; out: string; meals: { was?: number; start: string; end: string }[] };

function EditDay({ name, date, day, onClose, onSave }: { name: string; date: string; day: Day; onClose: () => void; onSave: (shifts: Row[], reason: string) => Promise<string> }) {
  const [rows, setRows] = useState<Row[]>(() =>
    day.shifts.length
      ? day.shifts.map((s) => ({ id: s.id, in: hm(s.in), out: s.out === null ? "" : hm(s.out), meals: s.meals.map((m) => ({ was: m.start, start: hm(m.start), end: m.end === null ? "" : hm(m.end) })) }))
      : [{ in: "", out: "", meals: [] }],
  );
  const [reason, setReason] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  const set = (n: number, p: Partial<Row>) => setRows((r) => r.map((x, i) => (i === n ? { ...x, ...p } : x)));
  const input = "min-h-11 rounded-lg border border-white/30 bg-navy-900 px-2 text-white [color-scheme:dark]";

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !box.current) return;
      const all = [...box.current.querySelectorAll<HTMLElement>("input, button:not([disabled])")];
      const at = all.indexOf(document.activeElement as HTMLElement);
      if (at === -1 || (e.shiftKey ? at === 0 : at === all.length - 1)) {
        e.preventDefault();
        all[e.shiftKey ? all.length - 1 : 0]?.focus();
      }
    };
    if (!box.current?.contains(document.activeElement)) box.current?.querySelector("input")?.focus();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/70 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label={`Fix ${name}'s time`}>
      <form
        ref={box}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-grey-600 bg-navy-800 p-5 text-sm text-slate-200"
        onSubmit={async (e) => {
          e.preventDefault();
          const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
          const long = rows.find((r) => r.in && r.out && (mins(r.out) - mins(r.in) + 1440) % 1440 > 16 * 60);
          if (long && !window.confirm("That makes a shift over 16 hours, ending the next day. Is that right?")) return;
          setBusy(true);
          setErr("");
          const problem = await onSave(rows, reason);
          setBusy(false);
          setErr(problem);
        }}
      >
        <h2 className="text-xl font-bold text-white">
          {name}, {dayName(date)}
        </h2>
        <p className="mt-1 text-slate-400">Central time. A clock-out earlier than the clock-in counts as after midnight.</p>
        {day.requests
          .filter((r) => !r.done)
          .map((r) => (
            <p key={r.id} className="mt-3 rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-2 text-yellow-100">
              {name} says: {r.text}
            </p>
          ))}
        {rows.map((r, n) => (
          <fieldset key={r.id ?? n} className="mt-4 rounded-xl border border-white/15 p-3">
            <legend className="px-1 font-semibold text-white">Shift {n + 1}</legend>
            <div className="flex flex-wrap gap-4">
              <label className="grid gap-1">
                Clock in
                <input type="time" required value={r.in} onChange={(e) => set(n, { in: e.target.value })} className={input} />
              </label>
              <label className="grid gap-1">
                Clock out
                <input type="time" value={r.out} onChange={(e) => set(n, { out: e.target.value })} className={input} />
              </label>
            </div>
            {r.meals.map((m, k) => (
              <div key={k} className="mt-3 flex flex-wrap items-end gap-4">
                <label className="grid gap-1">
                  Meal start
                  <input type="time" required value={m.start} onChange={(e) => set(n, { meals: r.meals.map((x, i) => (i === k ? { ...x, start: e.target.value } : x)) })} className={input} />
                </label>
                <label className="grid gap-1">
                  Meal end
                  <input type="time" value={m.end} onChange={(e) => set(n, { meals: r.meals.map((x, i) => (i === k ? { ...x, end: e.target.value } : x)) })} className={input} />
                </label>
                <button type="button" className={btn} onClick={() => set(n, { meals: r.meals.filter((_, i) => i !== k) })}>
                  Remove meal
                </button>
              </div>
            ))}
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={btn} onClick={() => set(n, { meals: [...r.meals, { start: "", end: "" }] })}>
                Add meal
              </button>
              <button type="button" className={`${btn} text-red-300`} onClick={() => setRows(rows.filter((_, i) => i !== n))}>
                Remove shift
              </button>
            </div>
          </fieldset>
        ))}
        <button type="button" className={`${btn} mt-3`} onClick={() => setRows([...rows, { in: "", out: "", meals: [] }])}>
          Add shift
        </button>
        <label className="mt-4 grid gap-1">
          Why are you changing it? (saved with the change)
          <input required minLength={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} className={input} />
        </label>
        {err && (
          <p className="mt-3 rounded-lg bg-red-500/15 p-2 font-semibold text-red-200" role="alert">
            {err}
          </p>
        )}
        <div className="mt-4 flex gap-2">
          <button type="submit" disabled={busy} className="min-h-11 rounded-lg bg-electric-500 px-4 font-bold text-black disabled:opacity-50">
            {busy ? "Saving…" : "Save"}
          </button>
          <button type="button" className={btn} onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
