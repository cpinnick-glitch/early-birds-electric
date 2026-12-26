import { resolveJurisdiction, type CatalogItem, type EstimateInput, type OptLine, type UnitKey } from "./estimate";

// Server-only: imported by src/app/owner/estimate/page.tsx after the login check.
// m = our material cost each, h = tech-hours each. "HD" notes are Home Depot shelf prices checked Dec 2026;
// everything else is an estimate to tune against real jobs. All of it is editable on the page.

export const DEFAULT_UNITS: Record<UnitKey, number> = { afciU: 40, dfU: 45, gfrU: 17, surgeU: 110, mmU: 420, acGfciU: 150, g240U: 150 };

export const CATALOG: CatalogItem[] = [
  // Service and power
  { id: "temp", group: "Service and power", n: "Temporary power pole (meter base, GFCI receptacles, breaker)", unit: "each", m: 350, h: 3, note: "Skip if the builder supplies a pole" },
  { id: "svc400", group: "Service and power", n: "Upgrade to 400A (class 320) meter-main over 200A", unit: "each", m: 1650, h: 6, note: "HD 400A meter-main about $1,820, less the 200A meter-main already in the price" },
  { id: "svc150", group: "Service and power", n: "Downsize to 150A service (credit)", unit: "each", m: -80, h: 0, note: "Use only if the plans call for 150A" },
  { id: "ugsvc", group: "Service and power", n: "Underground service: 2.5 in. PVC conduit and fittings", unit: "per ft", m: 4, h: 0.05, note: "Utility normally supplies service conductors; trench by others" },
  { id: "ohmast", group: "Service and power", n: "Overhead service mast / riser kit", unit: "each", m: 180, h: 2 },
  { id: "subpanel", group: "Service and power", n: "100A subpanel with feeder (up to 30 ft)", unit: "each", m: 450, h: 4 },
  { id: "panel2", group: "Service and power", n: "Second 200A panel (for 400A service)", unit: "each", m: 320, h: 4, note: "HD 200A 40-space panels about $300" },
  { id: "feeder", group: "Service and power", n: "Feeder to detached garage / shop (copper, per ft)", unit: "per ft", m: 7, h: 0.06, note: "Trench by others" },
  { id: "grounding", group: "Service and power", n: "Extra ground rod / Ufer bond", unit: "each", m: 35, h: 0.75 },

  // Kitchen and appliances
  { id: "range", group: "Kitchen and appliances", n: "Electric range circuit, 50A (6/3, about 35 ft)", unit: "each", m: 175, h: 1.5 },
  { id: "cooktop", group: "Kitchen and appliances", n: "Electric cooktop circuit, 40A", unit: "each", m: 130, h: 1.5 },
  { id: "walloven", group: "Kitchen and appliances", n: "Wall oven circuit, 30–40A", unit: "each", m: 110, h: 1.5 },
  { id: "dblOven", group: "Kitchen and appliances", n: "Double wall oven circuit, 50A", unit: "each", m: 150, h: 2 },
  { id: "dryer", group: "Kitchen and appliances", n: "Electric dryer circuit, 30A (10/3)", unit: "each", m: 85, h: 1.25 },
  { id: "micro", group: "Kitchen and appliances", n: "Microwave / range hood dedicated circuit", unit: "each", m: 45, h: 0.75 },
  { id: "disposal", group: "Kitchen and appliances", n: "Garbage disposal with switch", unit: "each", m: 40, h: 0.75 },
  { id: "fridge", group: "Kitchen and appliances", n: "Extra refrigerator / freezer circuit", unit: "each", m: 45, h: 0.75 },
  { id: "gasappl", group: "Kitchen and appliances", n: "120V receptacle for a gas range or gas dryer", unit: "each", m: 25, h: 0.5 },
  { id: "island", group: "Kitchen and appliances", n: "Island / peninsula receptacle circuit", unit: "each", m: 60, h: 1 },
  { id: "bev", group: "Kitchen and appliances", n: "Beverage fridge / ice maker circuit", unit: "each", m: 45, h: 0.75 },

  // Water heating
  { id: "wh", group: "Water heating", n: "Electric tank water heater, 30A (10/2)", unit: "each", m: 70, h: 1.25 },
  { id: "tankless", group: "Water heating", n: "Electric tankless water heater (2–3 × 40A circuits)", unit: "each", m: 450, h: 4, note: "Check the service size first" },
  { id: "gaswh", group: "Water heating", n: "120V receptacle for a gas tankless heater", unit: "each", m: 25, h: 0.5 },
  { id: "recirc", group: "Water heating", n: "Hot-water recirculation pump receptacle", unit: "each", m: 30, h: 0.5 },

  // HVAC
  { id: "hp", group: "HVAC", n: "Heat pump: condenser + air handler with heat strips (60A + 30A)", unit: "each", m: 320, h: 3 },
  { id: "furnace", group: "HVAC", n: "Gas furnace / air handler 15A circuit and switch", unit: "each", m: 40, h: 0.75 },
  { id: "minisplit", group: "HVAC", n: "Mini-split circuit with disconnect", unit: "each", m: 120, h: 1.5 },
  { id: "atticfan", group: "HVAC", n: "Attic fan / whole-house fan circuit", unit: "each", m: 90, h: 1.5 },
  { id: "bathfan", group: "HVAC", n: "Bath exhaust fan, wire and install (fan by others)", unit: "each", m: 20, h: 0.75 },
  { id: "bathfanS", group: "HVAC", n: "Bath exhaust fan supplied (80 CFM)", unit: "each", m: 60, h: 0 },
  { id: "heater", group: "HVAC", n: "Bathroom wall heater / heated floor circuit", unit: "each", m: 90, h: 1.5 },

  // Lighting
  { id: "disc", group: "Lighting", n: "Extra disc / recessed light (6 in.)", unit: "each", m: 15, h: 0.4, note: "HD 6 in. wafer lights about $7–13 each" },
  { id: "can", group: "Lighting", n: "Extra canned recessed light (housing + trim)", unit: "each", m: 32, h: 0.6 },
  { id: "undercab", group: "Lighting", n: "Under-cabinet LED, hardwired", unit: "each", m: 45, h: 0.5 },
  { id: "fanbox", group: "Lighting", n: "Ceiling fan prewire with fan-rated box", unit: "each", m: 25, h: 0.5 },
  { id: "faninst", group: "Lighting", n: "Ceiling fan install (fan by others)", unit: "each", m: 0, h: 0.75 },
  { id: "pendant", group: "Lighting", n: "Pendant / chandelier box", unit: "each", m: 15, h: 0.5 },
  { id: "soffit", group: "Lighting", n: "Exterior soffit / eave light", unit: "each", m: 22, h: 0.5 },
  { id: "flood", group: "Lighting", n: "Motion flood light", unit: "each", m: 45, h: 0.75 },
  { id: "post", group: "Lighting", n: "Post / gate light with feed (short run)", unit: "each", m: 90, h: 1.5 },
  { id: "closet", group: "Lighting", n: "Closet light with switch", unit: "each", m: 25, h: 0.5 },
  { id: "threeway", group: "Lighting", n: "Extra 3-way / 4-way switch location", unit: "each", m: 20, h: 0.4 },
  { id: "dimmer", group: "Lighting", n: "Dimmer upgrade", unit: "each", m: 25, h: 0.2 },
  { id: "smartsw", group: "Lighting", n: "Smart switch / dimmer upgrade", unit: "each", m: 45, h: 0.3 },
  { id: "rope", group: "Lighting", n: "Tray-ceiling LED tape with driver", unit: "each", m: 120, h: 1.5 },

  // Receptacles and switches
  { id: "recept", group: "Receptacles and switches", n: "Extra duplex receptacle", unit: "each", m: 12, h: 0.35 },
  { id: "gfciExt", group: "Receptacles and switches", n: "Extra exterior weatherproof GFCI receptacle", unit: "each", m: 35, h: 0.6 },
  { id: "floor", group: "Receptacles and switches", n: "Floor receptacle", unit: "each", m: 65, h: 1 },
  { id: "usb", group: "Receptacles and switches", n: "USB receptacle upgrade", unit: "each", m: 20, h: 0.15 },
  { id: "xmas", group: "Receptacles and switches", n: "Switched soffit receptacle (holiday lights)", unit: "each", m: 30, h: 0.6 },
  { id: "gdo", group: "Receptacles and switches", n: "Extra garage door opener receptacle", unit: "each", m: 15, h: 0.4 },
  { id: "tvwall", group: "Receptacles and switches", n: "TV wall: receptacle + low-voltage pass-through", unit: "each", m: 45, h: 0.75 },
  { id: "dedic20", group: "Receptacles and switches", n: "Dedicated 20A circuit (office, garage bench, etc.)", unit: "each", m: 55, h: 1 },
  { id: "r240", group: "Receptacles and switches", n: "Shop 240V receptacle, 30A", unit: "each", m: 95, h: 1.25 },

  // Safety
  { id: "smokeco", group: "Safety", n: "Extra hardwired smoke / CO combo alarm", unit: "each", m: 54, h: 0.5, note: "HD Kidde hardwired combo $53.97" },
  { id: "smoke", group: "Safety", n: "Extra hardwired smoke alarm", unit: "each", m: 25, h: 0.4, note: "HD Kidde hardwired $24.97" },
  { id: "shelter", group: "Safety", n: "Storm shelter / safe room light + receptacle", unit: "each", m: 60, h: 1 },
  { id: "sump", group: "Safety", n: "Sump pump circuit", unit: "each", m: 50, h: 0.75 },

  // Low voltage
  { id: "cat6", group: "Low voltage", n: "Data drop, CAT6", unit: "each", m: 35, h: 0.5 },
  { id: "coax", group: "Low voltage", n: "TV drop, RG6 coax", unit: "each", m: 25, h: 0.4 },
  { id: "media", group: "Low voltage", n: "Structured media panel", unit: "each", m: 150, h: 2 },
  { id: "doorbell", group: "Low voltage", n: "Doorbell / video doorbell transformer and wire", unit: "each", m: 45, h: 0.75 },
  { id: "camera", group: "Low voltage", n: "Security camera prewire", unit: "each", m: 30, h: 0.5 },
  { id: "speaker", group: "Low voltage", n: "Speaker prewire (pair)", unit: "pair", m: 40, h: 0.75 },
  { id: "wap", group: "Low voltage", n: "Ceiling Wi-Fi access point drop", unit: "each", m: 35, h: 0.5 },
  { id: "alarm", group: "Low voltage", n: "Alarm keypad / sensor prewire", unit: "each", m: 15, h: 0.3 },

  // EV and generator
  { id: "ev50", group: "EV and generator", n: "EV charger circuit, 50A NEMA 14-50 (6/3, about 40 ft)", unit: "each", m: 220, h: 2 },
  { id: "ev60", group: "EV and generator", n: "EV charger hardwired, 60A (charger by owner)", unit: "each", m: 260, h: 2.5 },
  { id: "interlock50", group: "EV and generator", n: "Portable generator: 50A inlet + interlock", unit: "each", m: 260, h: 3, note: "Interlock, inlet box, 6/3 run and breaker" },
  { id: "interlock30", group: "EV and generator", n: "Portable generator: 30A inlet + interlock", unit: "each", m: 190, h: 2.5 },
  { id: "ats", group: "EV and generator", n: "Standby generator: 200A service-rated ATS, wire-up (generator by others)", unit: "each", m: 950, h: 8, note: "HD Generac 200A service-rated ATS about $800–920" },
  { id: "genfeed", group: "EV and generator", n: "Standby generator feeder (per ft)", unit: "per ft", m: 9, h: 0.06 },
  { id: "solarReady", group: "EV and generator", n: "Solar-ready conduit to attic", unit: "each", m: 60, h: 1 },

  // Outdoor and site
  { id: "spa", group: "Outdoor and site", n: "Hot tub: 50A GFCI spa panel + 6/3 run", unit: "each", m: 300, h: 3 },
  { id: "pool", group: "Outdoor and site", n: "Pool pump / equipment circuit with bonding", unit: "each", m: 350, h: 5 },
  { id: "irrig", group: "Outdoor and site", n: "Sprinkler / irrigation controller receptacle", unit: "each", m: 25, h: 0.5 },
  { id: "kitchenOut", group: "Outdoor and site", n: "Outdoor kitchen circuit (GFCI)", unit: "each", m: 120, h: 2 },
  { id: "landscape", group: "Outdoor and site", n: "Landscape lighting transformer receptacle", unit: "each", m: 35, h: 0.6 },
  { id: "gate", group: "Outdoor and site", n: "Gate opener feed (per ft, trench by others)", unit: "per ft", m: 3, h: 0.04 },
  { id: "trench", group: "Outdoor and site", n: "Trenching (machine rental + labor), per ft", unit: "per ft", m: 2, h: 0.05 },

  // Job costs
  { id: "trip", group: "Job costs", n: "Extra trip / return visit", unit: "each", m: 0, h: 2 },
  { id: "reinsp", group: "Job costs", n: "Reinspection fee", unit: "each", m: 75, h: 0.5 },
  { id: "travel", group: "Job costs", n: "Drive time for distant jobs (per tech-day)", unit: "per day", m: 0, h: 1 },
  { id: "lift", group: "Job costs", n: "Lift / scaffold rental for tall ceilings", unit: "per day", m: 175, h: 0 },
];

