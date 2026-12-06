import { describe, expect, it, vi } from "vitest";
import {
  CARD_ROWS,
  type Book,
  type CardSlice,
} from "@seed-archive/ui/crafting/book";

import {
  GET as stationGET,
  generateStaticParams as stationParams,
} from "@/app/api/recipes/[page]/[game]/[station]/[lang]/route";
import {
  GET as cardGET,
  generateStaticParams as cardParams,
} from "@/app/api/recipes/item/[game]/[id]/[lang]/route";
import { Fact, Game, RecipePage } from "@/lib/crafting";
import { PUBLISHED } from "@/lib/i18n/locales";
import { bookFor, stationsFor } from "@/lib/oni/book";
import { CRAFTING } from "@/lib/oni/crafting";
import crafting from "@/lib/oni/crafting.json";

// `server-only` refuses any import outside a server build; the test is one.
vi.mock("server-only", () => ({}));

// The recipe endpoints (the portal's docs/crafting.md → The data): static
// files of one station's recipes and of one item's card, cut from the book on
// the server.

const LANG = "en";
const KILN = "Kiln";
const KILN_SLUG = "kiln";

const stationParamsOf = (page: RecipePage, game: Game, station: string) => ({
  params: Promise.resolve({ page, game, station, lang: LANG }),
});
const cardParamsOf = (game: Game, id: string) => ({
  params: Promise.resolve({ game, id, lang: LANG }),
});

describe("the station endpoint", () => {
  it("answers the Kiln's recipes exactly as the generator's data holds them", async () => {
    // The Kiln's rows in the generator's book: what each makes.
    const rows = crafting.recipes.filter((r) =>
      (r[0] as string[]).includes(KILN),
    );
    const response = await stationGET(
      new Request("http://localhost"),
      stationParamsOf(RecipePage.CRAFTING, Game.BASE, KILN_SLUG),
    );
    const slice: Book = await response.json();
    const made = slice.recipes.map((r) => r.out[0].item);
    expect(response.status).toEqual(200);
    expect(made).toEqual(rows.map((r) => (r[3] as [string, number][])[0][0]));
    expect(slice.recipes.every((r) => r.at.includes(KILN))).toEqual(true);
    expect(slice.items[KILN].facts?.[Fact.SLUG]).toEqual(KILN_SLUG);
    expect(slice.items.Ceramic.name).toEqual("Ceramic");
    expect(Object.keys(slice.items)).not.toContain("MushBar");
  });

  it("answers 404 for a station of the other page", async () => {
    // The Electric Grill is a cooking station: real, but not on crafting.
    const cooking = stationsFor(RecipePage.COOKING, Game.BASE);
    const grill = cooking.find((s) => s.id === "CookingStation")!;
    const wrong = await stationGET(
      new Request("http://localhost"),
      stationParamsOf(RecipePage.CRAFTING, Game.BASE, grill.slug),
    );
    const right = await stationGET(
      new Request("http://localhost"),
      stationParamsOf(RecipePage.COOKING, Game.BASE, grill.slug),
    );
    expect(wrong.status).toEqual(404);
    expect(right.status).toEqual(200);
  });

  // With `dynamicParams` on, any address reaches the handler: a game or a
  // language it does not publish is a 404, though the station is real.
  it.each([
    ["an unknown game", RecipePage.CRAFTING, "NOPE", "en"],
    ["an unpublished language", RecipePage.CRAFTING, Game.BASE, "ru"],
    ["an unknown page", "nope", Game.BASE, "en"],
  ])("answers 404 for %s", async (_, page, game, lang) => {
    const response = await stationGET(new Request("http://localhost"), {
      params: Promise.resolve({ page, game, station: KILN_SLUG, lang }),
    });
    expect(response.status).toEqual(404);
  });

  it("builds a file for every page, game, station and language", () => {
    const params = stationParams();
    const expected = Object.values(RecipePage).flatMap((page) =>
      Object.values(Game).flatMap(
        (game) => stationsFor(page, game).length * PUBLISHED.length,
      ),
    );
    const stations = new Set(params.map((p) => p.station));
    expect(params).toHaveLength(expected.reduce((a, b) => a + b, 0));
    for (const fabricator of CRAFTING.FABRICATORS) {
      expect(stations).toContain(CRAFTING.stationSlug(fabricator));
    }
  });
});

describe("the card endpoint", () => {
  it("answers an item's tree, its first makers and users, and the counts left", async () => {
    // Steel: made at the Metal Refinery, its tree down to raw ore.
    const response = await cardGET(
      new Request("http://localhost"),
      cardParamsOf(Game.BASE, "Steel"),
    );
    const card: CardSlice = await response.json();
    const book = bookFor(Game.BASE, LANG);
    // Steel goes into every building of Metal too: far more than a card shows.
    const metalUsers = book.recipes.filter((r) =>
      r.in.some((i) => i.any.some((o) => o.item === "Metal")),
    );
    expect(response.status).toEqual(200);
    expect(card.items.Steel.name).toEqual("Steel");
    expect(card.recipes.some((r) => r.out[0].item === "Steel")).toEqual(true);
    expect(card.recipes.length).toBeLessThan(book.recipes.length);
    expect(metalUsers.length).toBeGreaterThan(CARD_ROWS);
    expect(card.more.users).toBeGreaterThanOrEqual(
      metalUsers.length - CARD_ROWS,
    );
  });

  it.each([
    ["an unknown game", "NOPE", "en"],
    ["an unpublished language", Game.BASE, "ru"],
  ])("answers 404 for %s, though the item is real", async (_, game, lang) => {
    const response = await cardGET(new Request("http://localhost"), {
      params: Promise.resolve({ game, id: "Steel", lang }),
    });
    expect(response.status).toEqual(404);
  });

  it("builds a file for every item of each game's book and language", () => {
    const params = cardParams();
    const expected = Object.values(Game).reduce(
      (n, game) => n + Object.keys(bookFor(game, LANG).items).length,
      0,
    );
    expect(params).toHaveLength(expected * PUBLISHED.length);
  });
});
