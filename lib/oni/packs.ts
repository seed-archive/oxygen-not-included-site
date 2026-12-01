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
};

export const PACKS: Pack[] = data.packs;

export const packById = (id: string): Pack => {
  const pack = PACKS.find((p) => p.id === id);
  if (!pack) {
    throw new Error(`no pack ${id} in packs.json`);
  }
  return pack;
};
