import { existsSync } from "node:fs";

import { describe, expect, it } from "vitest";
import { madeBy, rawTotal, tree } from "@seed-archive/ui/crafting";
import { MESSAGE_KEYS } from "@seed-archive/ui/localization";

import type { TreeNode } from "@seed-archive/ui/crafting";

import {
  bookOf,
  CONSTRUCTION,
  FABRICATORS,
  Game,
  nameOf,
  RECIPES_PATH,
  recipesPath,
  SHEETS,
} from "@/lib/crafting";
import { MENU } from "@/lib/menu";
import crafting from "@/lib/oni/crafting.json";
import { serverIntl } from "@/lib/i18n/server";

// The recipe components' own words (their column heads, buttons, units) come
// from the site's catalogue: none of them may fall back to English keys.
it.each(MESSAGE_KEYS.filter((k) => k.startsWith("archive.crafting.")))(
  "names the recipe components' message %s",
  (id) => {
    const intl = serverIntl("en");
    expect(id in intl.messages).toEqual(true);
  },
);

// Every node of a tree.
const nodes = (node: TreeNode): TreeNode[] => [
  node,
  ...node.parts.flatMap(nodes),
];

// The book the generator wrote, turned into the shared shape: what the
// Database's pages read. The numbers are the game's (its docs/crafting.md).
const book = bookOf(Game.BASE, (path) => path, {
  [CONSTRUCTION]: "Construction",
});

// The recipes tool (oxygen-not-included-site#84): the Database links to it by
// a fabricator (`?station=`) or by what is wanted (`?want=`), and the Tools
// menu holds it.
describe("the recipes tool", () => {
  it("opens a fabricator's recipes and an item's", () => {
    const station = recipesPath({ station: "Kiln" });
    const want = recipesPath({ want: "RefinedCarbon" });
    expect(station).toEqual("/tools/recipes?station=Kiln");
    expect(want).toEqual("/tools/recipes?want=RefinedCarbon");
  });

  it("stands under Tools, not under the Database", () => {
    const hrefs = (id: string) =>
      MENU.find((item) => item.id === id)!.pages.map((p) => p.href);
    expect(hrefs("archive.tools")).toContain(RECIPES_PATH);
    expect(hrefs("archive.database")).not.toContain("/database/recipes");
  });

  it("links an element made by a fabricator to the recipes that make it", () => {
    // Refined Carbon comes out of the Kiln, a fabricator.
    const makers = madeBy(book, "RefinedCarbon");
    expect(
      makers.some((r) => r.at.some((s) => FABRICATORS.includes(s))),
    ).toEqual(true);
    expect(FABRICATORS).toContain("Kiln");
  });
});

describe("the game's pictures", () => {
  // A building, an item and an element, each with the game's own picture on
  // its kind's sheet, which the site serves.
  it.each([
    ["Electrolyzer", "buildings"],
    ["MushBar", "items"],
    ["Copper", "elements"],
  ])("gives %s a tile of the %s sheet", (id, sheet) => {
    const icon = book.items[id].icon;
    expect(icon?.sheet).toEqual(sheet);
    expect(SHEETS[sheet].src).toEqual(`/crafting/${sheet}.png`);
    expect(existsSync(`public/crafting/${sheet}.png`)).toEqual(true);
  });

  it("leaves no item without its picture, a group aside", () => {
    // The fetch drone (Flydo), the launch pad and a worn suit were the hardest:
    // a config that fails outside the game, an animation whose `ui` symbol
    // comes last, a worn form built from its suit's animation.
    const bare = Object.entries(crafting.items)
      .filter(([id, [kind]]) => kind !== "group" && !book.items[id].icon)
      .map(([id]) => id);
    expect(bare).toEqual([]);
  });

  it("turns a converter's tag into a group of what carries it", () => {
    // The water sieve's and gas filter's Filter: sand and regolith (the
    // elements' tags in the game's element tables).
    expect(book.items.Filter.members).toEqual(["Regolith", "Sand"]);
  });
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

  it("trees one craft of steel, 100 kg, down to what the asteroid holds", () => {
    const steel = tree(book, "Steel");
    expect(steel.amount).toEqual({ n: 100, unit: "kg" });
    expect(steel.runs).toBe(1);
    const total = rawTotal(steel);
    expect(
      total.raw.some((r) => r.item === "Iron" || r.item === "IronOre"),
    ).toBe(true);
  });

  it("never takes a converter into a tree", () => {
    const amounts = nodes(tree(book, "Steel")).map((node) => node.amount.unit);
    expect(amounts).not.toContain("kg/s");
  });

  it("leaves a Spaced Out! building out of the base game", () => {
    const spaced = bookOf(Game.SPACED_OUT, (path) => path, {});
    expect(spaced.recipes.length).toBeGreaterThan(book.recipes.length);
  });
});
