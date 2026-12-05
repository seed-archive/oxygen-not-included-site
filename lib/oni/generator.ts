import { BASE_PATH } from "@/lib/site";

// The map computes in the browser with this file nearly whole (its names,
// palette, kinds, seeds, and the coordinate's settings through `coordinate.ts`),
// so the map's client components import it (the `react` rule → Server and
// client components). The geyser types' rolls are the one part only the
// server reads (the geysers page), a few KB not worth a file of their own.
import generator from "./generator.json";

// The generator's numbers named: the kinds of places and of worlds, and the
// recorded coordinates the map can show. Written by the Oxygen Not Included generator.
export const KINDS: string[] = generator.kinds;
export const WORLD_KINDS: string[] = generator.worlds;
export const SEEDS: string[] = generator.seeds;
// Each cluster's name as the game's cluster picker shows it, by the prefix a
// coordinate starts with.
const CLUSTERS: Record<string, { name: string }> = generator.clusters;

// The game's name of a coordinate's cluster: its prefix is every part but the
// last four (seed, settings, story and mixing codes).
export function clusterName(coordinate: string): string | undefined {
  const prefix = coordinate.split("-").slice(0, -4).join("-");
  return CLUSTERS[prefix]?.name;
}
// The game's own English names, by the game's keys: every element of the map
// and of the geyser table, every geyser type, and every story trait.
export const ELEMENT_NAMES: Record<string, string> = generator.names.elements;
export const GEYSER_NAMES: Record<string, string> = generator.names.geysers;
export const STORY_NAMES: Record<string, string> = generator.names.stories;

// The wasm-bindgen glue beside the .wasm, as an absolute URL the worker can import.
export function moduleUrl(): string {
  return new URL(`${BASE_PATH}/wasm/map.js`, window.location.href).href;
}

// What the generator rolls for a geyser: the long-term average and emission
// while erupting (kg/s), eruption length and period (s), active and dormant
// spells (cycles), and output temperature (°C).
export type Geyser = {
  average: number;
  emit: number;
  erupt: number;
  period: number;
  active: number;
  dormant: number;
  temperature: number;
};

export type Place = { kind: string; x: number; y: number; geyser?: Geyser };

// Numbers a place in `places`: kind, x, y, then the geyser's seven (zeros for
// a place that is not a geyser). The Oxygen Not Included generator's layout.
const PLACE_STRIDE = 10;

export function decodePlaces(raw: Float32Array): Place[] {
  const out: Place[] = [];
  for (let i = 0; i + PLACE_STRIDE <= raw.length; i += PLACE_STRIDE) {
    const [average, emit, erupt, period, active, dormant, temperature] =
      raw.slice(i + 3, i + PLACE_STRIDE);
    out.push({
      kind: KINDS[raw[i]] ?? "unknown",
      x: raw[i + 1],
      y: raw[i + 2],
      geyser:
        average > 0
          ? { average, emit, erupt, period, active, dormant, temperature }
          : undefined,
    });
  }
  return out;
}

// Each kind of world's English name as the game's destination screen shows it,
// in `WORLD_KINDS` order.
export const WORLD_NAMES: string[] = generator.names.worlds;
// Every world trait's English name, in the order the map's `traits` call
// numbers them.
export const TRAIT_NAMES: string[] = generator.names.traits;
export const DEVICES: string[] = generator.devices;
// What each geyser type emits, by its kind: the element's id.
export const GEYSER_ELEMENTS: Record<string, string> = Object.fromEntries(
  generator.geyserTypes.map((g) => [g.id, g.element]),
);
