import {
  type BuildingRow,
  type ConverterRow,
  type CraftingData,
  craftingOf,
  PACK_IDS,
  type RecipeRow,
} from "@/lib/crafting";
import book from "@/lib/oni/crafting.json";
import icons from "@/lib/oni/icons.json";

// The crafting book the Oxygen Not Included generator writes, read on the
// server alone: `lib/oni/book.ts` builds the shared `Book` and its slices from
// it; no client component imports it.

// The format's version the generator writes; this reader reads this one.
const VERSION = 1;
if (book.version !== VERSION) {
  throw new Error(`crafting.json is version ${book.version}, not ${VERSION}`);
}

// The rows as the generator's format fixes them; JSON's inferred types are
// wider (a row is an array of every type its fields take).
const RECIPES = book.recipes as RecipeRow[];
const BUILDINGS = book.construction as BuildingRow[];
const DLC = book.dlc as [string[], string[]][];

// The book as `craftingOf` reads it: the generator's rows, each name in
// English alone (the game's string keys stay in the file, for a translation).
export const CRAFTING_DATA: CraftingData = {
  recipes: RECIPES,
  construction: BUILDINGS,
  converters: book.converters as ConverterRow[],
  items: Object.fromEntries(
    Object.entries(book.items).map(([id, [kind, raw]]) => [
      id,
      [String(kind), Number(raw)],
    ]),
  ),
  groups: book.groups,
  names: Object.fromEntries(
    Object.entries(book.names).map(([id, [english]]) => [id, english]),
  ),
  dlc: DLC,
  icons,
};

export const CRAFTING = craftingOf(CRAFTING_DATA);

const packOf = (dlc: number) =>
  PACK_IDS.findLast((id) => DLC[dlc][0].includes(id));

// What a pack adds: the buildings it brings, and the recipes, each by the
// first thing it makes and where.
export const buildingsOfPack = (pack: string): string[] =>
  BUILDINGS.filter((row) => packOf(row[9]) === pack).map((row) => row[0]);
export const recipesOfPack = (pack: string): { item: string; at: string }[] =>
  RECIPES.filter((row) => packOf(row[5]) === pack).map((row) => ({
    item: row[3][0][0],
    at: row[0][0],
  }));
// The base game's buildings Spaced Out! takes away (they forbid it).
export const buildingsWithoutSpacedOut = (): string[] =>
  BUILDINGS.filter(
    (row) =>
      DLC[row[9]][0].length === 0 && DLC[row[9]][1].includes(PACK_IDS[0]),
  ).map((row) => row[0]);
