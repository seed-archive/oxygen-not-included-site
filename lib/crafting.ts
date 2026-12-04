import type {
  Amount,
  Book,
  Ingredient,
  Item,
  Option,
  Recipe,
  Sheet,
} from "@seed-archive/ui/crafting";

import book from "@/lib/oni/crafting.json";
import icons from "@/lib/oni/icons.json";

// The crafting book the Oxygen Not Included generator writes (`crafting.json`:
// the game's own code run outside the game, its docs/crafting.md → The book),
// turned here, in the browser, into the archive's shared recipe shape
// (`@seed-archive/ui/crafting`, the portal's docs/crafting.md). The network
// carries the compact arrays; the book is built from them.

// The format's version the generator writes; this adapter reads this one.
const VERSION = 1;
if (book.version !== VERSION) {
  throw new Error(`crafting.json is version ${book.version}, not ${VERSION}`);
}

type Pair = [string, number];
// `[at, seconds, in, out, tech, dlc, temperature, [consumedHEP, producedHEP]]`.
type RecipeRow = [
  string[],
  number,
  [Pair[], number][],
  Pair[],
  string | null,
  number,
  string,
  [number, number],
];
// `[building, seconds, [[material, kg]], menu, submenu, watts, generates, perk,
// tech, dlc]`.
type BuildingRow = [
  string,
  number,
  Pair[],
  string | null,
  string | null,
  number,
  number,
  string | null,
  string | null,
  number,
];
// `[building, in, out, dlc, minKelvin]`, amounts in kg/s.
type ConverterRow = [string, Pair[], Pair[], number, number[]];

// The rows as the generator's format fixes them; JSON's inferred types are
// wider (a row is an array of every type its fields take).
const RECIPES = book.recipes as RecipeRow[];
export const BUILDINGS = book.construction as BuildingRow[];
// A converter that gives nothing a player holds (a research station turns its
// dirt or water into research points) makes no recipe.
const CONVERTERS = (book.converters as ConverterRow[]).filter(
  (row) => row[2].length > 0,
);
// An item's row is `[kind, raw]`; a name's `[English, key]`.
const ITEMS: Record<string, (string | number)[]> = book.items;
const GROUPS: Record<string, string[]> = book.groups;
const NAMES: Record<string, string[]> = book.names;
const kindOfRow = (id: string) => ITEMS[id]?.[0] as string | undefined;
const DLC = book.dlc as [string[], string[]][];

// The station of every building: a duplicant builds it where it stands (the
// shared schema's "Construction").
export const CONSTRUCTION = "Construction";
// What a particle accelerator's recipes take or give, in radbolts (Spaced Out!).
export const RADBOLT = "Radbolt";

// Spaced Out!'s DLC id. Every content pack counts as owned: the book shows what
// the game holds, and a record's own pack is named on its card (our own
// choice; the base game and Spaced Out! differ in rules, so they are a switch).
const EXPANSION1 = "EXPANSION1_ID";

export enum Game {
  BASE = "BASE",
  SPACED_OUT = "SPACED_OUT",
}

const inGame = (game: Game, dlc: number) => {
  const [required, forbidden] = DLC[dlc];
  const has = (id: string) => id !== EXPANSION1 || game === Game.SPACED_OUT;
  return required.every(has) && !forbidden.some(has);
};

// The kinds of an element in the book: its state.
export const ELEMENT_STATES = new Set(["solid", "liquid", "gas"]);

// Whether an asteroid holds the item (a tree stops there).
export const isRaw = (id: string) => ITEMS[id]?.[1] === 1;

// An amount in the game's own unit: an element in kg, anything else in pieces.
const amountOf = (item: string, n: number): Amount =>
  ELEMENT_STATES.has(kindOfRow(item) ?? "") ? { n, unit: "kg" } : { n };

const option = ([item, n]: Pair): Option => ({ item, ...amountOf(item, n) });
const rate = ([item, n]: Pair): Option => ({ item, n, unit: "kg/s" });

// The game's own name of a thing, in English (its string table's text; a
// translation will look it up by the key beside it), or its id in words.
export function nameOf(id: string): string {
  return (
    NAMES[id]?.[0] ??
    id
      .replace(/^(tech|menu|perk):/, "")
      .split("&")
      .map((part) =>
        part
          .replace(/_/g, " ")
          .replace(/([a-z])([A-Z])/g, "$1 $2")
          .trim(),
      )
      .join(" / ")
  );
}

