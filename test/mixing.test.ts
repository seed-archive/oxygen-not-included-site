import { describe, expect, it } from "vitest";

import { MIXING_CLUSTERS } from "@/lib/oni/mixing";

const cluster = (prefix: string) => {
  const found = MIXING_CLUSTERS.find((c) => c.prefix === prefix);
  if (!found) {
    throw new Error(`no cluster ${prefix}`);
  }
  return found;
};

// What mixing can do to each cluster, from the game's files the Oxygen Not
// Included generator reads.
describe("the world-mixing tables", () => {
  it("gives the base game's Terra biome slots but no asteroid slot", () => {
    // worlds/SandstoneDefault.yaml: six subworldMixingRules; the base game's
    // clusters mark no worldMixing slot.
    const terra = cluster("SNDST-A");
    expect(terra.worlds).toHaveLength(1);
    expect(terra.worlds[0].biomeSlots).toEqual(6);
    expect(terra.worlds[0].asteroids).toEqual([]);
  });

  it("lets a pack asteroid replace a Spaced Out! cluster's small world", () => {
    // VanillaSandstoneCluster: the Tundra Asteroid's slot requires Mixing and
    // SmallWorld, which MixingCeresAsteroid carries.
    const tundra = cluster("V-SNDST-C").worlds.find(
      (w) => w.name === "Tundra Asteroid",
    );
    expect(tundra?.asteroids).toContain("Ceres Fragment");
  });

  it("mixes no pack's asteroid into that pack's own cluster", () => {
    // CeresMixingSettings forbids the CeresCluster tag.
    const asteroids = cluster("CER-C").worlds.flatMap((w) => w.asteroids);
    expect(asteroids).not.toContain("Ceres Fragment");
    expect(asteroids).toContain("Marinea Fragment");
  });
});
