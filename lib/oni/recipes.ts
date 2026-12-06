import { queryOptions } from "@tanstack/react-query";
import type { Book, CardSlice } from "@seed-archive/ui/crafting/book";

import type { Game, RecipePage } from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

// What the recipe pages and the item card ask the recipe endpoints for (the
// portal's docs/crafting.md → The data), as TanStack Query reads it: each
// static file keyed by every segment of its address; the data changes only
// with a deploy, so an answer never goes stale.

// A static file of the section's own data, as JSON; a failed answer fails the
// query.
async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${BASE_PATH}${path}`);
  if (!response.ok) {
    throw new Error(`${path}: ${response.status}`);
  }
  return response.json();
}

// One station's recipes.
export const stationQuery = (
  page: RecipePage,
  game: Game,
  station: string,
  lang: string,
) =>
  queryOptions({
    queryKey: ["recipes", page, game, station, lang],
    queryFn: () =>
      getJson<Book>(`/api/recipes/${page}/${game}/${station}/${lang}`),
    staleTime: Infinity,
  });

// The Database tables served by an endpoint, by its address's segment.
export enum Table {
  BUILDINGS = "buildings",
  ELEMENTS = "elements",
}

// A Database table's book, both games: asked for on the first game switch.
export const tableQuery = (table: Table, lang: string) =>
  queryOptions({
    queryKey: [table, lang],
    queryFn: () => getJson<Book>(`/api/${table}/${lang}`),
    staleTime: Infinity,
  });

// What an item's card shows: its tree, its first makers and users, and the
// counts left.
export const cardQuery = (game: Game, id: string, lang: string) =>
  queryOptions({
    queryKey: ["recipes", "item", game, id, lang],
    queryFn: () =>
      getJson<CardSlice>(
        `/api/recipes/item/${game}/${encodeURIComponent(id)}/${lang}`,
      ),
    staleTime: Infinity,
  });