// What a fabricator's recipe is, in the shared shape.
function recipeOf(row: RecipeRow): Recipe {
  const [at, seconds, ins, outs, tech, , , [hepIn, hepOut]] = row;
  const radbolts = (n: number): Ingredient[] =>
    n ? [{ any: [{ item: RADBOLT, n }] }] : [];
  return {
    out: [
      ...outs.map(option),
      ...(hepOut ? [{ item: RADBOLT, n: hepOut }] : []),
    ],
    in: [
      ...ins.map(([options, kept]) => ({
        any: options.map(option),
        ...(kept ? { kept: true } : {}),
      })),
      ...radbolts(hepIn),
    ],
    at,
    seconds,
    ...(tech ? { unlock: [`tech:${tech}`] } : {}),
  };
}

// A building as a recipe: made at "Construction" of its materials, each one
// of a category whose choice changes the building (`material`).
function buildingOf(row: BuildingRow): Recipe {
  const [id, seconds, materials, , , , , perk, tech] = row;
  const unlock = [
    ...(tech ? [`tech:${tech}`] : []),
    ...(perk ? [`perk:${perk}`] : []),
  ];
  return {
    out: [{ item: id, n: 1 }],
    in: materials.map(([material, kg]) => ({
      any: [{ item: material, n: kg, unit: "kg" }],
      material: true,
    })),
    at: [CONSTRUCTION],
    seconds,
    ...(unlock.length ? { unlock } : {}),
  };
}

// A converter as a recipe whose amounts are rates: never added into a raw
// total, never scaled.
function converterOf(row: ConverterRow): Recipe {
  const [building, ins, outs] = row;
  return {
    out: outs.map(rate),
    in: ins.map((pair) => ({ any: [rate(pair)] })),
    at: [building],
  };
}

// The fabricators' recipes of one game.
export const fabricatorRecipes = (game: Game): Recipe[] =>
  RECIPES.filter((r) => inGame(game, r[5])).map(recipeOf);

// The recipes tool (the portal's docs/crafting.md → The recipe tool): a group
// page over two, crafting and cooking.
export const RECIPES_PATH = "/tools/recipes";

export enum RecipePage {
  CRAFTING = "crafting",
  COOKING = "cooking",
}

// The cooking page holds the stations of the game's Food build menu; every
// other fabricator is crafting.
const COOKING_MENU = "Food";

export const pageOf = (station: string): RecipePage =>
  menuOf(station) === COOKING_MENU ? RecipePage.COOKING : RecipePage.CRAFTING;

// A station in the address: its English name in lower case with dashes.
export const stationSlug = (station: string): string =>
  nameOf(station)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// A page's stations in the build menu's order (its categories in the game's
// order, then by name), the ones outside it last, each with a recipe in the
// game.
export function stationsOf(page: RecipePage, game: Game): string[] {
  const rank = (s: string) => {
    const at = MENUS_IN_ORDER.indexOf(menuOf(s) ?? "");
    return at < 0 ? MENUS_IN_ORDER.length : at;
  };
  return FABRICATORS.filter(
    (s) =>
      pageOf(s) === page &&
      RECIPES.some((r) => r[0].includes(s) && inGame(game, r[5])),
  ).sort((a, b) => rank(a) - rank(b) || nameOf(a).localeCompare(nameOf(b)));
}

// The address of a station's recipes, or of the recipes there that make an
// item: `?station=<slug>&want=<item id>` on the station's page.
export function recipesPath(station: string, want?: string): string {
  const params = new URLSearchParams({ station: stationSlug(station) });
  if (want) {
    params.set("want", want);
  }
  return `${RECIPES_PATH}/${pageOf(station)}?${params}`;
}

// The first fabricator whose recipe makes an item, if any: where the
// Database and an item's card send a reader for its recipes.
export const makerOf = (item: string): string | undefined =>
  RECIPES.find((r) => r[3].some(([out]) => out === item))?.[0][0];

// Where an item's row is on the site: an element's on the elements page, a
// building's on the buildings page; anything else has its card only.
export function homeOf(id: string): string | undefined {
  const kind = kindOfRow(id);
  if (kind && ELEMENT_STATES.has(kind)) {
    return `/database/elements#${id}`;
  }
  if (kind === "building") {
    return `/database/buildings#${id}`;
  }
  return undefined;
}