function blankOpts(): Record<string, OptLine> {
  return Object.fromEntries(CATALOG.map((c) => [c.id, { q: 0, m: c.m, h: c.h }]));
}

export function blankEstimate(): EstimateInput {
  return {
    name: "",
    juris: "Newcastle",
    ed: "2020",
    sf: 0,
    beds: 0,
    baths: 0,
    stories: 1,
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
    local: resolveJurisdiction("Newcastle").local.map((x) => ({ ...x })),
    add: [],
    opts: blankOpts(),
  };
}

type Preset = Partial<EstimateInput> & { name: string; juris: string };

const PRESET_DATA: Preset[] = [
  { name: "Quail Ridge Ct (Newcastle)", juris: "Newcastle", ed: "2020", sf: 1882, beds: 3, baths: 2, afci: 10, df: 5, gfr: 10, ac: 1, disc: 32, oth: 10, fix: "us", price: 13500 },
  { name: "Autumn Lane Ct (Newcastle)", juris: "Newcastle", ed: "2020", sf: 2096, beds: 3, baths: 2, afci: 11, df: 5, gfr: 10, ac: 1, disc: 34, oth: 10, fix: "us", price: 13800 },
  { name: "1049 NW 17th St (Newcastle)", juris: "Newcastle", ed: "2020", sf: 2228, beds: 4, baths: 2, afci: 12, df: 5, gfr: 10, ac: 1, disc: 36, oth: 10, fix: "us", price: 14200 },
  { name: "Clear Creek View (Guthrie)", juris: "Guthrie", ed: "2020", sf: 2462, beds: 4, baths: 2.5, stories: 2, afci: 12, df: 5, gfr: 11, ac: 1, disc: 40, oth: 12, fix: "us", well: true, aer: true, price: 14200 },
  { name: "Vrana, 1120 S Hadden (El Reno)", juris: "El Reno", ed: "2020", sf: 1265, beds: 3, baths: 2, afci: 9, df: 4, gfr: 11, ac: 1, disc: 38, oth: 8, fix: "builder", dryerE: true, price: 0 },
];

export function presets(): EstimateInput[] {
  return PRESET_DATA.map((p) => ({ ...blankEstimate(), ...p, local: resolveJurisdiction(p.juris).local.map((x) => ({ ...x })) }));
}
