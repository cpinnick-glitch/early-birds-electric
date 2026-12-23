// "What this job covers": what a flat rate already includes, shown to signed-in techs only.
// Parts and hours come live from ServiceTitan. This repo is public, so never put parts lists, hours or costs here.
import type { Coverage } from "./types";

/** Extra reminders by flat-rate code (what's extra, what's not included). Wins over the ServiceTitan description. */
const NOTES: Record<string, string> = {
  "FR-32": "The utility supplies the meter base and hub. Permit is extra: add it separately.",
};

const PARTS_SENTENCE = /^Flat-rate price\.\s*Includes all labor and these materials:.*?\.(?=\s+[A-Z]|\s*$)\s*/i;

type Linked = { skuId: number; quantity: number };

/** "10/3 ROMEX - PER FT" x25 -> "25 ft of 10/3 ROMEX"; "GROUND ROD" x2 -> "2 x GROUND ROD". */
export function partLabel(name: string, quantity: number): string {
  const perFoot = /\s*-?\s*\(?PER (FT|FOOT)\)?\.?\s*$/i;
  return perFoot.test(name) ? `${quantity} ft of ${name.replace(perFoot, "")}` : `${quantity} x ${name}`;
}

export function buildCoverage(
  service: { code: string; description: string; hours: number; materials: Linked[] },
  materialName: (skuId: number) => string | undefined,
): Coverage | undefined {
  const isFlatRate = /^FR-\d/i.test(service.code);
  if ((!isFlatRate && !service.materials.length) || service.code === "FR-00W") return undefined;
  const parts = service.materials
    .filter((m) => m.quantity > 0)
    .map((m) => partLabel(materialName(m.skuId) ?? "part no longer in the pricebook", m.quantity));
  return {
    code: service.code,
    parts,
    hours: service.hours > 0 ? service.hours : null,
    note: NOTES[service.code] ?? service.description.replace(PARTS_SENTENCE, "").trim(),
  };
}
