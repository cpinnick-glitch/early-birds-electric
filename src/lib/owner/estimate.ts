// New-construction estimate calculator: city code rules and the pricing math.
// Our default rates, the option price list and saved bids live in estimateDefaults.ts, which only
// the server page imports (passed as props after the login check), so they are not in public code.

import { OK_COUNTIES, OK_PLACES } from "./okPlaces";

export type Edition = "2011" | "2014" | "2017" | "2020" | "2023";
export const EDITIONS: Edition[] = ["2011", "2014", "2017", "2020", "2023"];

export type UnitKey = "afciU" | "dfU" | "gfrU" | "surgeU" | "mmU" | "acGfciU" | "g240U";

export type LocalItem = { n: string; c: number };
export type AddOn = { n: string; q: number; u: number };
/** One priced option: quantity, our material cost each, and tech-hours each. */
export type OptLine = { q: number; m: number; h: number };

export type CatalogItem = { id: string; group: string; n: string; unit: string; m: number; h: number; note?: string };

export type EstimateInput = {
  name: string;
  /** A city or town name from OK_PLACES, "County: <name>" for unincorporated areas, or any typed name. */
  juris: string;
  ed: Edition;
  sf: number;
  beds: number;
  baths: number;
  stories: number;
  afci: number;
  df: number;
  gfr: number;
  ac: number;
  dryerE: boolean;
  rangeE: boolean;
  hrs: number;
  rate: number;
  speed: number; // percent of planned hours
  mat: number; // $ per sq ft, includes fixtures
  permit: number;
  coil: number; // one 125 ft 6/2 NM-B coil per A/C condenser
  fix: "us" | "builder";
  disc: number;
  discU: number;
  oth: number;
  othU: number;
  well: boolean;
  wellC: number;
  aer: boolean;
  aerC: number;
  target: number; // percent
  floor: number; // percent
  price: number; // 0 = use recommended
  rough: number; // percent billed at rough-in
  units: Record<UnitKey, number>;
  local: LocalItem[];
  add: AddOn[];
  opts: Record<string, OptLine>;
};

export type CodeStatus = "researched" | "state" | "custom";
export type Jurisdiction = { label: string; county?: string; ed: Edition; local: LocalItem[]; notes: string[]; status: CodeStatus; source?: string };

// Cities whose adopted electrical code we looked up (Dec 2026). Everything else uses the state minimum.
const KNOWN: Record<string, Omit<Jurisdiction, "label" | "county" | "status">> = {
  Newcastle: {
    ed: "2020",
    local: [
      { n: "#12 copper minimum, no 14 AWG, no aluminum (§150.17(B))", c: 420 },
      { n: "Extra circuits: max 8 outlets per 15A, 10 per 20A (lights count)", c: 280 },
    ],
    notes: [
      "2020 NEC with city amendments §150.17(B).",
      "Bathroom GFCI must come from a GFCI receptacle in that bathroom, not a breaker.",
      "UF cable in or under the slab and in masonry pockets.",
      "Receptacle required on stair landings. Switches within 5 ft of a tub or shower GFCI protected.",
      "No panels in closets. Exterior panels only for hardship.",
      "Inspections: temp pole, underground, rough + utility service release, final.",
    ],
    source: "newcastleok.gov building codes; Code §150.17",
  },
  "El Reno": {
    ed: "2020",
    local: [{ n: "Copper feeder past the outdoor disconnect (no aluminum)", c: 150 }],
    notes: [
      "2020 NEC (Ord. 9337, Nov 2023) with amended 230.85: outdoor emergency disconnect on every new service.",
      "No aluminum or copper-clad aluminum conductors past the service / emergency disconnect (§142-513).",
    ],
    source: "El Reno Code, Ord. 9337",
  },
  Guthrie: {
    ed: "2017",
    local: [],
    notes: [
      "City of Guthrie code adopts the 2017 NEC: surge protector and outdoor disconnect are not required by code.",
      "Inside city limits only. Many lots with a Guthrie address are in the county (state code, often well + aerobic septic).",
    ],
    source: "Guthrie Code of Ordinances, Electrical Code",
  },
  "Oklahoma City": {
    ed: "2017",
    local: [],
    notes: [
      "City page lists NEC 2017 with Oklahoma City electrical supplements. Read the OKC electrical supplement before bidding.",
      "OKC requires the electrician's City registration as well as the state license.",
    ],
    source: "okc.gov Adopted Building Safety Codes",
  },
  Norman: { ed: "2020", local: [], notes: ["2020 NEC with state and local amendments (Ord. O-2223-41, June 2023)."], source: "normanok.gov adopted building codes" },
  Tulsa: { ed: "2020", local: [], notes: ["2020 NEC with Tulsa amendments (Title 52, adopted Oct 2022)."], source: "cityoftulsa.org council ordinance" },
  "Broken Arrow": { ed: "2020", local: [], notes: ["2020 NEC as amended by the state, with Broken Arrow amendments."], source: "brokenarrowok.gov adopted building codes" },
  Stillwater: { ed: "2020", local: [], notes: ["2020 NEC amended (Ord. 3529, Jan 2024)."], source: "stillwaterok.gov adopted construction standards" },
  Moore: { ed: "2020", local: [], notes: ["2020 NEC as amended by the OUBCC, plus local amendments (Ord. 1041(23), Dec 2023)."], source: "Moore City Council agenda Dec 18, 2023" },
  "Ponca City": { ed: "2020", local: [], notes: ["2020 NEC as amended by the OUBCC, plus Annex H (Ord. 6330, 2023)."], source: "Ponca City Code" },
  Woodward: { ed: "2020", local: [], notes: ["2020 NEC as amended and adopted by the OUBCC."], source: "Woodward Code §150.060" },
  Tahlequah: { ed: "2020", local: [], notes: ["2020 NEC as adopted and amended by the OUBCC (Ord. 1365-2023)."], source: "Tahlequah Ord. 1365-2023" },
  Okemah: { ed: "2011", local: [], notes: ["City code still names the 2011 NEC. Confirm with the city: they may follow the state edition."], source: "Okemah Code" },
};

