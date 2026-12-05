import "server-only";

import {
  type Book,
  type CardSlice,
  cardSlice,
  stationSlice,
} from "@seed-archive/ui/crafting/book";

import { CONSTRUCTION, Game, RADBOLT, RecipePage } from "@/lib/crafting";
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

// Every game and item a card can be asked for.
export const cardParams = (): { game: Game; id: string }[] =>
  Object.values(Game).flatMap((game) =>
    Object.keys(bookFor(game, "en").items).map((id) => ({ game, id })),
  );