// The whole book of one game: every recipe, building and converter, so a tree
// and a card cross them. The fabricators' recipes come first: a tree takes the
// first recipe that makes an item as its main product, never a rate. `href` turns a path of this section into the address
// in the page's language; `labels` names what the game's tables do not (the
// station "Construction", the radbolt).
export function bookOf(
  game: Game,
  href: (path: string) => string,
  labels: Record<string, string>,
): Book {
  const items: Record<string, Item> = {};
  for (const [id, [kind, raw]] of Object.entries(ITEMS)) {
    const home = homeOf(id);
    const icon = ICON_TILES[id];
    items[id] = {
      name: nameOf(id),
      ...(icon ? { icon } : {}),
      ...(home ? { href: href(home) } : {}),
      ...(raw ? { raw: true } : {}),
      ...(kind === "group" ? { members: GROUPS[id] } : {}),
    };
  }
  for (const id of Object.keys(NAMES)) {
    items[id] ??= { name: nameOf(id) };
  }
  for (const [id, name] of Object.entries(labels)) {
    items[id] = { ...items[id], name };
  }
  return {
    recipes: [
      ...fabricatorRecipes(game),
      ...BUILDINGS.filter((r) => inGame(game, r[9])).map(buildingOf),
      ...CONVERTERS.filter((r) => inGame(game, r[3])).map(converterOf),
    ],
    items,
  };
}

// The game's own pictures, a sheet a kind (`public/crafting/<sheet>.png`,
// written by the Oxygen Not Included generator from each item's animation),
// and each item's sheet and tile; an item with none keeps an empty slot.
const ICON_TILES: Record<string, { sheet: string; tile: number }> = icons.tiles;
export const SHEETS: Record<string, Sheet> = Object.fromEntries(
  [...new Set(Object.values(ICON_TILES).map((t) => t.sheet))].map((sheet) => [
    sheet,
    { src: `/crafting/${sheet}.png`, columns: icons.columns },
  ]),
);

// The build menu's categories in the game's order (TUNING.BUILDINGS.PLANORDER).
export const MENUS_IN_ORDER = [
  "Base",
  "Oxygen",
  "Power",
  "Food",
  "Farm",
  "Plumbing",
  "HVAC",
  "Refining",
  "Medical",
  "Furniture",
  "Equipment",
  "Utilities",
  "Automation",
  "Conveyance",
  "Rocketry",
  "HEP",
];

export const menuOf = (building: string) =>
  BUILDINGS.find((b) => b[0] === building)?.[3] ?? null;

// The power a building draws, in watts; 0 for one that needs none.
export const wattsOf = (building: string) =>
  BUILDINGS.find((b) => b[0] === building)?.[5] ?? 0;

// The fabricators: every station a recipe names.
export const FABRICATORS: string[] = [...new Set(RECIPES.flatMap((r) => r[0]))];

export const kindOf = kindOfRow;

// Every element the book names, by id, with its state; the elements page lists
// them.
export const ELEMENTS: { id: string; state: string; raw: boolean }[] =
  Object.entries(ITEMS)
    .filter(([, [kind]]) => ELEMENT_STATES.has(kind as string))
    .map(([id, [kind, raw]]) => ({ id, state: kind as string, raw: raw === 1 }))
    .sort((a, b) => nameOf(a.id).localeCompare(nameOf(b.id)));

// The converters of a building, as recipes.
export const convertersOf = (building: string, game: Game): Recipe[] =>
  CONVERTERS.filter((r) => r[0] === building && inGame(game, r[3])).map(
    converterOf,
  );

// The construction recipe of a building.
export const buildingRecipe = (row: BuildingRow): Recipe => buildingOf(row);

export const inGameRow = (game: Game, row: BuildingRow) => inGame(game, row[9]);

// Spaced Out! and the packs in the game's release order: a record needing
// several belongs to the last (the Oxygen Not Included generator's rule for
// the guides).
export const PACK_IDS = [
  EXPANSION1,
  "DLC2_ID",
  "DLC3_ID",
  "DLC4_ID",
  "DLC5_ID",
];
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
    (row) => DLC[row[9]][0].length === 0 && DLC[row[9]][1].includes(EXPANSION1),
  ).map((row) => row[0]);
