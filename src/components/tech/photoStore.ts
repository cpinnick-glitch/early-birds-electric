import { useSyncExternalStore } from "react";

export type Kind = "before" | "after" | "other";
export type Photo = { key: number; jobId: number; kind: Kind; url: string; blob: Blob | null; state: "sending" | "sent" | "failed"; error: string };

// Photos wait here (in the phone's memory only) until ServiceTitan has them, so going back to My jobs doesn't lose any.
const none: Photo[] = [];
let photos: Photo[] = none;
let seq = 0;
const listeners = new Set<() => void>();
const change = (next: Photo[]) => {
  photos = next;
  listeners.forEach((l) => l());
};
const watch = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export const usePhotos = () => useSyncExternalStore(watch, () => photos, () => none);
export const isWaiting = (p: Photo) => p.state === "sending" || (p.state === "failed" && p.blob !== null);
/** For outside the screen code: is anything still on its way? */
export const photosWaiting = () => photos.some(isWaiting);
export const patchPhoto = (key: number, p: Partial<Photo>) => change(photos.map((x) => (x.key === key ? { ...x, ...p } : x)));
export function addPhoto(jobId: number, kind: Kind): number {
  const key = ++seq;
  change([...photos, { key, jobId, kind, url: "", blob: null, state: "sending", error: "" }]);
  return key;
}
export function removePhoto(key: number) {
  const p = photos.find((x) => x.key === key);
  if (p?.url) URL.revokeObjectURL(p.url);
  change(photos.filter((x) => x.key !== key));
}

// One at a time, so ten photos on a weak signal don't all fail together.
let chain: Promise<void> = Promise.resolve();
export function queuePhoto(key: number, jobId: number, kind: Kind, blob: Blob) {
  patchPhoto(key, { state: "sending", error: "" });
  chain = chain.then(async () => {
    try {
      const form = new FormData();
      form.append("jobId", String(jobId));
      form.append("kind", kind);
      form.append("file", blob, "photo.jpg");
      const res = await fetch("/api/tech/photos", { method: "POST", body: form });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.status === 401) throw new Error("You got signed out. Tap My jobs, sign in, then come back and try again.");
      if (!res.ok) throw new Error(data.error ?? "That didn't send. Try again.");
      patchPhoto(key, { state: "sent", blob: null });
    } catch (e) {
      patchPhoto(key, { state: "failed", error: e instanceof TypeError ? "No signal. Try again." : (e as Error).message });
    }
  });
}
