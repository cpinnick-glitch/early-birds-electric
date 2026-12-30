// Private file storage (Vercel Blob). Local tests can supply a stand-in on globalThis; Vercel ignores it.
import { BlobPreconditionFailedError, get as blobGet, put as blobPut } from "@vercel/blob";

type PutOptions = { contentType: string; cacheControlMaxAge?: number; ifMatch?: string; allowOverwrite?: boolean };
type Saved = { body: Buffer; etag: string | null };
type Store = { read(path: string): Promise<Saved | null>; write(path: string, body: string | Buffer, opts: PutOptions): Promise<void> };

const blobStore: Store = {
  async read(path) {
    const res = await blobGet(path, { access: "private", useCache: false });
    if (!res || res.statusCode !== 200) return null;
    const body = Buffer.from(await new Response(res.stream).arrayBuffer());
    // Reads can come back compressed with a "weak" tag (W/"..."); saves need the plain tag.
    return { body, etag: res.blob.etag ? res.blob.etag.replace(/^W\//, "") : null };
  },
  async write(path, body, opts) {
    await blobPut(path, body, { access: "private", addRandomSuffix: false, ...opts });
  },
};
const store = (): Store => (process.env.VERCEL ? undefined : (globalThis as { __ebTestStore?: Store }).__ebTestStore) ?? blobStore;

export const readPrivate = (path: string) => store().read(path);
export const writePrivate = (path: string, body: string | Buffer, opts: PutOptions) => store().write(path, body, opts);

export const isSaveConflict = (err: unknown) => err instanceof BlobPreconditionFailedError || /already exists|precondition/i.test((err as Error)?.message ?? "");

export async function readJson<T>(path: string): Promise<{ data: T; etag: string | null } | null> {
  const res = await readPrivate(path);
  return res ? { data: JSON.parse(res.body.toString("utf8")) as T, etag: res.etag } : null;
}

/**
 * Change a saved file and write it back. If someone else saved in between, re-reads and applies the change again,
 * so nothing gets lost. `change` may throw to refuse; nothing is saved then.
 */
export async function updateJson<T, R>(path: string, empty: () => T, change: (data: T) => R): Promise<{ data: T; result: R }> {
  const waits = [200, 500, 1000, 1800, 3000];
  for (let attempt = 0; ; attempt++) {
    const saved = await readJson<T>(path);
    const data = saved?.data ?? empty();
    const result = change(data);
    try {
      await writePrivate(path, JSON.stringify(data), {
        contentType: "application/json",
        cacheControlMaxAge: 60,
        ...(saved?.etag ? { ifMatch: saved.etag } : { allowOverwrite: false }),
      });
      return { data, result };
    } catch (err) {
      if (!isSaveConflict(err) || attempt >= waits.length) throw err;
      await new Promise((r) => setTimeout(r, waits[attempt] * (0.7 + Math.random() * 0.6)));
    }
  }
}
