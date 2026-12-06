import type {
  Amount,
  Book,
  Facts,
  Ingredient,
  Item,
  Option,
  Recipe,
  Sheet,
} from "@seed-archive/ui/crafting/book";

// The crafting book the Oxygen Not Included generator writes (`crafting.json`:
// the game's own code run outside the game), turned into the archive's shared
// recipe shape (`@seed-archive/ui/crafting`, the portal's docs/crafting.md).
// This module holds no data: the server reads the book (`lib/oni/crafting.ts`)
// and hands it to `craftingOf`, on the server or, as a page's prop, in the
// browser, which builds the book from the compact arrays.

type Pair = [string, number];
// `[at, seconds, in, out, tech, dlc, temperature, [consumedHEP, producedHEP]]`.
export type RecipeRow = [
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
export type BuildingRow = [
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
export type ConverterRow = [string, Pair[], Pair[], number, number[]];

// The book as the browser reads it: the generator's rows, an item's
// `[kind, raw]`, each name in English alone (the game's string keys beside
// them are the server's, for a translation), and the pictures' tiles.
export interface CraftingData {
  recipes: RecipeRow[];
  construction: BuildingRow[];
  converters: ConverterRow[];
  items: Record<string, [string, number]>;
  groups: Record<string, string[]>;
  names: Record<string, string>;
  dlc: [string[], string[]][];
  icons: {
    columns: number;
    tiles: Record<string, { sheet: string; tile: number }>;
  };
}

// The station of every building: a duplicant builds it where it stands (the
// shared schema's "Construction").
export const CONSTRUCTION = "Construction";
// What a particle accelerator's recipes take or give, in radbolts (Spaced Out!).
export const RADBOLT = "Radbolt";

// Spaced Out! and the packs in the game's release order: a record needing
// several belongs to the last (the Oxygen Not Included generator's rule for
// the guides). Every content pack counts as owned: the book shows what the
// game holds, and a record's own pack is named on its card (our own choice;
// the base game and Spaced Out! differ in rules, so they are a switch).
export const PACK_IDS = [
  "EXPANSION1_ID",
  "DLC2_ID",
  "DLC3_ID",
  "DLC4_ID",
  "DLC5_ID",
];
const [EXPANSION1] = PACK_IDS;

export enum Game {
  BASE = "BASE",
  SPACED_OUT = "SPACED_OUT",
}

// The kinds of an element in the book: its state.
export const ELEMENT_STATES = new Set(["solid", "liquid", "gas"]);

// The recipe tool (the portal's docs/crafting.md → The recipe tool): two pages
// of Tools, crafting and cooking.
export enum RecipePage {
  CRAFTING = "crafting",
  COOKING = "cooking",
}

export const recipePagePath = (page: RecipePage) => `/tools/${page}`;

// An address's segment read as a game or a recipe page.
export const isGame = (value: string): value is Game =>
  Object.values(Game).some((game) => game === value);
export const isRecipePage = (value: string): value is RecipePage =>
  Object.values(RecipePage).some((page) => page === value);

// The address of a station's recipes, or of the recipes there that make an
// item: `?station=<slug>&want=<item id>` on the station's page.
export function recipeAddress(
  page: RecipePage,
  slug: string,
  want?: string,
): string {
  const params = new URLSearchParams({ station: slug });
  if (want) {
    params.set("want", want);
  }
  return `${recipePagePath(page)}?${params}`;
}

// The keys of what a book's items show beyond the shared shape (`Item.facts`).
export enum Fact {
  // An element's state.
  STATE = "state",
  // The address of the recipes that make an element, on the recipe tool.
  MAKER = "maker",
  // A building's build menu, by name, and that menu's place in the game's
  // order (`MENUS_IN_ORDER`).
  MENU = "menu",
  RANK = "rank",
  // The power a building draws and the power it gives, in watts.
  WATTS = "watts",
  GENERATES = "generates",
  // A fabricator's recipe page and its address there.
  PAGE = "page",
  SLUG = "slug",
  // On a table's recipe: the games that hold it.
  GAMES = "games",
}

// A table's recipes in one game: those whose `games` fact names it.
export const inGameOf = (book: Book, game: Game): Recipe[] =>
  book.recipes.filter((recipe) => {
    const games = recipe.facts?.[Fact.GAMES];
    return Array.isArray(games) && games.includes(game);
  });

// The cooking page holds the stations of the game's Food build menu; every
// other fabricator is crafting.
const COOKING_MENU = "Food";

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

const rate = ([item, n]: Pair): Option => ({ item, n, unit: "kg/s" });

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

// A building as a recipe: made at "Construction" of its materials, each one
// of a category whose choice changes the building (`material`).
export function buildingRecipe(row: BuildingRow): Recipe {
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

// Everything the site reads of one book.
export function craftingOf(data: CraftingData) {
  const {
    recipes: RECIPES,
    construction: BUILDINGS,
    items: ITEMS,
    groups: GROUPS,
    names: NAMES,
    dlc: DLC,
    icons,
  } = data;
  // A converter that gives nothing a player holds (a research station turns
  // its dirt or water into research points) makes no recipe.
  const CONVERTERS = data.converters.filter((row) => row[2].length > 0);
  const kindOf = (id: string): string | undefined => ITEMS[id]?.[0];

  const inGame = (game: Game, dlc: number) => {
    const [required, forbidden] = DLC[dlc];
    const has = (id: string) => id !== EXPANSION1 || game === Game.SPACED_OUT;
    return required.every(has) && !forbidden.some(has);
  };

  // Whether an asteroid holds the item (a tree stops there).
  const isRaw = (id: string) => ITEMS[id]?.[1] === 1;

  // An amount in the game's own unit: an element in kg, anything else in
  // pieces.
  const amountOf = (item: string, n: number): Amount =>
    ELEMENT_STATES.has(kindOf(item) ?? "") ? { n, unit: "kg" } : { n };
  const option = ([item, n]: Pair): Option => ({ item, ...amountOf(item, n) });

  // The game's own name of a thing, in English (its string table's text), or
  // its id in words.
  const nameOf = (id: string): string =>
    NAMES[id] ??
    id
      .replace(/^(tech|menu|perk):/, "")
      .split("&")
      .map((part) =>
        part
          .replace(/_/g, " ")
          .replace(/([a-z])([A-Z])/g, "$1 $2")
          .trim(),
      )
      .join(" / ");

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

  const menuOf = (building: string) =>
    BUILDINGS.find((b) => b[0] === building)?.[3] ?? null;

  // The power a building draws, in watts; 0 for one that needs none.
  const wattsOf = (building: string) =>
    BUILDINGS.find((b) => b[0] === building)?.[5] ?? 0;

  // The fabricators: every station a recipe names.
  const FABRICATORS: string[] = [...new Set(RECIPES.flatMap((r) => r[0]))];

  const pageOf = (station: string): RecipePage =>
    menuOf(station) === COOKING_MENU ? RecipePage.COOKING : RecipePage.CRAFTING;

  // A station in the address: its English name in lower case with dashes.
  const stationSlug = (station: string): string =>
    nameOf(station)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  // A page's stations in the build menu's order (its categories in the game's
  // order, then by name), the ones outside it last, each with a recipe in the
  // game.
  function stationsOf(page: RecipePage, game: Game): string[] {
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
  // item.
  const recipesPath = (station: string, want?: string): string =>
    recipeAddress(pageOf(station), stationSlug(station), want);

  // The first fabricator whose recipe makes an item, if any: where the
  // Database and an item's card send a reader for its recipes.
  const makerOf = (item: string): string | undefined =>
    RECIPES.find((r) => r[3].some(([out]) => out === item))?.[0][0];

  // Where an item's row is on the site: an element's on the elements page, a
  // building's on the buildings page; anything else has its card only.
  function homeOf(id: string): string | undefined {
    const kind = kindOf(id);
    if (kind && ELEMENT_STATES.has(kind)) {
      return `/database/elements#${id}`;
    }
    if (kind === "building") {
      return `/database/buildings#${id}`;
    }
    return undefined;
  }

  // The game's own pictures, a sheet a kind (`public/crafting/<sheet>.png`,
  // written by the Oxygen Not Included generator from each item's animation),
  // and each item's sheet and tile; an item with none keeps an empty slot.
  const ICON_TILES = icons.tiles;
  const SHEETS: Record<string, Sheet> = Object.fromEntries(
    [...new Set(Object.values(ICON_TILES).map((t) => t.sheet))].map((sheet) => [
      sheet,
      { src: `/crafting/${sheet}.png`, columns: icons.columns },
    ]),
  );

  // What an item shows that no shared component computes with (the portal's
  // docs/crafting.md → The data): an element's state; a building's power; a
  // fabricator's recipe page and its address on it.
  const factsOf = (id: string): Facts | undefined => {
    const kind = kindOf(id);
    if (kind && ELEMENT_STATES.has(kind)) {
      const maker = makerOf(id);
      return {
        [Fact.STATE]: kind,
        ...(maker ? { [Fact.MAKER]: recipesPath(maker, id) } : {}),
      };
    }
    const row = BUILDINGS.find((b) => b[0] === id);
    const fabricator = FABRICATORS.includes(id);
    if (!row && !fabricator) {
      return undefined;
    }
    const [, , , menu, , watts, generates] = row ?? [];
    return {
      ...(menu
        ? {
            [Fact.MENU]: nameOf(`menu:${menu}`),
            [Fact.RANK]: MENUS_IN_ORDER.indexOf(menu),
          }
        : {}),
      ...(watts ? { [Fact.WATTS]: watts } : {}),
      ...(generates ? { [Fact.GENERATES]: generates } : {}),
      ...(fabricator
        ? { [Fact.PAGE]: pageOf(id), [Fact.SLUG]: stationSlug(id) }
        : {}),
    };
  };

  // The whole book of one game: every recipe, building and converter, so a
  // tree and a card cross them, every item they name (the research and
  // perks that open them too) and the pictures' sheets. The fabricators'
  // recipes come first: a tree takes the first recipe that makes an item as
  // its main product, never a rate. `href` turns a path of this section into
  // the address in the page's language; `labels` names what the game's
  // tables do not (the station "Construction", the radbolt).
  function bookOf(
    game: Game,
    href: (path: string) => string,
    labels: Record<string, string>,
  ): Book {
    const items: Record<string, Item> = {};
    for (const [id, [kind, raw]] of Object.entries(ITEMS)) {
      const home = homeOf(id);
      const icon = ICON_TILES[id];
      const facts = factsOf(id);
      items[id] = {
        name: nameOf(id),
        ...(icon ? { icon } : {}),
        ...(home ? { href: href(home) } : {}),
        ...(raw ? { raw: true } : {}),
        ...(kind === "group" ? { members: GROUPS[id] } : {}),
        ...(facts ? { facts } : {}),
      };
    }
    for (const id of Object.keys(NAMES)) {
      items[id] ??= { name: nameOf(id) };
    }
    for (const [id, name] of Object.entries(labels)) {
      items[id] = { ...items[id], name };
    }
    const recipes = [
      ...RECIPES.filter((r) => inGame(game, r[5])).map(recipeOf),
      ...BUILDINGS.filter((r) => inGame(game, r[9])).map(buildingRecipe),
      ...CONVERTERS.filter((r) => inGame(game, r[3])).map(converterOf),
    ];
    for (const id of recipes.flatMap((r) => r.unlock ?? [])) {
      items[id] ??= { name: nameOf(id) };
    }
    return { recipes, items, sheets: SHEETS };
  }

  // Every element the book names, by id, with its state; the elements page
  // lists them.
  const ELEMENTS: { id: string; state: string; raw: boolean }[] =
    Object.entries(ITEMS)
      .filter(([, [kind]]) => ELEMENT_STATES.has(kind))
      .map(([id, [kind, raw]]) => ({ id, state: kind, raw: raw === 1 }))
      .sort((a, b) => nameOf(a.id).localeCompare(nameOf(b.id)));

  // The converters of a building, as recipes.
  const convertersOf = (building: string, game: Game): Recipe[] =>
    CONVERTERS.filter((r) => r[0] === building && inGame(game, r[3])).map(
      converterOf,
    );

  const inGameRow = (game: Game, row: BuildingRow) => inGame(game, row[9]);

  return {
    BUILDINGS,
    ELEMENTS,
    FABRICATORS,
    SHEETS,
    bookOf,
    convertersOf,
    inGameRow,
    isRaw,
    kindOf,
    makerOf,
    nameOf,
    recipesPath,
    stationSlug,
    stationsOf,
    wattsOf,
  };
}

export type Crafting = ReturnType<typeof craftingOf>;
