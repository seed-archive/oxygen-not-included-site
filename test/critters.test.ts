import { describe, expect, it } from "vitest";

import { CRITTERS, crittersByFamily } from "@/lib/oni/critters";

const critter = (name: string) => {
  const found = CRITTERS.find((c) => c.name === name);
  if (!found) {
    throw new Error(`no critter ${name}`);
  }
  return found;
};

// The critters table, from the game's files and code the Oxygen Not Included
// generator reads.
describe("the critters table", () => {
  it("lists where a critter lives wild", () => {
    // worldgen/subworlds/sandstone/Sandstone.yaml: its biomes' tags hold Hatch.
    expect(critter("Hatch").biomes).toContain("Sandstone Biome");
    // A morph only breeding makes is found wild nowhere.
    expect(critter("Smooth Hatch").worlds).toEqual([]);
  });

  it("gives the Pacu its seed diet, every seed by the game's name", () => {
    // BasePacuConfig.SeedDiet: every plantable seed, into Polluted Dirt; the
    // Thimble Reed's seed among them.
    const eats = critter("Pacu").diet.flatMap((d) => d.eats);
    expect(eats).toContain("Thimble Reed Seed");
    expect(eats.filter((e) => e.endsWith("PlantSeed"))).toEqual([]);
  });

  it("lists a species once, not its young", () => {
    // HatchBaby (a Hatchling) grows into a Hatch: no row of its own.
    expect(CRITTERS.some((c) => c.id === "HatchBaby")).toEqual(false);
    expect(CRITTERS.filter((c) => c.name === "Hatch")).toHaveLength(1);
  });

  it("finds a critter whose world files spell its id in another case", () => {
    // mobs.yaml OilFloater, the prefab Oilfloater.
    expect(critter("Slickster").biomes).toContain("Oily Biome");
  });

  it("groups a diet by what it makes", () => {
    // BaseHatchConfig.BasicRockDiet: rock into Coal; the food diet also makes Coal.
    const coal = critter("Hatch").diet.filter((d) => d.makes === "Coal");
    expect(coal).toHaveLength(1);
    expect(coal[0].eats).toContain("Sedimentary Rock");
  });

  it("names the egg weights and what favours a morph", () => {
    // HatchTuning.EGG_CHANCES_BASE: Hatch 0.98, Stone and Sage Hatch 0.02.
    expect(critter("Hatch").eggs).toEqual([
      { critter: "Hatch", weight: 0.98 },
      { critter: "Stone Hatch", weight: 0.02 },
      { critter: "Sage Hatch", weight: 0.02 },
    ]);
    // EGG_CHANCE_MODIFIERS: HatchHard, a diet of Sedimentary Rock.
    expect(critter("Stone Hatch").favoured).toEqual(["Eats: Sedimentary Rock"]);
  });

  it("names a family by the critter no condition favours", () => {
    // Regal Bammoth hatches on a diet; Bammoth by default.
    expect(critter("Regal Bammoth").family).toEqual("Bammoth");
    const [, puft] = crittersByFamily().find(([f]) => f === "Puft") ?? [];
    expect(puft?.[0].name).toEqual("Puft");
  });
});
