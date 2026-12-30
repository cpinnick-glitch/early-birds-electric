// Pricebook for the tech invoicing tool. Read live from ServiceTitan (needs the Pricebook read permission) and
// cached for 30 minutes. Prices are never stored in this (public) repo; only the "most used" SKU ids are.
import mostUsedFile from "@/data/pricebook-most-used.json";
import { stFetch } from "@/lib/servicetitan";
import { buildCoverage } from "./coverage";
import type { PbCategory, PbItem, Pricebook } from "./types";

const TTL_MS = 30 * 60 * 1000;
let cache: { at: number; pb: Pricebook } | null = null;

type StSku = {
  id: number;
  code?: string;
  displayName?: string;
  description?: string;
  price?: number;
  active?: boolean;
  categories?: (number | { id: number })[];
  unitOfMeasure?: string;
  hours?: number;
  serviceMaterials?: { skuId: number; quantity?: number }[];
};
type StCat = { id: number; name: string; active?: boolean; subcategories?: StCat[] };
type Page<T> = { data?: T[]; hasMore?: boolean };

function clean(s: unknown, max: number): string {
  return String(s ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

async function all<T>(path: string): Promise<T[]> {
  const out: T[] = [];
  for (let page = 1; page <= 10; page++) {
    const res = await stFetch<Page<T>>(`${path}${path.includes("?") ? "&" : "?"}page=${page}&pageSize=500`);
    out.push(...(res.data ?? []));
    if (!res.hasMore) break;
  }
  return out;
}

async function loadLive(): Promise<Pricebook> {
  const [services, materials, equipment, cats] = await Promise.all([
    all<StSku>("/pricebook/v2/tenant/{tenant}/services?active=True"),
    all<StSku>("/pricebook/v2/tenant/{tenant}/materials?active=True"),
    all<StSku>("/pricebook/v2/tenant/{tenant}/equipment?active=True"),
    all<StCat>("/pricebook/v2/tenant/{tenant}/categories?active=True"),
  ]);
  const materialNames = new Map(
    materials.map((m) => {
      const name = clean(m.displayName || m.code, 120);
      // A few per-foot items only say so in their code.
      return [m.id, /PER F(OO)?T/i.test(m.code ?? "") && !/PER F(OO)?T/i.test(name) ? `${name} - PER FT` : name];
    }),
  );
  const items: PbItem[] = [];
  const push = (t: PbItem["t"], list: StSku[]) => {
    for (const s of list) {
      if (s.active === false) continue;
      items.push({
        id: s.id,
        t,
        code: clean(s.code, 40),
        name: clean(s.displayName || s.code, 120),
        desc: clean(s.description, 220),
        price: Math.round(Number(s.price ?? 0) * 100) / 100,
        cats: (s.categories ?? []).map((c) => (typeof c === "number" ? c : c.id)).filter(Boolean),
        unit: clean(s.unitOfMeasure, 12),
        covers:
          t === "S"
            ? buildCoverage(
                {
                  code: clean(s.code, 40),
                  description: clean(s.description, 1500),
                  hours: Number(s.hours ?? 0),
                  materials: (s.serviceMaterials ?? []).map((m) => ({ skuId: m.skuId, quantity: Number(m.quantity ?? 0) })),
                },
                (id) => materialNames.get(id),
              )
            : undefined,
        mats:
          t === "S" && s.serviceMaterials?.length
            ? s.serviceMaterials.map((m) => ({ skuId: m.skuId, quantity: Number(m.quantity ?? 0) })).filter((m) => m.quantity > 0)
            : undefined,
      });
    }
  };
  push("S", services);
  push("M", materials);
  push("E", equipment);
  const categories: Record<string, PbCategory> = {};
  const walk = (c: StCat, parent: number | null) => {
    categories[String(c.id)] = { name: c.name, parent, active: c.active };
    for (const s of c.subcategories ?? []) walk(s, c.id);
  };
  for (const c of cats) walk(c, null);
  if (!items.length) throw new Error("ServiceTitan returned an empty pricebook");
  return { generatedAt: new Date().toISOString(), source: "live", categories, items, mostUsed: (mostUsedFile as { mostUsed: number[] }).mostUsed };
}

export async function getPricebook(): Promise<Pricebook> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.pb;
  try {
    const pb = await loadLive();
    cache = { at: Date.now(), pb };
    return pb;
  } catch (err) {
    console.error("[tech] live pricebook failed:", (err as Error).message);
    if (cache) return cache.pb; // an older copy beats nothing
    throw err;
  }
}

export async function pricebookIndex(): Promise<Map<number, PbItem>> {
  const pb = await getPricebook();
  return new Map(pb.items.map((i) => [i.id, i]));
}
