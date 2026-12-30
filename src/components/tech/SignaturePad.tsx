"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
type Pt = { x: number; y: number };

/** Customer signs for the finished work and the invoice total. It goes straight to the ServiceTitan job. */
export function SignaturePad({ jobId, jobNumber, customer, total, dirty }: { jobId: number; jobNumber: string; customer: string; total: number; dirty: boolean }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [hasInk, setHasInk] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [signed, setSigned] = useState<{ name: string; total: number; noted: boolean } | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Pt[][]>([]);
  const drawing = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`eb-signed-${jobId}`) ?? "null") as { name: string; total: number; noted: boolean } | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- shows "signed" again after a reload
      if (saved) setSigned(saved);
    } catch {
      /* nothing saved on this phone */
    }
  }, [jobId]);

  const redraw = () => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = c.clientWidth;
    const h = c.clientHeight;
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    ctx.scale(dpr, dpr);
    paint(ctx, strokes.current, w, h);
  };

  useEffect(() => {
    if (!open) return;
    redraw();
    window.addEventListener("resize", redraw); // turning the phone keeps the signature
    return () => window.removeEventListener("resize", redraw);
  }, [open]);

  // Points are kept as fractions of the box, so the signature survives any resize.
  const point = (e: React.PointerEvent<HTMLCanvasElement>): Pt => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  const inkLength = () => strokes.current.reduce((t, s) => t + s.slice(1).reduce((u, p, i) => u + Math.hypot(p.x - s[i].x, p.y - s[i].y), 0), 0);

  const clear = () => {
    strokes.current = [];
    setHasInk(false);
    redraw();
  };

  async function send() {
    if (sending) return;
    if (name.trim().length < 2) return setError("Type the customer's name.");
    if (!hasInk) return setError("The customer needs to sign in the box.");
    setSending(true);
    setError("");
    try {
      // Stamp the signature with our time, not the phone's, which could be set wrong.
      const time = await fetch("/api/tech/clock", { cache: "no-store" });
      if (time.status === 401) throw new Error("You got signed out. Sign in again, then have them sign.");
      if (!time.ok) throw new Error("That didn't send. Try again.");
      const signedAt = new Date(((await time.json()) as { now: number }).now);
      const page = document.createElement("canvas");
      page.width = 1200;
      page.height = 760;
      const ctx = page.getContext("2d");
      if (!ctx) throw new Error("This phone couldn't save the signature.");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, 1200, 760);
      ctx.fillStyle = "#000";
      ctx.font = "bold 40px Arial, sans-serif";
      ctx.fillText("Early Birds Electric LLC", 50, 80);
      ctx.font = "30px Arial, sans-serif";
      ctx.fillText(`Job #${jobNumber}   ${customer}`.slice(0, 70), 50, 135);
      ctx.fillText(`The work is done and I agree to the invoice total of ${money(total)} before tax.`, 50, 185);
      const box = canvas.current;
      const ratio = box ? box.clientWidth / box.clientHeight : 2;
      const w = Math.min(1100, 380 * ratio);
      ctx.save();
      ctx.translate(50, 230);
      ctx.beginPath();
      ctx.rect(0, 0, w, w / ratio); // a stroke that runs off the box can't cover the words
      ctx.clip();
      paint(ctx, strokes.current, w, w / ratio, 5);
      ctx.restore();
      ctx.fillRect(50, 630, 1100, 3);
      ctx.fillText(name.trim().slice(0, 60), 50, 675);
      ctx.fillText(signedAt.toLocaleString("en-US", { timeZone: "America/Chicago", dateStyle: "long", timeStyle: "short" }), 50, 720);
      const blob = await new Promise<Blob | null>((r) => page.toBlob(r, "image/jpeg", 0.9));
      if (!blob) throw new Error("This phone couldn't save the signature.");
      const form = new FormData();
      form.append("jobId", String(jobId));
      form.append("name", name.trim());
      form.append("total", String(total));
      form.append("file", blob, "signature.jpg");
      const res = await fetch("/api/tech/signature", { method: "POST", body: form });
      const data = (await res.json().catch(() => ({}))) as { error?: string; noted?: boolean };
      if (res.status === 401) throw new Error("You got signed out. Sign in again, then have them sign.");
      if (!res.ok) throw new Error(data.error ?? "That didn't send. Try again.");
      const done = { name: name.trim(), total, noted: data.noted !== false };
      setSigned(done);
      try {
        localStorage.setItem(`eb-signed-${jobId}`, JSON.stringify(done));
      } catch {
        /* only used to show "signed" after a reload */
      }
      setOpen(false);
      strokes.current = [];
      setHasInk(false);
    } catch (e) {
      setError(e instanceof TypeError ? "No signal. The signature is still here. Try again." : (e as Error).message);
    } finally {
      setSending(false);
    }
  }

  const changed = signed && Math.abs(signed.total - total) > 0.005;
  return (
    <section aria-label="Customer signature" className="mt-8 rounded-2xl border-[3px] border-black bg-white p-4">
      <h2 className="text-2xl font-bold">Customer signature</h2>
      {signed && (
        <p className={`mt-3 flex gap-3 rounded-xl border-[3px] border-black p-3 text-lg font-bold ${changed ? "bg-red-100" : "bg-lime"}`} role="status">
          {!changed && <Check className="h-6 w-6 shrink-0" strokeWidth={3} />}
          {changed ? `${signed.name} signed for ${money(signed.total)}, but the invoice changed. Have them sign again.` : `${signed.name} signed for ${money(signed.total)}. It's in ServiceTitan.`}
        </p>
      )}
      {signed && !changed && !signed.noted && <p className="mt-2 rounded-xl bg-amber-100 p-3 text-lg font-semibold">The signed page is on the job, but the office note didn&apos;t save. Tell the office they signed.</p>}
      {!open ? (
        <>
          <button type="button" disabled={dirty} onClick={() => setOpen(true)} className="mt-3 min-h-16 w-full rounded-2xl border-[3px] border-black bg-white text-xl font-bold active:bg-lime disabled:opacity-50">
            {signed ? "Sign again" : "Get signature"}
          </button>
          {dirty && <p className="mt-2 text-lg">Save the invoice first.</p>}
        </>
      ) : (
        <div className="mt-2">
          <p className="text-xl">
            The work is done and I agree to the invoice total of <b>{money(total)}</b> before tax.
          </p>
          <label className="mt-3 block text-lg font-bold">
            Customer&apos;s name
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="off" className="mt-1 min-h-14 w-full rounded-xl border-[3px] border-black p-3 text-lg font-normal" />
          </label>
          <div className="mt-3 text-lg font-bold">Sign here</div>
          <canvas
            ref={canvas}
            aria-label="Signature box"
            className="mt-1 h-48 w-full touch-none rounded-xl border-[3px] border-black bg-white"
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              drawing.current = true;
              strokes.current.push([point(e)]);
              redraw();
              setError("");
            }}
            onPointerMove={(e) => {
              if (!drawing.current) return;
              strokes.current[strokes.current.length - 1].push(point(e));
              redraw();
            }}
            onPointerUp={() => {
              drawing.current = false;
              setHasInk(inkLength() > 0.15);
            }}
            onPointerCancel={() => {
              drawing.current = false;
              setHasInk(inkLength() > 0.15);
            }}
          />
          {error && (
            <p className="mt-3 rounded-xl border-[3px] border-black bg-red-100 p-3 text-lg font-semibold" role="alert">
              {error}
            </p>
          )}
          {dirty && <p className="mt-2 text-lg font-semibold">The invoice changed. Save it first.</p>}
          <button type="button" disabled={sending || dirty} onClick={() => void send()} className="mt-3 min-h-16 w-full rounded-2xl border-[3px] border-black bg-lime text-xl font-extrabold disabled:opacity-50">
            {sending ? "Sending…" : "Done signing"}
          </button>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <button type="button" disabled={sending} onClick={clear} className="min-h-14 rounded-xl border-[3px] border-black bg-white text-lg font-bold">
              Clear
            </button>
            <button type="button" disabled={sending} onClick={() => { clear(); setOpen(false); setError(""); }} className="min-h-14 rounded-xl border-[3px] border-black bg-white text-lg font-bold">
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function paint(ctx: CanvasRenderingContext2D, strokes: Pt[][], w: number, h: number, width = 3) {
  ctx.strokeStyle = "#000";
  ctx.fillStyle = "#000";
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const s of strokes) {
    ctx.beginPath();
    if (s.length === 1) {
      ctx.arc(s[0].x * w, s[0].y * h, width / 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.moveTo(s[0].x * w, s[0].y * h);
    for (const p of s.slice(1)) ctx.lineTo(p.x * w, p.y * h);
    ctx.stroke();
  }
}
