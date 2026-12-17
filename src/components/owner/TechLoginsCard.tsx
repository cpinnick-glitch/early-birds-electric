"use client";

import { useCallback, useEffect, useState } from "react";
import type { TechSummary } from "@/lib/tech/admin";
import { Badge, Card, Empty, SectionError } from "./ui";
import { dateTime } from "./format";

type StTech = { id: number; name: string };

/** Who can sign in to the tech invoice tool (earlybirdselectric.com/tech), their saved PINs, and setup emails. */
export function TechLoginsCard() {
  const [techs, setTechs] = useState<TechSummary[] | null>(null);
  const [stTechs, setStTechs] = useState<StTech[]>([]);
  const [error, setError] = useState("");
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const [form, setForm] = useState({ stTechId: "", name: "", email: "" });

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/owner/tech-logins", { cache: "no-store" });
      const d = (await r.json()) as { techs?: TechSummary[]; serviceTitanTechs?: StTech[]; error?: string };
      if (!r.ok) setError(d.error ?? "Couldn't load tech logins.");
      else {
        setError("");
        setTechs(d.techs ?? []);
        setStTechs(d.serviceTitanTechs ?? []);
      }
    } catch {
      setError("Couldn't load tech logins.");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load once when the card mounts
    void load();
  }, [load]);

  async function act(body: Record<string, unknown>, key: string, done: string) {
    setBusy(key);
    setNote("");
    try {
      const r = await fetch("/api/owner/tech-logins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const d = (await r.json().catch(() => ({}))) as { error?: string };
      setNote(r.ok ? done : (d.error ?? "Something went wrong."));
      if (r.ok) await load();
      return r.ok;
    } finally {
      setBusy("");
    }
  }

  const onList = new Set((techs ?? []).map((t) => t.stTechId));

  return (
    <Card
      id="tech-logins"
      title="Tech logins"
      subtitle="Who can build invoices at earlybirdselectric.com/tech. PINs are saved encrypted. Only you can see them here."
    >
      {error ? (
        <SectionError message={error} />
      ) : !techs ? (
        <p className="text-sm text-slate-400">Loading…</p>
      ) : (
        <>
          {note && <p className="mb-3 rounded-lg bg-white/10 px-3 py-2 text-sm text-white">{note}</p>}
          {techs.length === 0 ? (
            <Empty>No techs added yet.</Empty>
          ) : (
            <ul className="grid gap-3">
              {techs.map((t) => (
                <li key={t.username} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-white">{t.name}</div>
                      <div className="text-sm text-slate-400">{t.email}</div>
                    </div>
                    {t.hasPin ? (
                      <Badge tone="green">PIN set {t.pinSetAt ? dateTime(t.pinSetAt) : ""}</Badge>
                    ) : t.setupPending ? (
                      <Badge tone="yellow">Email sent {t.setupSentAt ? dateTime(t.setupSentAt) : ""}, waiting on them</Badge>
                    ) : (
                      <Badge tone="gray">No PIN yet</Badge>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    {t.hasPin && (
                      <button
                        type="button"
                        onClick={() => setShown((s) => ({ ...s, [t.username]: !s[t.username] }))}
                        className="rounded-lg border border-white/20 px-3 py-1.5 text-white hover:bg-white/10"
                      >
                        {shown[t.username] ? `PIN: ${t.pin ?? "can't read"}` : "Show PIN"}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!!busy}
                      onClick={() => {
                        if (confirm(`Email ${t.name} a link to ${t.hasPin ? "pick a new" : "set their"} PIN at ${t.email}?`))
                          void act({ action: "send", username: t.username }, `send-${t.username}`, `Setup email sent to ${t.name}.`);
                      }}
                      className="rounded-lg border border-white/20 px-3 py-1.5 text-white hover:bg-white/10 disabled:opacity-50"
                    >
                      {busy === `send-${t.username}` ? "Sending…" : t.hasPin ? "Send new PIN link" : "Send setup email"}
                    </button>
                    <button
                      type="button"
                      disabled={!!busy}
                      onClick={() => {
                        if (confirm(`Remove ${t.name}? They won't be able to sign in anymore.`))
                          void act({ action: "remove", username: t.username }, `rm-${t.username}`, `${t.name} removed.`);
                      }}
                      className="rounded-lg px-3 py-1.5 text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <form
            className="mt-5 grid gap-2 rounded-xl border border-white/10 p-3 sm:grid-cols-[1fr_1fr_auto]"
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await act(
                { action: "add", stTechId: Number(form.stTechId), name: form.name, email: form.email },
                "add",
                `${form.name} added. Tap "Send setup email" when you're ready.`,
              );
              if (ok) setForm({ stTechId: "", name: "", email: "" });
            }}
          >
            <div className="text-sm font-semibold text-white sm:col-span-3">Add a tech</div>
            <select
              required
              value={form.stTechId}
              onChange={(e) => {
                const st = stTechs.find((s) => String(s.id) === e.target.value);
                setForm((f) => ({ ...f, stTechId: e.target.value, name: st?.name ?? f.name }));
              }}
              className="rounded-lg border border-white/20 bg-slate-900 px-3 py-2 text-white"
            >
              <option value="">ServiceTitan tech…</option>
              {stTechs.map((s) => (
                <option key={s.id} value={s.id} disabled={onList.has(s.id)}>
                  {s.name}
                  {onList.has(s.id) ? " (added)" : ""}
                </option>
              ))}
            </select>
            <input
              required
              type="email"
              placeholder="Their email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="rounded-lg border border-white/20 bg-slate-900 px-3 py-2 text-white"
            />
            <button type="submit" disabled={!!busy} className="rounded-lg bg-lime px-4 py-2 font-semibold text-black disabled:opacity-50">
              {busy === "add" ? "Adding…" : "Add"}
            </button>
          </form>
        </>
      )}
    </Card>
  );
}
