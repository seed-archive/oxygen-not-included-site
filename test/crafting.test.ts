import { describe, expect, it } from "vitest";
import { madeBy, rawTotal, tree } from "@seed-archive/ui/crafting";

import { bookOf, choose, CONSTRUCTION, Game, nameOf } from "@/lib/crafting";

// The book the generator wrote, turned into the shared shape: what the
// Database's pages read. The numbers are the game's (its docs/crafting.md).
const book = bookOf(Game.BASE, (path) => path, {
  [CONSTRUCTION]: "Construction",
});

describe("the crafting book", () => {
  it("names things as the game does", () => {
    expect(nameOf("RockCrusher")).toBe("Rock Crusher");
    expect(book.items.Iron.name).toBe("Iron");
  });

  it("counts elements in kg and gives the Kiln's ceramic its five fuels", () => {
    const kiln = madeBy(book, "Ceramic").find((r) => r.at.includes("Kiln"))!;
    expect(kiln.out[0]).toEqual({ item: "Ceramic", n: 100, unit: "kg" });
    expect(kiln.in[1].any).toHaveLength(5);
    expect(kiln.cells).toEqual({ temperature: "Heated" });
  });

  it("makes a building at Construction of a material of your choice", () => {
    const kiln = madeBy(book, "Kiln").find((r) => r.at.includes(CONSTRUCTION))!;
    expect(kiln.in[0]).toEqual({
      any: [{ item: "Metal", n: 200, unit: "kg" }],
      material: true,
    });
    expect(book.items.Metal.members).toContain("IronOre");
  });

  it("gives converters as rates", () => {
    const electrolyzer = book.recipes.find((r) =>
      r.at.includes("Electrolyzer"),
    )!;
    expect(electrolyzer.out).toEqual([
      { item: "Oxygen", n: 0.888, unit: "kg/s" },
      { item: "Hydrogen", n: 0.112, unit: "kg/s" },
    ]);
  });

  it("trees steel in whole batches down to what the asteroid holds", () => {
    const steel = tree(book, "Steel", 150, choose, { depth: 6, batches: true });
    expect(steel.recipe?.at).toEqual(["MetalRefinery"]);
    // 150 kg of steel takes two whole batches of 100 kg.
    expect(steel.runs).toBe(2);
    const total = rawTotal(steel);
    expect(
      total.raw.some((r) => r.item === "Iron" || r.item === "IronOre"),
    ).toBe(true);
  });

  it("never takes a converter into a tree", () => {
    expect(choose("Oxygen", madeBy(book, "Oxygen"), [])).toBeUndefined();
  });

  it("leaves a Spaced Out! building out of the base game", () => {
    const spaced = bookOf(Game.SPACED_OUT, (path) => path, {});
    expect(spaced.recipes.length).toBeGreaterThan(book.recipes.length);
  });
});
