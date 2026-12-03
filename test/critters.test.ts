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

  it("groups a diet by what it makes and the share of the mass", () => {
    // BaseHatchConfig: rock into Coal at half its mass, food into Coal at
    // three quarters: two lines, both Coal.
    const coal = critter("Hatch").diet.filter((d) => d.makes === "Coal");
    const rock = coal.find((d) => d.eats.includes("Sedimentary Rock"));
    expect(coal).toHaveLength(2);
    expect(rock?.conversion).toEqual(0.5);
  });

  // HatchTuning.STANDARD_CALORIES_PER_CYCLE 700 000 calories (700 kcal);
  // rock at 5 000 calories a kilogram: 140 kg eaten, 70 kg of Coal a cycle.
  // PuftConfig: 200 kcal a cycle of Polluted Oxygen at 4 000 calories a
  // kilogram, into Slime at 0.95: 50 kg into 47.5 kg.
  it.each([
    ["Hatch", "Sedimentary Rock", 140, 70],
    ["Puft", "Polluted Oxygen", 50, 47.5],
  ])("%s eats %s by the kilogram a cycle", (name, food, eaten, made) => {
    const line = critter(name).diet.find((d) => d.eats.includes(food));
    expect(line?.eatsPerCycle).toEqual(eaten);
    expect(line?.makesPerCycle).toEqual(made);
  });

  it("gives no kilograms where the share or the calories differ", () => {
    // The Hatch's foods each carry their own calories a kilogram.
    const food = critter("Hatch").diet.find((d) => d.eats.includes("Mush Bar"));
    expect(food?.conversion).toEqual(0.75);
    expect(food?.eatsPerCycle).toEqual(null);
  });

  it("gives a critter's burn, lifespan and laying", () => {
    // HatchConfig: 700 kcal a cycle, 100 cycles (AgeMax), an egg every 60.
    const hatch = critter("Hatch");
    expect(hatch.caloriesPerCycle).toEqual(700);
    expect(hatch.lifespan).toEqual(100);
    expect(hatch.eggCycles).toEqual(60);
  });

  it("names the egg weights", () => {
    // HatchTuning.EGG_CHANCES_BASE: Hatch 0.98, Stone and Sage Hatch 0.02.
    expect(critter("Hatch").eggs).toEqual([
      { critter: "Hatch", weight: 0.98 },
      { critter: "Stone Hatch", weight: 0.02 },
      { critter: "Sage Hatch", weight: 0.02 },
    ]);
  });

  // EGG_CHANCE_MODIFIERS. HatchHard: 0.05 / 700 000 a calorie of Sedimentary
  // Rock, 0.05 a cycle fed only on it. PacuTropical: 8.33e-5 a second at
  // 35–80 °C, 0.05 a cycle. PokeFreshWater: 0.00025 a second in Water, 0.15 a
  // cycle, falling as much outside it. DivergentWorm: 0.025 each tended crop.
  // LightBugBlue: 0.00125 a calorie of Salsa, past a whole a cycle, so whole.
  it.each([
    ["Stone Hatch", "Eats: Sedimentary Rock", 0.05, false, false],
    ["Tropical Pacu", null, 0.05, false, false],
    ["Sanishell", null, 0.15, false, true],
    ["Grubgrub", null, 0.025, true, false],
    ["Azure Bug", null, 1, false, false],
  ])(
    "%s's egg: its condition and its shift",
    (name, text, shift, tended, invert) => {
      const [condition] = critter(name).favoured;
      if (text !== null) {
        expect(condition.text).toEqual(text);
      }
      expect(condition.shift).toEqual(shift);
      expect(condition.tended).toEqual(tended);
      expect(condition.invert).toEqual(invert);
    },
  );

  it("names a family by the critter no condition favours", () => {
    // Regal Bammoth hatches on a diet; Bammoth by default.
    expect(critter("Regal Bammoth").family).toEqual("Bammoth");
    const [, puft] = crittersByFamily().find(([f]) => f === "Puft") ?? [];
    expect(puft?.[0].name).toEqual("Puft");
  });
});
