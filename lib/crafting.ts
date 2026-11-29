import type {
  Amount,
  Book,
  Choose,
  Ingredient,
  Item,
  Option,
  Recipe,
  Sheet,
} from "@seed-archive/ui/crafting";

import book from "@/lib/oni/crafting.json";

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

const ELEMENT_KINDS = new Set(["solid", "liquid", "gas"]);

// An amount in the game's own unit: an element in kg, anything else in pieces.
const amountOf = (item: string, n: number): Amount =>
  ELEMENT_KINDS.has(kindOfRow(item) ?? "") ? { n, unit: "kg" } : { n };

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

// What a fabricator's recipe is, in the shared shape: the result's temperature
// as the game sets it is its own cell.
function recipeOf(row: RecipeRow): Recipe {
  const [at, seconds, ins, outs, tech, , temperature, [hepIn, hepOut]] = row;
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
    cells: { temperature },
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

// Where an item's row is on the site: an element's on the elements page, a
// building's on the buildings page; anything else has its card only.
export function homeOf(id: string): string | undefined {
  const kind = kindOfRow(id);
  if (kind && ELEMENT_KINDS.has(kind)) {
    return `/database/elements#${id}`;
  }
  if (kind === "building") {
    return `/database/buildings#${id}`;
  }
  return undefined;
}

// The whole book of one game: every recipe, building and converter, so a tree
// and a card cross them. `href` turns a path of this section into the address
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
    items[id] = {
      name: nameOf(id),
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

// How a tree makes an item: by a fabricator's recipe, the first that gives it
// as its product; a building by its construction. A converter is a rate, so a
// tree never takes it; an item no recipe gives stops the tree.
export const choose: Choose = (item, recipes) =>
  recipes.find((r) => r.out[0]?.item === item && r.out[0]?.unit !== "kg/s");

// How deep a full tree goes: our own choice, deeper than the game's longest
// chain to what an asteroid holds.
export const FULL_DEPTH = 6;

// A fabricator takes up to this many ingredients in one recipe (the game's
// longest; our own reading of the book).
export const SLOTS = Math.max(...RECIPES.map((r) => r[2].length));

// No picture sheet yet: an item keeps its name and an empty slot.
export const SHEETS: Record<string, Sheet> = {};

// The build menu's categories in the game's order (TUNING.BUILDINGS.PLANORDER).
export const MENUS_IN_ORDER = [
  "Base",
  "Oxygen",
  "Power",
  "Food",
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

// The fabricators: every station a recipe names.
export const FABRICATORS: string[] = [...new Set(RECIPES.flatMap((r) => r[0]))];

// The menu of a fabricator the build menu does not list (our own name).
export const OTHER_MENU = "Other";

export const fabricatorMenu = (fabricator: string) =>
  menuOf(fabricator) ?? OTHER_MENU;

// The build menu's categories that hold a fabricator, in the game's order,
// then the fabricators outside the build menu.
export const MENUS: string[] = [
  ...MENUS_IN_ORDER.filter((m) => FABRICATORS.some((f) => menuOf(f) === m)),
  ...(FABRICATORS.some((f) => !menuOf(f)) ? [OTHER_MENU] : []),
];

export const kindOf = kindOfRow;

// Every element the book names, by id, with its state; the elements page lists
// them.
export const ELEMENTS: { id: string; state: string; raw: boolean }[] =
  Object.entries(ITEMS)
    .filter(([, [kind]]) => ELEMENT_KINDS.has(kind as string))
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
