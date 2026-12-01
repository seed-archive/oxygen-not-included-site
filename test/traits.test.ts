import { describe, expect, it } from "vitest";

import { TRAITS } from "@/lib/oni/traits";

const trait = (id: string) => {
  const found = TRAITS.find((t) => t.id === id);
  if (!found) {
    throw new Error(`no trait ${id}`);
  }
  return found;
};

// The world traits table, from the game's trait files the Oxygen Not Included
// generator reads.
describe("the world traits table", () => {
  it("lists the base game's and Spaced Out!'s traits", () => {
    // worldgen/traits/MetalPoor.yaml and dlc/expansion1/worldgen/traits/LushCore.yaml.
    expect(trait("traits/MetalPoor").content).toEqual("Base game");
    expect(trait("expansion1::traits/LushCore").content).toEqual("Spaced Out!");
  });

  it("lists a base-game trait Spaced Out! replaces, and says so", () => {
    // worldgen/traits/Volcanoes.yaml: forbiddenDLCIds EXPANSION1_ID; the Spaced
    // Out! trait of the same name lives in dlc/expansion1.
    expect(trait("traits/Volcanoes").forbidden).toEqual(["Spaced Out!"]);
    expect(trait("expansion1::traits/Volcanoes").forbidden).toEqual([]);
  });

  it("names the traits a trait rules out", () => {
    // MetalPoor.yaml: exclusiveWith traits/MetalRich.
    expect(trait("traits/MetalPoor").excludes).toEqual(["Metal Rich"]);
  });

  it("scales the ores a trait names", () => {
    // MetalPoor.yaml: Cuprite massMultiplier .8, bandMultiplier .8.
    const copper = trait("traits/MetalPoor").elements.find(
      (e) => e.element === "Copper Ore",
    );
    expect(copper?.mass).toBeCloseTo(0.8);
    expect(copper?.band).toBeCloseTo(0.8);
  });

  it("names a random geyser and a crashed satellite as finds", () => {
    expect(trait("traits/GeoActive").finds).toEqual(["Random geyser"]);
    expect(trait("expansion1::traits/CrashedSatellites").finds).toContain(
      "Crashed Satellite",
    );
  });
});
