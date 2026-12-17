// Forgiving pricebook search: "gfci", "gfi" and "ground fault" all match; "20 amp" = "20a"; "2 pole" = "2p";
// small typos ("brekaer") still match.
import type { PbItem } from "@/lib/tech/types";

const PHRASES: [RegExp, string][] = [
  [/ground\s*fault|g\.?f\.?c\.?i\.?|g\.?f\.?i\.?/g, " gfi "],
  [/arc\s*fault|a\.?f\.?c\.?i\.?/g, " afci "],
  [/(\d+)\s*(amps?|a)\b/g, " $1a "],
  [/(\d+)\s*-?\s*(volts?|v)\b/g, " $1v "],
  [/\b(double|two|2)[\s-]*pole\b|\b2\s*p\b|\bdp\b/g, " 2p "],
  [/\b(single|one|1)[\s-]*pole\b|\bs\.?\s*p\.?\b|\b1\s*p\b/g, " sp "],
  [/\b(three|3)[\s-]*way\b|\b3\s*\/\s*w\b|\b3w\b/g, " 3way "],
  [/\b(four|4)[\s-]*way\b|\b4\s*\/\s*w\b|\b4w\b/g, " 4way "],
  [/weather\s*proof|weather\s*resistant|\bw\s*\/\s*p\b|\bwp\b|\bwr\b/g, " wp "],
  [/tamper\s*resistant|\btr\b/g, " tr "],
  [/\b(\d+)\s*\/\s*(\d+)\b/g, " $1/$2 "], // 12/2, 10/3
  [/\b(\d+)\s*g(ang)?\b/g, " $1g "], // 1 gang, 2g
  [/\bsq(uare)?\b/g, " sq "],
];

const ALIASES: Record<string, string> = {
  outlet: "receptacle", outlets: "receptacle", recep: "receptacle", receps: "receptacle", receptacles: "receptacle",
  plug: "receptacle", plugs: "receptacle", duplex: "receptacle",
  switches: "switch", sw: "switch", toggle: "switch",
  breakers: "breaker", bkr: "breaker", brkr: "breaker", bk: "breaker",
  romex: "romex", nm: "romex", wire: "wire", wiring: "wire",
  light: "light", lights: "light", lighting: "light", fixture: "light", fixtures: "light", can: "can", cans: "can",
  recessed: "can", disc: "disk", disk: "disk", wafer: "wafer", wafers: "wafer",
  fan: "fan", fans: "fan", panel: "panel", panels: "panel", box: "box", boxes: "box",
  cover: "plate", covers: "plate", plate: "plate", plates: "plate", faceplate: "plate",
  dimmer: "dimmer", dimmers: "dimmer", smoke: "smoke", detector: "smoke", co: "co", co2: "co",
  generator: "generator", gen: "generator", generators: "generator", interlock: "interlock",
  surge: "surge", spd: "surge", ev: "ev", charger: "ev", tesla: "ev",
  permit: "permit", permits: "permit", labor: "labor", hour: "labor", hours: "labor", hr: "labor",
  conduit: "conduit", pipe: "conduit", emt: "emt", pvc: "pvc", flex: "flex",
  connector: "connector", connectors: "connector", coupling: "coupling", couplings: "coupling",
  disconnect: "disconnect", disco: "disconnect", meter: "meter", whip: "whip", cord: "cord",
  bulb: "bulb", bulbs: "bulb", led: "led", usb: "usb", gfi: "gfi", afci: "afci",
};

export function normalize(s: string): string[] {
  let t = ` ${s.toLowerCase().replace(/["”“]/g, " in ").replace(/[^a-z0-9/.\s-]/g, " ")} `;
  for (const [re, rep] of PHRASES) t = t.replace(re, rep);
  return t
    .replace(/[.\-]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => ALIASES[w] ?? w);
}

function editDistanceAtMost1(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else if (a[i + 1] === b[j] && a[i] === b[j + 1]) { i += 2; j += 2; } // swapped letters
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

export type Indexed = { item: PbItem; name: string[]; all: string[]; text: string };

export function indexItems(items: PbItem[]): Indexed[] {
  return items.map((item) => {
    const name = normalize(`${item.name} ${item.code}`);
    const all = [...new Set([...name, ...normalize(item.desc)])];
    return { item, name, all, text: all.join(" ") };
  });
}

/** Best matches first. Every word typed has to match something on the item. */
export function search(index: Indexed[], query: string, boost: Set<number>, limit = 60): PbItem[] {
  const words = normalize(query);
  if (!words.length) return [];
  const scored: { item: PbItem; score: number }[] = [];
  for (const x of index) {
    let score = 0;
    let ok = true;
    for (const w of words) {
      let best = 0;
      for (const tok of x.name) {
        if (tok === w) best = Math.max(best, 10);
        else if (tok.startsWith(w)) best = Math.max(best, 7);
        else if (w.length >= 4 && editDistanceAtMost1(w, tok)) best = Math.max(best, 4);
      }
      if (best < 7) {
        for (const tok of x.all) {
          if (tok === w) best = Math.max(best, 5);
          else if (tok.startsWith(w)) best = Math.max(best, 3);
          else if (w.length >= 4 && editDistanceAtMost1(w, tok)) best = Math.max(best, 2);
        }
      }
      if (!best && w.length >= 3 && x.text.includes(w)) best = 1;
      if (!best) { ok = false; break; }
      score += best;
    }
    if (!ok) continue;
    if (boost.has(x.item.id)) score += 6;
    score -= x.item.name.length / 200; // shorter, simpler names first when tied
    scored.push({ item: x.item, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.item);
}
