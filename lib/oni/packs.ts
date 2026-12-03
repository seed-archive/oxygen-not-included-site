import data from "./packs.json";

// What Spaced Out! and each pack add to the base game, written by the Oxygen
// Not Included generator in the game's English: its name and one-line
// description, the clusters it brings, what it lets a player mix into another
// cluster, and the entries it adds to the game's encyclopedia.
export type Pack = {
  id: string;
  name: string;
  tagline: string | null;
  clusters: { prefix: string; name: string }[];
  // The elements its biomes hold that no earlier content's biomes do.
  elements: string[];
  critters: string[];
  plants: string[];
  materials: string[];
  mixingWorlds: string[];
  mixingBiomes: string[];
  // Spaced Out!'s rocket engines; empty for the other packs.
  engines: Engine[];
};

// A rocket engine: its fuel (radbolts counted in particles, everything else in
// kg), whether it needs an oxidizer, its power and burden, the tallest rocket
// (cells) and most modules it lifts, the fuel it burns a hex and, for an engine
// that needs an oxidizer, the kg of each oxidizer a hex, and the tank built
// into it with the hexes that tank alone carries it.
export type Engine = {
  name: string;
  fuel: string;
  radbolts: boolean;
  oxidizer: boolean;
  power: number;
  burden: number;
  maxHeight: number;
  maxModules: number;
  fuelPerHex: number;
  oxidizerPerHex: { oxidizer: string; kg: number }[];
  tank: number | null;
  tankHexes: number | null;
};

export const PACKS: Pack[] = data.packs;

export const packById = (id: string): Pack => {
  const pack = PACKS.find((p) => p.id === id);
  if (!pack) {
    throw new Error(`no pack ${id} in packs.json`);
  }
  return pack;
};