const STATE_NOTES = [
  "No city-specific electrical code on file here. Priced to Oklahoma's statewide minimum: the 2024 IRC (effective Sept 14, 2026), whose electrical chapters follow the 2023 NEC.",
  "Many smaller cities adopt 'the edition adopted by the OUBCC'. Call the city before sending a price.",
];

export function resolveJurisdiction(key: string): Jurisdiction {
  const k = key.trim();
  const place = OK_PLACES.find((p) => p.name.toLowerCase() === k.toLowerCase());
  const known = KNOWN[place?.name ?? k];
  if (known) return { label: place?.name ?? k, county: place?.county, status: "researched", ...known };
  if (place) return { label: place.name, county: place.county, ed: "2023", local: [], notes: STATE_NOTES, status: "state" };
  if (k.startsWith("County: ")) {
    const c = k.slice(8);
    return {
      label: `Unincorporated ${c} County`,
      county: c,
      ed: "2023",
      local: [],
      notes: [
        "Outside city limits: Oklahoma's statewide minimum (2024 IRC, 2023 NEC electrical) applies.",
        "Many counties have no electrical inspection; the utility may still require a service inspection before it sets the meter.",
      ],
      status: "state",
    };
  }
  return { label: k || "Other", ed: "2023", local: [], notes: ["Typed-in location: set the code edition by hand and add any local rules below."], status: "custom" };
}

/** Every choice for the city box: all cities and towns, then each county's unincorporated area. */
export const JURIS_CHOICES: { value: string; label: string }[] = [
  ...OK_PLACES.map((p) => ({ value: p.name, label: `${p.county} County${KNOWN[p.name] ? " · code on file" : ""}` })),
  ...OK_COUNTIES.map((c) => ({ value: `County: ${c}`, label: `Unincorporated ${c} County` })),
];

export const KNOWN_CITIES = Object.keys(KNOWN);

/** Old saved estimates used short keys. */
export function legacyJuris(j: string): string {
  return ({ newcastle: "Newcastle", elreno: "El Reno", guthrie: "Guthrie", other: "Other" } as Record<string, string>)[j] ?? j;
}

export type CodeLine = { key: string; n: string; ref: string; q: number; u: number; t: number; editable: boolean };

const edNum = (e: Edition) => parseInt(e, 10);

