import { describe, expect, it, vi } from "vitest";
import type { Book, Recipe } from "@seed-archive/ui/crafting/book";

import { GET } from "@/app/api/buildings/[lang]/route";
import {
  CONSTRUCTION,
  Fact,
  Game,
  inGameOf,
  MENUS_IN_ORDER,
} from "@/lib/crafting";
import { buildingsTable, tableInGame } from "@/lib/oni/book";
import { CRAFTING } from "@/lib/oni/crafting";

// `server-only` refuses any import outside a server build; the test is one.
vi.mock("server-only", () => ({}));

// The buildings table on its endpoint (the portal's docs/crafting.md → Other
// heavy tables): one file of both games' rows, the base game's rows as the
// page's first view.

const LANG = "en";

const built = (book: Book) =>
  book.recipes.filter((r) => r.at[0] === CONSTRUCTION);
const gamesOf = (recipe: Recipe) => recipe.facts?.[Fact.GAMES];

describe("the buildings endpoint", () => {
  it("answers every building of both games, each with the games that hold it", async () => {
    const response = await GET(new Request("http://localhost"), {
      params: Promise.resolve({ lang: LANG }),
    });
    const table: Book = await response.json();
    const rows = built(table);
    const ids = rows.map((r) => r.out[0].item);
    const games = (id: string) =>
      gamesOf(rows.find((r) => r.out[0].item === id)!);
    // Every building of the generator's data in either game, once.
    const expected = CRAFTING.BUILDINGS.filter(
      (row) =>
        CRAFTING.inGameRow(Game.BASE, row) ||
        CRAFTING.inGameRow(Game.SPACED_OUT, row),
    ).map((row) => row[0]);
    expect(response.status).toEqual(200);
    expect([...ids].sort()).toEqual([...expected].sort());
    expect(games("Kiln")).toEqual([Game.BASE, Game.SPACED_OUT]);
    expect(games("UraniumCentrifuge")).toEqual([Game.SPACED_OUT]);
    expect(games("CommandModule")).toEqual([Game.BASE]);
  });

  // A language of the archive the section does not publish yet.
  it("answers 404 for an unpublished language", async () => {
    const response = await GET(new Request("http://localhost"), {
      params: Promise.resolve({ lang: "ru" }),
    });
    expect(response.status).toEqual(404);
  });

  it("orders the buildings by the build menu, then by name", () => {
    const rows = built(buildingsTable(LANG));
    const table = buildingsTable(LANG);
    const ranks = rows.map((r) => {
      const rank = table.items[r.out[0].item].facts?.[Fact.RANK];
      return typeof rank === "number" ? rank : -1;
    });
    const sorted = [...ranks].sort((a, b) => a - b);
    expect(ranks).toEqual(sorted);
    expect(Math.max(...ranks)).toEqual(MENUS_IN_ORDER.length - 1);
  });

  it("gives the first view the base game's rows alone", () => {
    const table = buildingsTable(LANG);
    const first = tableInGame(table, Game.BASE);
    const ids = built(first).map((r) => r.out[0].item);
    expect(ids).toContain("Kiln");
    expect(ids).toContain("CommandModule");
    expect(ids).not.toContain("UraniumCentrifuge");
    expect(first.recipes).toEqual(inGameOf(table, Game.BASE));
    expect(Object.keys(first.items).length).toBeLessThan(
      Object.keys(table.items).length,
    );
  });
});
