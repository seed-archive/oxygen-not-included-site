import data from "./meteors.json";
import { WORLDS } from "./worlds";

// The meteor showers, written by the Oxygen Not Included generator from the
// game's code: each world's seasons with the showers they start, what one
// shower drops on that world (expected comets, kg, and heat in kDTU above
// `referenceC`), every comet (its element, mass, and the temperatures it falls
// and lands at), and magma, where a player may drop what fell.
type Drop = { comet: string; count: number; kg: number; kdtu: number };
type Shower = {
  event: string;
  drops: {
    seconds: number;
    comets: number;
    kg: number;
    kdtu: number;
    drops: Drop[];
  };
};
type MeteorWorld = {
  id: string;
  width: number;
  seasons: {
    season: string;
    period: number;
    fromCycle: number;
    showers: Shower[];
  }[];
  kgPerCycle: number;
  kdtuPerCycle: number;
};
export type Comet = {
  name: string;
  element: string;
  elementName: string;
  mass: number[];
  fallingC: number[];
  landsC: number[];
  tiles: number;
  loose: number[];
  material: boolean;
  specificHeat: number | null;
  meltsC: number | null;
};

const METEOR_WORLDS: MeteorWorld[] = data.worlds;
export const COMETS: Record<string, Comet> = data.comets;

// The comet that brings the heat: the rock meteor, a pile of regolith landing
// hotter than it falls.
const ROCK = COMETS.RockComet;

// A row of the showers' table: the worlds that get the same showers at the
// same rate (same seasons, same width), named as the game names them.
export type MeteorRow = {
  worlds: string[];
  period: number;
  fromCycle: number;
  comets: string[];
  tonnesPerCycle: number;
  heatPerCycle: number;
};

const worldName = (id: string) => WORLDS.find((w) => w.id === id)?.name ?? id;

// Kilograms to tonnes, kDTU to MDTU.
const THOUSAND = 1000;

export function meteorRows(): MeteorRow[] {
  const rows = new Map<string, MeteorRow>();
  for (const w of METEOR_WORLDS) {
    const key = `${w.seasons.map((s) => s.season).join("+")}@${w.width}`;
    const row = rows.get(key);
    if (row) {
      row.worlds.push(worldName(w.id));
      continue;
    }
    const comets = w.seasons.flatMap((s) =>
      s.showers.flatMap((sh) =>
        sh.drops.drops.map((d) => COMETS[d.comet].name),
      ),
    );
    rows.set(key, {
      worlds: [worldName(w.id)],
      period: Math.max(...w.seasons.map((s) => s.period)),
      fromCycle: Math.max(...w.seasons.map((s) => s.fromCycle)),
      comets: [...new Set(comets)],
      tonnesPerCycle: w.kgPerCycle / THOUSAND,
      heatPerCycle: w.kdtuPerCycle / THOUSAND,
    });
  }
  return [...rows.values()]
    .map((r) => ({ ...r, worlds: [...new Set(r.worlds)].sort() }))
    .sort((a, b) => b.tonnesPerCycle - a.tonnesPerCycle);
}

// The comets that bring material, heaviest first.
export const materialComets = (): [string, Comet][] =>
  Object.entries(COMETS)
    .filter(([, c]) => c.material)
    .sort(([, a], [, b]) => b.mass[1] - a.mass[1]);

const n = (v: number) => v.toLocaleString("en", { maximumFractionDigits: 0 });

// The numbers the meteor guide's text names, `{{name}}` in its Markdown.
export const METEOR_TEXT: Record<string, string> = {
  rockMeteor: ROCK.name,
  rockElement: ROCK.elementName,
  rockTonnesFrom: n(ROCK.mass[0] / THOUSAND),
  rockTonnesTo: n(ROCK.mass[1] / THOUSAND),
  rockTiles: n(ROCK.tiles),
  rockFallsFrom: n(ROCK.fallingC[0]),
  rockFallsTo: n(ROCK.fallingC[1]),
  rockLandsFrom: n(ROCK.landsC[0]),
  rockLandsTo: n(ROCK.landsC[1]),
  rockMeltsC: n(ROCK.meltsC ?? 0),
  rockSpecificHeat: ROCK.specificHeat?.toLocaleString("en") ?? "",
  magma: data.magma.name,
  magmaC: n(data.magma.defaultC),
  magmaSpecificHeat: data.magma.specificHeat.toLocaleString("en"),
  heatReferenceC: n(data.referenceC),
};