export function codePackage(s: EstimateInput): CodeLine[] {
  const u = s.units;
  const e = edNum(s.ed);
  const lines: Omit<CodeLine, "t">[] = [
    { key: "afciU", n: "AFCI breakers", ref: "210.12", q: s.afci, u: u.afciU, editable: true },
    { key: "dfU", n: "Dual-function AFCI/GFCI breakers", ref: e >= 2020 ? "210.8(A), 210.12, dishwasher 422.5" : "210.8(A), 210.12, dishwasher 210.8(D)", q: s.df, u: u.dfU, editable: true },
    { key: "gfrU", n: "GFCI receptacles", ref: "210.8(A)", q: s.gfr, u: u.gfrU, editable: true },
  ];
  if (e >= 2020) {
    lines.push(
      { key: "surgeU", n: "Whole-home surge protector (Type 2)", ref: "230.67", q: 1, u: u.surgeU, editable: true },
      { key: "mmU", n: "Meter-main as outdoor emergency disconnect", ref: "230.85", q: 1, u: u.mmU, editable: true },
      { key: "acGfciU", n: "2-pole GFCI breaker for A/C", ref: "210.8(F), confirm with inspector", q: s.ac, u: u.acGfciU, editable: true },
    );
  }
  if (e >= 2023) {
    lines.push(
      { key: "g240U", n: "2-pole GFCI for 240V receptacles (dryer / range)", ref: "210.8(A) 2023, up to 250V", q: (s.dryerE ? 1 : 0) + (s.rangeE ? 1 : 0), u: u.g240U, editable: true },
      { key: "kitchen", n: "All kitchen receptacles GFCI: fridge + microwave (dual-function minus AFCI)", ref: "210.8(A)(6) 2023", q: 2, u: u.dfU - u.afciU, editable: false },
    );
  }
  return lines.map((l) => ({ ...l, t: num(l.q) * num(l.u) }));
}

export function editionNote(ed: Edition): string {
  const e = edNum(ed);
  if (e <= 2014) return `${ed}: AFCI and GFCI only (AFCI reach and GFCI locations are narrower than later editions). No surge, outdoor disconnect or outdoor-outlet GFCI requirement.`;
  if (e === 2017) return "2017: AFCI and GFCI only. Surge (230.67), outdoor disconnect (230.85) and outdoor-outlet GFCI (210.8(F)) are not required.";
  if (e === 2020) return "2020 adds whole-home surge (230.67), outdoor emergency disconnect (230.85) and GFCI on outdoor outlets (210.8(F)). Oklahoma amended 210.8(F) for HVAC: confirm with the inspector whether the A/C needs GFCI.";
  return "2023 extends kitchen and laundry GFCI to all receptacles up to 250V, including dryer and range receptacles and kitchen receptacles off the counter. The HVAC exception to 210.8(F) ended Sept 1, 2026. Oklahoma's own changes to the 2023 edition are not built in: verify locally.";
}

export function num(v: unknown): number {
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : 0;
}

/** Same rounding as the spreadsheet's ROUND(x, -2). */
export const round100 = (x: number) => Math.round(x / 100) * 100;

export function calculate(s: EstimateInput) {
  const sf = num(s.sf);
  const rate = num(s.rate);
  const speed = num(s.speed) / 100;
  const opts = Object.values(s.opts ?? {});
  const optMaterial = opts.reduce((a, o) => a + num(o.q) * num(o.m), 0);
  const optHours = opts.reduce((a, o) => a + num(o.q) * num(o.h), 0);
  const totalHours = num(s.hrs) + optHours;
  const labor = totalHours * rate * speed;
  const optLabor = optHours * rate * speed;
  const materials = sf * num(s.mat);
  const permit = num(s.permit);
  const code = codePackage(s);
  const codeTotal = code.reduce((a, x) => a + x.t, 0);
  const wire = num(s.ac) * num(s.coil);
  const local = s.local.reduce((a, x) => a + num(x.c), 0);
  const site = (s.well ? num(s.wellC) : 0) + (s.aer ? num(s.aerC) : 0);
  const addOns = s.add.reduce((a, x) => a + num(x.q) * num(x.u), 0);
  const fixtureCost = num(s.disc) * num(s.discU) + num(s.oth) * num(s.othU);
  const fixtureCut = s.fix === "builder" ? fixtureCost : 0;
  const cost = labor + materials + permit + codeTotal + wire + local + site + addOns + optMaterial - fixtureCut;
  const tg = num(s.target) / 100;
  const fl = num(s.floor) / 100;
  const costUs = cost + fixtureCut;
  const rec = tg < 1 ? round100(cost / (1 - tg)) : 0;
  const recUs = tg < 1 ? round100(costUs / (1 - tg)) : 0;
  const recBuilder = tg < 1 ? round100((costUs - fixtureCost) / (1 - tg)) : 0;
  const floorPrice = fl < 1 ? round100(cost / (1 - fl)) : 0;
  const yours = num(s.price);
  const quote = yours > 0 ? yours : rec;
  const margin = quote > 0 ? (quote - cost) / quote : 0;
  const maxHrs = rate > 0 ? (quote * (1 - tg) - (cost - labor)) / rate : 0;
  return {
    sf, labor, optLabor, optMaterial, optHours, totalHours, materials, permit, code, codeTotal, wire, local, site, addOns,
    fixtureCost, fixtureCut, cost, rec, recUs, recBuilder, floorPrice, yours, quote, margin, maxHrs, profit: quote - cost,
  };
}
