import "server-only";

import {
  type Book,
  type CardSlice,
  cardSlice,
  type Recipe,
  sliceOf,
  stationSlice,
} from "@seed-archive/ui/crafting/book";

import {
  CONSTRUCTION,
  Fact,
  Game,
  inGameOf,
  RADBOLT,
  RecipePage,
} from "@/lib/crafting";
import { serverFormat } from "@/lib/i18n/server";
import { CRAFTING } from "@/lib/oni/crafting";
import { sitePath } from "@/lib/site";

// The crafting book on the server (the portal's docs/crafting.md → The data):
// one whole `Book` a game and language, built once, and the slices the recipe
// endpoints and the pages' first views send. No client module imports it.

// A station of a recipe page, as the station picker lists it.
export type Station = { id: string; slug: string; name: string };

// The books built so far, by game and language: a named cache, filled on the
// first ask.
const BOOKS = new Map<string, Book>();

// The whole book of a game in a language: every item linked to its row on the
// Database's pages, the names the game's tables do not give from the site's
// messages.
export function bookFor(game: Game, lang: string): Book {
  const key = `${game}/${lang}`;
  const cached = BOOKS.get(key);
  if (cached) {
    return cached;
  }
  const book = CRAFTING.bookOf(game, (path) => sitePath(lang, path), {
    [CONSTRUCTION]: serverFormat(lang, "pages.database.crafting.construction"),
    [RADBOLT]: serverFormat(lang, "pages.database.crafting.radbolt"),
  });
  BOOKS.set(key, book);
  return book;
}

// A recipe page's stations in a game, in the build menu's order.
export const stationsFor = (page: RecipePage, game: Game): Station[] =>
  CRAFTING.stationsOf(page, game).map((id) => ({
    id,
    slug: CRAFTING.stationSlug(id),
    name: CRAFTING.nameOf(id),
  }));

// One station's recipes, by the station's slug, or null for a slug the page
// does not list in that game.
export function stationSliceFor(
  page: RecipePage,
  game: Game,
  slug: string,
  lang: string,
): Book | null {
  const station = stationsFor(page, game).find((s) => s.slug === slug);
  return station ? stationSlice(bookFor(game, lang), station.id) : null;
}

// What an item's card shows, or null for an id the book does not hold.
export function cardSliceFor(
  game: Game,
  id: string,
  lang: string,
): CardSlice | null {
  const book = bookFor(game, lang);
  return book.items[id] ? cardSlice(book, id) : null;
}

// A Database table's book (the portal's docs/crafting.md → Other heavy
// tables): the recipes `pick` keeps of both games, each once, with the games
// that hold it as its `games` fact, in `order`, and only the items and sheets
// they and `ids` name. The browser filters it by the game switch.
function tableOf(
  lang: string,
  pick: (recipe: Recipe) => boolean,
  order: (a: Recipe, b: Recipe) => number,
  ids: string[] = [],
): Book {
  const books = Object.values(Game).map((game) => ({
    game,
    book: bookFor(game, lang),
  }));
  const merged = new Map<string, { recipe: Recipe; games: Game[] }>();
  for (const { game, book } of books) {
    for (const recipe of book.recipes.filter(pick)) {
      const key = JSON.stringify(recipe);
      const known = merged.get(key);
      merged.set(key, { recipe, games: [...(known?.games ?? []), game] });
    }
  }
  const recipes = [...merged.values()]
    .map(({ recipe, games }) => ({
      ...recipe,
      facts: { ...recipe.facts, [Fact.GAMES]: games },
    }))
    .sort(order);
  const all: Book = {
    recipes,
    items: Object.assign({}, ...books.map(({ book }) => book.items)),
    sheets: books[0].book.sheets,
  };
  return sliceOf(all, recipes, ids);
}

// A recipe whose amounts are rates: a converter's.
const isRate = (recipe: Recipe) =>
  recipe.out.some((option) => option.unit === "kg/s");

// The tables built so far, by table and language: a named cache.
const TABLES = new Map<string, Book>();

// The buildings table: every building's construction, in the build menu's
// order and by name within a menu (a building outside the menu first), then
// every converter.
export function buildingsTable(lang: string): Book {
  const key = `buildings/${lang}`;
  const cached = TABLES.get(key);
  if (cached) {
    return cached;
  }
  const book = bookFor(Game.BASE, lang);
  const built = (recipe: Recipe) => recipe.at[0] === CONSTRUCTION;
  const rank = (recipe: Recipe) => {
    if (!built(recipe)) {
      return Number.MAX_SAFE_INTEGER;
    }
    const value = book.items[recipe.out[0].item]?.facts?.[Fact.RANK];
    return typeof value === "number" ? value : -1;
  };
  const name = (recipe: Recipe) => book.items[recipe.out[0].item]?.name ?? "";
  const table = tableOf(
    lang,
    (recipe) => built(recipe) || isRate(recipe),
    (a, b) => rank(a) - rank(b) || name(a).localeCompare(name(b), lang),
  );
  TABLES.set(key, table);
  return table;
}

// The elements table: every element of the book, and every converter, each
// with the games that hold it, so a row lists the buildings that make it.
export function elementsTable(lang: string): Book {
  const key = `elements/${lang}`;
  const cached = TABLES.get(key);
  if (cached) {
    return cached;
  }
  const table = tableOf(lang, isRate, () => 0, elementIds(lang));
  TABLES.set(key, table);
  return table;
}

// Every element the book names: the items with a state.
export const elementIds = (lang: string): string[] =>
  Object.entries(bookFor(Game.BASE, lang).items)
    .filter(([, item]) => item.facts?.[Fact.STATE])
    .map(([id]) => id);

// A table's book in one game: its recipes that game holds, and only the items
// and sheets they and `ids` name; the first view of a table's page.
export const tableInGame = (table: Book, game: Game, ids: string[] = []) =>
  sliceOf(table, inGameOf(table, game), ids);

// Every game and item a card can be asked for.
export const cardParams = (): { game: Game; id: string }[] =>
  Object.values(Game).flatMap((game) =>
    Object.keys(bookFor(game, "en").items).map((id) => ({ game, id })),
  );
