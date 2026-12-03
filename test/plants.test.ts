import { describe, expect, it } from "vitest";

import { PLANTS } from "@/lib/oni/plants";

const plant = (name: string) => {
  const found = PLANTS.find((p) => p.name === name);
  if (!found) {
    throw new Error(`no plant ${name}`);
  }
  return found;
};

// The plants table, from the game's files and code the Oxygen Not Included
// generator reads.
describe("the plants table", () => {
  it("gives a plant's temperatures in °C", () => {
    // ExtendEntityToBasicPlant defaults, Mealwood's config: 283.15 K to 303.15 K,
    // lethal at 218.15 K and 398.15 K.
    expect(plant("Mealwood").celsius).toEqual({
      lethalLow: -55,
      warningLow: 10,
      warningHigh: 30,
      lethalHigh: 125,
    });
  });

  it("gives what a plant needs a cycle", () => {
    // Sleet Wheat: Water 0.0333 kg/s and Dirt 0.00833 kg/s, a cycle of 600 s.
    const wheat = plant("Sleet Wheat");
    expect(wheat.irrigation).toEqual([{ item: "Water", kg: 20 }]);
    expect(wheat.fertilizer).toEqual([{ item: "Dirt", kg: 5 }]);
  });

  it("folds a branch's crop into its tree and lists the tree once", () => {
    // ForestTreeBranch carries the Arbor Tree's wood.
    const arbor = PLANTS.filter((p) => p.name === "Arbor Tree");
    expect(arbor).toHaveLength(1);
    expect(arbor[0].crop?.products[0].item).toEqual("Wood");
  });

  it("finds a plant a world's features or points of interest place", () => {
    // Rime's biomes hold no Waterweed; what its global features and its
    // template rules place does.
    expect(plant("Waterweed").worlds).toContain("Rime");
  });

  it("names a plant's seed as the game does", () => {
    // BasicFabricMaterialPlantConfig registers its seed inside its own
    // prefab: "Thimble Reed Seed", never its id.
    expect(plant("Thimble Reed").seed).toEqual("Thimble Reed Seed");
  });

  it("gives the Ovagro Node the fig its vines bear", () => {
    // VineBranch grows from the Node's seed and bears one Ovagro Fig every
    // 1800 s, three cycles (the game's VineBranchConfig).
    const node = plant("Ovagro Node");
    expect(node.crop?.products).toEqual([{ count: 1, item: "Ovagro Fig" }]);
    expect(node.crop?.cycles).toEqual(3);
  });

  it("leaves out what is no plant a player grows", () => {
    // BeeHive has neither seed nor crop.
    expect(PLANTS.find((p) => p.id === "BeeHive")).toBeUndefined();
  });

  it("lists where a plant grows wild", () => {
    expect(plant("Mealwood").biomes).toContain("Sandstone Biome");
  });

  // Growing: GROWTH_RATE 1/600 a second tended, WILD_GROWTH_RATE a quarter of
  // it wild, so a wild crop takes four times as long: Mealwood 3 → 12 cycles,
  // Bristle Blossom 6 → 24.
  it.each([
    ["Mealwood", 3, 12],
    ["Bristle Blossom", 6, 24],
  ])("gives %s's crop tended and wild", (name, tended, wild) => {
    const crop = plant(name).crop;
    expect(crop?.cycles).toEqual(tended);
    expect(crop?.wildCycles).toEqual(wild);
  });

  it("gives the lux a plant needs", () => {
    // PrickleFlowerConfig: MinLightLux 200; Mealwood needs no light.
    expect(plant("Bristle Blossom").lux).toEqual(200);
    expect(plant("Mealwood").lux).toEqual(null);
  });

  it("gives what a plant does to the air", () => {
    // OxyfernConfig: Carbon Dioxide in, Oxygen out. ColdBreatherConfig: any
    // gas, 1 kg a second, emitted 5 °C colder.
    expect(plant("Oxyfern").air?.takes).toEqual("Carbon Dioxide");
    expect(plant("Oxyfern").air?.gives).toEqual(["Oxygen"]);
    const wheezewort = plant("Wheezewort").air;
    expect(wheezewort?.takes).toEqual(null);
    expect(wheezewort?.coolsBy).toEqual(5);
    expect(wheezewort?.kgPerCycle).toEqual(600);
  });

  // OxyfernConfig: a wild Oxyfern takes in 0.00015625 kg/s of Carbon Dioxide,
  // a replanted one four times as much (Oxyfern.SetConsumptionRate), and gives
  // off 50 times the mass in Oxygen (its converter's 0.03125 over 0.000625):
  // 0.09375 kg into 4.6875 kg a cycle wild, 0.375 into 18.75 replanted.
  it("gives the Oxyfern's gases a cycle, wild and replanted", () => {
    const air = plant("Oxyfern").air;
    expect(air?.wild).toEqual({ takes: 0.09375, gives: 4.6875 });
    expect(air?.replanted).toEqual({ takes: 0.375, gives: 18.75 });
  });

  // FlytrapConsumptionMonitor: the Lura Plant catches what carries the Flyer
  // tag (a Puft, a Shine Bug, a Gnit), not a walking critter (a Hatch).
  it("lists what the Lura Plant catches", () => {
    const prey = plant("Lura Plant").prey;
    expect(prey).toContain("Puft");
    expect(prey).toContain("Shine Bug");
    expect(prey).toContain("Gnit");
    expect(prey).not.toContain("Hatch");
    expect(plant("Mealwood").prey).toEqual([]);
  });

  it("gives Spaced Out!'s radiation and mutations", () => {
    // ExtendEntityToBasicPlant: max_radiation 2200 by default (the Oxyfern),
    // Mealwood's config 4600; a crop plant gets MutantPlant, the Oxyfern not.
    expect(plant("Oxyfern").maxRadiation).toEqual(2200);
    expect(plant("Mealwood").maxRadiation).toEqual(4600);
    expect(plant("Mealwood").mutable).toEqual(true);
    expect(plant("Oxyfern").mutable).toEqual(false);
  });
});
