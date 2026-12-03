import data from "./mixing.json";

// What world and subworld mixing can do to each cluster a player can pick,
// written by the Oxygen Not Included generator from the game's own files, in
// the game's English: every asteroid of the cluster in its order, whether the
// cluster starts on it, the pack asteroids that may take its place, how many
// biome slots it has and the pack biomes that may fill them.
export type MixingWorld = {
  name: string;
  start: boolean;
  asteroids: string[];
  biomeSlots: number;
  biomes: string[];
};

export type MixingCluster = {
  prefix: string;
  name: string;
  spacedOut: boolean;
  worlds: MixingWorld[];
};

export const MIXING_CLUSTERS: MixingCluster[] = data.clusters;

// The clusters of one game, base game or Spaced Out!, by name.
export const mixingClusters = (spacedOut: boolean): MixingCluster[] =>
  MIXING_CLUSTERS.filter((c) => c.spacedOut === spacedOut).sort((a, b) =>
    a.name.localeCompare(b.name),
  );

// Every pack biome some slot of the cluster takes, in the order the game
// lists the mixing settings.
export const clusterBiomes = (c: MixingCluster): string[] => [
  ...new Set(c.worlds.flatMap((w) => w.biomes)),
];
