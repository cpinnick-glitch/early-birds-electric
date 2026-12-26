import { JURISDICTIONS, type EstimateInput, type JurisKey, type UnitKey } from "./estimate";

// Server-only: imported by src/app/owner/estimate/page.tsx after the login check.

export const DEFAULT_UNITS: Record<UnitKey, number> = { afciU: 40, dfU: 45, gfrU: 17, surgeU: 110, mmU: 420, acGfciU: 150, g240U: 150 };

export function blankEstimate(): EstimateInput {
  return {
    name: "",
    juris: "newcastle",
    ed: "2020",
    sf: 0,
    beds: 0,
    baths: 0,
    afci: 0,
    df: 0,
    gfr: 0,
    ac: 1,
    dryerE: false,
    rangeE: false,
    hrs: 120,
    rate: 41,
    speed: 100,
    mat: 1.25,
    permit: 400,
    coil: 335,
    fix: "us",
    disc: 0,
    discU: 12,
    oth: 0,
    othU: 35,
    well: false,
    wellC: 300,
    aer: false,
    aerC: 160,
    target: 30,
    floor: 13,
    price: 0,
    rough: 70,
    units: { ...DEFAULT_UNITS },
    local: JURISDICTIONS.newcastle.local.map((x) => ({ ...x })),
    add: [],
  };
}

type Preset = Partial<EstimateInput> & { name: string; juris: JurisKey };

const PRESET_DATA: Preset[] = [
  { name: "Quail Ridge Ct (Newcastle)", juris: "newcastle", ed: "2020", sf: 1882, beds: 3, baths: 2, afci: 10, df: 5, gfr: 10, ac: 1, disc: 32, oth: 10, fix: "us", price: 13500 },
  { name: "Autumn Lane Ct (Newcastle)", juris: "newcastle", ed: "2020", sf: 2096, beds: 3, baths: 2, afci: 11, df: 5, gfr: 10, ac: 1, disc: 34, oth: 10, fix: "us", price: 13800 },
  { name: "1049 NW 17th St (Newcastle)", juris: "newcastle", ed: "2020", sf: 2228, beds: 4, baths: 2, afci: 12, df: 5, gfr: 10, ac: 1, disc: 36, oth: 10, fix: "us", price: 14200 },
  { name: "Clear Creek View (Guthrie)", juris: "guthrie", ed: "2020", sf: 2462, beds: 4, baths: 2.5, afci: 12, df: 5, gfr: 11, ac: 1, disc: 40, oth: 12, fix: "us", well: true, aer: true, price: 14200 },
  { name: "Vrana, 1120 S Hadden (El Reno)", juris: "elreno", ed: "2020", sf: 1265, beds: 3, baths: 2, afci: 9, df: 4, gfr: 11, ac: 1, disc: 38, oth: 8, fix: "builder", dryerE: true, price: 0 },
];

export function presets(): EstimateInput[] {
  return PRESET_DATA.map((p) => ({ ...blankEstimate(), ...p, local: JURISDICTIONS[p.juris].local.map((x) => ({ ...x })) }));
}

