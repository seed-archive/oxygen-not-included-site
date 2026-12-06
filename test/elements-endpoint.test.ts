import { describe, expect, it, vi } from "vitest";
import { type Book, madeBy } from "@seed-archive/ui/crafting/book";

import { GET } from "@/app/api/elements/[lang]/route";
import { Fact, Game } from "@/lib/crafting";
import { elementIds, elementsTable, tableInGame } from "@/lib/oni/book";
import crafting from "@/lib/oni/crafting.json";

// `server-only` refuses any import outside a server build; the test is one.
vi.mock("server-only", () => ({}));

// The elements table on its endpoint (the portal's docs/crafting.md → Other
// heavy tables): every element, both games' converters, the base game's as
// the page's first view.

const LANG = "en";
// The elements of the generator's book: the items whose kind is a state.
const STATES = new Set(["solid", "liquid", "gas"]);
const ELEMENTS = Object.entries(crafting.items)
  .filter(([, [kind]]) => STATES.has(String(kind)))
  .map(([id]) => id);

const madeAt = (book: Book, id: string) =>
  [...new Set(madeBy(book, id).flatMap((r) => r.at))].sort();

describe("the elements endpoint", () => {
  it("answers every element of the generator's data, each with its state", async () => {
    const response = await GET(new Request("http://localhost"), {
      params: Promise.resolve({ lang: LANG }),
    });
    const table: Book = await response.json();
    const ids = Object.keys(table.items).filter(
      (id) => table.items[id].facts?.[Fact.STATE],
    );
    expect(response.status).toEqual(200);
    expect(ids.sort()).toEqual([...ELEMENTS].sort());
    expect(table.items.Oxygen.facts?.[Fact.STATE]).toEqual("gas");
  });

  // A language of the archive the section does not publish yet.
  it("answers 404 for an unpublished language", async () => {
    const response = await GET(new Request("http://localhost"), {
      params: Promise.resolve({ lang: "ru" }),
    });
    expect(response.status).toEqual(404);
  });

  it("lists the converters that make an element, in each game's view", () => {
    // Oxygen comes out of the Electrolyzer in both games; the table holds no
    // fabricator's recipe, so every maker is a converter.
    const table = elementsTable(LANG);
    const base = tableInGame(table, Game.BASE, elementIds(LANG));
    expect(madeAt(base, "Oxygen")).toContain("Electrolyzer");
    expect(
      table.recipes.every((r) => r.out.some((o) => o.unit === "kg/s")),
    ).toEqual(true);
  });

  it("keeps in the first view every element, a converter or not", () => {
    const table = elementsTable(LANG);
    const first = tableInGame(table, Game.BASE, elementIds(LANG));
    const ids = Object.keys(first.items).filter(
      (id) => first.items[id].facts?.[Fact.STATE],
    );
    expect(ids.sort()).toEqual([...ELEMENTS].sort());
  });
});
