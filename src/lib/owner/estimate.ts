// New-construction estimate calculator: defaults, city rules, saved December bids and the pricing math.
// Our default rates and saved bids live in estimateDefaults.ts, which only the server page imports
// (passed as props after the login check), so they are not in any public JavaScript file.

export type Edition = "2017" | "2020" | "2023";
export type JurisKey = "newcastle" | "elreno" | "guthrie" | "other";

export type UnitKey = "afciU" | "dfU" | "gfrU" | "surgeU" | "mmU" | "acGfciU" | "g240U";

export type LocalItem = { n: string; c: number };
export type AddOn = { n: string; q: number; u: number };

export type EstimateInput = {
  name: string;
  juris: JurisKey;
  ed: Edition;
  sf: number;
  beds: number;
  baths: number;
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
};

export type Jurisdiction = { label: string; ed: Edition; local: LocalItem[]; notes: string[]; warn?: boolean };

export const JURISDICTIONS: Record<JurisKey, Jurisdiction> = {
  newcastle: {
    label: "Newcastle",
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
  },
  elreno: {
    label: "El Reno",
    ed: "2020",
    local: [{ n: "Copper feeder past the outdoor disconnect (no aluminum)", c: 150 }],
    notes: [
      "2020 NEC (Ord. 9337) with amended 230.85: outdoor emergency disconnect on every new service.",
      "No aluminum or copper-clad aluminum conductors past the service / emergency disconnect (§142-513).",
    ],
  },
  guthrie: {
    label: "Guthrie (city limits)",
    ed: "2017",
    local: [],
    notes: [
      "City of Guthrie code adopts the 2017 NEC: surge protector and outdoor disconnect are not required by code.",
      "Confirm the lot is inside city limits. Outside them, state code applies. Many county lots are well + aerobic septic.",
    ],
    warn: true,
  },
  other: {
    label: "Other / set edition by hand",
    ed: "2020",
    local: [],
    notes: ["Check the city's adopted NEC edition and local amendments before sending a price."],
    warn: true,
  },
};

export type CodeLine = { key: string; n: string; ref: string; q: number; u: number; t: number; editable: boolean };

export function codePackage(s: EstimateInput): CodeLine[] {
  const u = s.units;
  const lines: Omit<CodeLine, "t">[] = [
    { key: "afciU", n: "AFCI breakers", ref: "210.12", q: s.afci, u: u.afciU, editable: true },
    { key: "dfU", n: "Dual-function AFCI/GFCI breakers", ref: "210.8(A), 210.12, dishwasher 422.5", q: s.df, u: u.dfU, editable: true },
    { key: "gfrU", n: "GFCI receptacles", ref: "210.8(A)", q: s.gfr, u: u.gfrU, editable: true },
  ];
  if (s.ed !== "2017") {
    lines.push(
      { key: "surgeU", n: "Whole-home surge protector (Type 2)", ref: "230.67", q: 1, u: u.surgeU, editable: true },
      { key: "mmU", n: "Meter-main as outdoor emergency disconnect", ref: "230.85", q: 1, u: u.mmU, editable: true },
      { key: "acGfciU", n: "2-pole GFCI breaker for A/C", ref: "210.8(F), confirm with inspector", q: s.ac, u: u.acGfciU, editable: true },
    );
  }
  if (s.ed === "2023") {
    lines.push(
      { key: "g240U", n: "2-pole GFCI for 240V receptacles (dryer / range)", ref: "210.8(A) 2023, up to 250V", q: (s.dryerE ? 1 : 0) + (s.rangeE ? 1 : 0), u: u.g240U, editable: true },
      { key: "kitchen", n: "All kitchen receptacles GFCI: fridge + microwave (dual-function minus AFCI)", ref: "210.8(A)(6) 2023", q: 2, u: u.dfU - u.afciU, editable: false },
    );
  }
  return lines.map((l) => ({ ...l, t: num(l.q) * num(l.u) }));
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
  const labor = num(s.hrs) * rate * (num(s.speed) / 100);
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
  const cost = labor + materials + permit + codeTotal + wire + local + site + addOns - fixtureCut;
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
  return { sf, labor, materials, permit, code, codeTotal, wire, local, site, addOns, fixtureCost, fixtureCut, cost, rec, recUs, recBuilder, floorPrice, yours, quote, margin, maxHrs, profit: quote - cost };
}
