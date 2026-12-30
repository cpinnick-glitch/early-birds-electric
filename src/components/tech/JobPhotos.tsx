"use client";

import { useRef, useState } from "react";
import { Camera, Check } from "lucide-react";
import { addPhoto, isWaiting, patchPhoto, queuePhoto, removePhoto, usePhotos, type Kind } from "./photoStore";

const KINDS: { key: Kind; label: string }[] = [
  { key: "before", label: "Before" },
  { key: "after", label: "After" },
  { key: "other", label: "Other" },
];
const LONG_SIDE = 2000;
const MAX = 3_800_000;

/** Shrinks a phone photo to a JPEG that ServiceTitan can take. This also drops the phone's location data. */
async function shrink(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((ok, bad) => {
      img.onload = () => ok();
      img.onerror = () => bad(new Error("This phone can't open that file. Pick a regular photo."));
      img.src = url;
    });
    for (const [side, q] of [[LONG_SIDE, 0.82], [1600, 0.75], [1200, 0.65]] as const) {
      const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.naturalWidth * scale));
      c.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = c.getContext("2d");
      if (!ctx) throw new Error("This phone couldn't read that photo.");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", q));
      if (blob && blob.size <= MAX) return blob;
    }
    throw new Error("That photo is too big.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Before and after photos. They go straight to the ServiceTitan job; the website keeps no copy. */
export function JobPhotos({ jobId }: { jobId: number }) {
  const photos = usePhotos().filter((p) => p.jobId === jobId);
  const [kind, setKind] = useState<Kind>("before");
  const input = useRef<HTMLInputElement>(null);
  const notSent = photos.filter(isWaiting).length;

  async function pick(files: FileList | null) {
    for (const file of Array.from(files ?? [])) {
      const k = kind;
      const key = addPhoto(jobId, k);
      try {
        const blob = await shrink(file);
        patchPhoto(key, { blob, url: URL.createObjectURL(blob) });
        queuePhoto(key, jobId, k, blob);
      } catch (e) {
        patchPhoto(key, { state: "failed", error: (e as Error).message });
      }
    }
    if (input.current) input.current.value = "";
  }

  return (
    <section aria-label="Photos" className="mt-8 rounded-2xl border-[3px] border-black bg-white p-4">
      <h2 className="flex items-center gap-2 text-2xl font-bold">
        <Camera className="h-7 w-7 shrink-0" /> Photos
      </h2>
      <p className="text-lg text-neutral-700">These go straight to the job in ServiceTitan.</p>
      <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="What kind of photo">
        {KINDS.map((k) => (
          <button key={k.key} type="button" aria-pressed={kind === k.key} onClick={() => setKind(k.key)} className={`min-h-14 rounded-xl border-[3px] border-black text-lg font-bold ${kind === k.key ? "bg-lime" : "bg-white"}`}>
            {k.label}
          </button>
        ))}
      </div>
      <input ref={input} type="file" accept="image/*" multiple className="sr-only" id={`photos-${jobId}`} onChange={(e) => void pick(e.target.files)} />
      <label htmlFor={`photos-${jobId}`} className="mt-3 flex min-h-16 cursor-pointer items-center justify-center rounded-2xl border-[3px] border-black bg-white px-4 text-center text-xl font-bold active:bg-lime">
        Add {KINDS.find((k) => k.key === kind)?.label.toLowerCase()} photos
      </label>
      {notSent > 0 && <p className="mt-3 rounded-xl bg-amber-100 p-3 text-lg font-semibold">{notSent} not in ServiceTitan yet. Don&apos;t close the website until they&apos;re sent.</p>}
      {photos.length > 0 && (
        <ul className="mt-3 grid grid-cols-2 gap-3">
          {photos.map((p) => (
            <li key={p.key} className={`rounded-xl border-[3px] border-black p-2 ${p.state === "failed" ? "bg-red-100" : p.state === "sent" ? "bg-lime/40" : "bg-white"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a preview from the phone itself */}
              {p.url && <img src={p.url} alt={`${p.kind} photo`} className="h-28 w-full rounded-lg object-cover" />}
              <div className="mt-1 text-base font-bold capitalize">{p.kind}</div>
              <div className="text-base" role="status">
                {p.state === "sending" && "Sending…"}
                {p.state === "sent" && (
                  <span className="flex items-center gap-1 font-bold">
                    <Check className="h-5 w-5" strokeWidth={3} /> In ServiceTitan
                  </span>
                )}
                {p.state === "failed" && p.error}
              </div>
              {p.state === "failed" && (
                <div className="mt-2 grid gap-2">
                  {p.blob && (
                    <button type="button" onClick={() => p.blob && queuePhoto(p.key, jobId, p.kind, p.blob)} className="min-h-12 rounded-lg border-[3px] border-black bg-lime text-base font-bold">
                      Try again
                    </button>
                  )}
                  <button type="button" onClick={() => removePhoto(p.key)} className="min-h-12 text-base font-bold underline underline-offset-4">
                    Remove
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
