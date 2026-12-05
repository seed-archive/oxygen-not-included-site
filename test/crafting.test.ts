import { existsSync } from "node:fs";

import { describe, expect, it } from "vitest";
import { madeBy, rawTotal, tree } from "@seed-archive/ui/crafting/book";
import { MESSAGE_KEYS } from "@seed-archive/ui/localization";

import type { TreeNode } from "@seed-archive/ui/crafting/book";

import { CONSTRUCTION, Game, RecipePage } from "@/lib/crafting";
import { MENU, pagesOf } from "@/lib/menu";
import { CRAFTING, CRAFTING_DATA } from "@/lib/oni/crafting";
import crafting from "@/lib/oni/crafting.json";
import { serverIntl } from "@/lib/i18n/server";

const {
  bookOf,
  FABRICATORS,
  makerOf,
  nameOf,
  recipesPath,
  SHEETS,
  stationsOf,
} = CRAFTING;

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

// The recipe tool (the portal's docs/crafting.md → The recipe tool;
// oxygen-not-included-site#94): two pages of Tools, crafting and cooking, a
// station by its English name in the address, the Database linking to it.
describe("the recipe tool", () => {
  // The Metal Refinery is a fabricator of the Refining menu, the Electric
  // Grill one of the Food menu: each opens on its own page by its name.
  it.each([
    ["MetalRefinery", undefined, "/tools/crafting?station=metal-refinery"],
    ["CookingStation", undefined, "/tools/cooking?station=electric-grill"],
    [
      "Kiln",
      "RefinedCarbon",
      "/tools/crafting?station=kiln&want=RefinedCarbon",
    ],
  ])("addresses %s's recipes", (station, want, path) => {
    const address = recipesPath(station, want);
    expect(address).toEqual(path);
  });

  // The cooking page holds the Food menu's stations and nothing else; the
  // crafting page every other fabricator.
  it("splits the stations into crafting and cooking", () => {
    const cooking = stationsOf(RecipePage.COOKING, Game.BASE);
    const crafting = stationsOf(RecipePage.CRAFTING, Game.BASE);
    expect(cooking).toContain("CookingStation");
    expect(cooking).toContain("MicrobeMusher");
    expect(cooking).not.toContain("Kiln");
    expect(crafting).toContain("Kiln");
    expect(crafting).not.toContain("CookingStation");
    expect(cooking.filter((s) => crafting.includes(s))).toEqual([]);
  });

  // The build menu's order: the Food menu comes before Refining, Refining
  // before Equipment; no station is offered twice.
  it("lists the stations in the build menu's order", () => {
    const crafting = stationsOf(RecipePage.CRAFTING, Game.BASE);
    expect(crafting.indexOf("Kiln")).toBeLessThan(
      crafting.indexOf("CraftingTable"),
    );
    expect(new Set(crafting).size).toEqual(crafting.length);
  });

  // A Spaced Out! station (the Uranium Centrifuge) is offered only there.
  it("offers a station only in the game that has its recipes", () => {
    const base = stationsOf(RecipePage.CRAFTING, Game.BASE);
    const spacedOut = stationsOf(RecipePage.CRAFTING, Game.SPACED_OUT);
    expect(base).not.toContain("UraniumCentrifuge");
    expect(spacedOut).toContain("UraniumCentrifuge");
  });

  // A group has no page (the portal's docs/seo.md): the two pages stand under
  // Tools beside the map, a plain list of three.
  it("stands under Tools, its two pages beside the map", () => {
    const tools = MENU.find((item) => item.id === "archive.tools")!;
    const pages = pagesOf(tools).map((p) => p.href);
    expect(pages).toEqual(["/tools/map", "/tools/crafting", "/tools/cooking"]);
    expect(tools.groups).toEqual(undefined);
    const database = MENU.find((item) => item.id === "archive.database")!;
    expect(pagesOf(database).map((p) => p.href)).not.toContain(
      "/database/recipes",
    );
  });

  it("sends an element made by a fabricator to the station that makes it", () => {
    // Refined Carbon comes out of the Kiln; Oxygen only out of converters.
    expect(makerOf("RefinedCarbon")).toEqual("Kiln");
    expect(makerOf("Oxygen")).toEqual(undefined);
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
  // The browser gets the book as a page's prop: each name in English, without
  // the game's string key the generator writes beside it.
  it("hands the browser each name in English alone", () => {
    const names = Object.values(CRAFTING_DATA.names);
    const keys = names.filter((name) => name.startsWith("STRINGS."));
    expect(names).toHaveLength(Object.keys(crafting.names).length);
    expect(CRAFTING_DATA.names.RockCrusher).toEqual("Rock Crusher");
    expect(keys).toEqual([]);
  });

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
