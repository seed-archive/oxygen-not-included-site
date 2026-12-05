# Crafting: the Database's recipes, buildings and elements

The recipe tool and two pages of the Database show how Oxygen Not Included makes things. The site draws its own
items, recipe tables, pickers and item card (`components/oni/crafting`); of the archive's shared crafting components
(`@seed-archive/ui/crafting`) it uses only the `Book` shape, `madeBy`, `CraftingProvider` (which gives the shared
`RecipeTree` the book, the sheets and the site's `onOpen`) and `RecipeTree` inside the card.

## The data

- `lib/oni/crafting.json` is the crafting book the Oxygen Not Included generator writes; it is never edited here. It
  holds compact arrays: `recipes` (a fabricator's recipe), `construction` (a building's materials, power, research,
  skill), `converters` (what a building turns into what, in kg/s), `items` (kind and whether an asteroid holds it),
  `groups` (the members of a material category), `names` (English and the key of the game's string table) and `dlc`
  (each record's DLC terms). Its `version` must equal `VERSION` in `lib/oni/crafting.ts`, or the module throws.
- **Read on the server alone.** `lib/oni/crafting.ts` is the book's one reader, with `lib/oni/icons.json`: it
  builds `CRAFTING_DATA` (type `CraftingData`: the same rows, each name in English alone, the pictures' tiles),
  `CRAFTING` for server code (`PackContents`), and the packs' lists. A page passes `CRAFTING_DATA` to its client
  table as the prop `data`; the browser computes with all of it, since an item's card trees every recipe of the game
  and the game switch changes the book in place. No client component imports the reader or the JSON files
  (`test/client-boundary.test.ts`).
- `lib/crafting.ts` holds no data: its `craftingOf(data)` gives every reading of a book (`nameOf`, `stationsOf`,
  `recipesPath`, `bookOf`, `SHEETS`…), on the server from `CRAFTING_DATA` and in the browser from the prop; a
  client component reads it from the context (`useOniCrafting().crafting`). `bookOf` turns it into the shared `Book`:
  - a fabricator's recipe at its fabricator; radbolts as the item `Radbolt`;
  - a building as a recipe at the station `Construction`, each material a category ingredient (`material: true`);
  - a converter as a recipe whose amounts are rates (`kg/s`), never added into a raw total or a tree;
  - a converter that gives nothing a player holds (a research station) makes no recipe;
  - an element in kg, anything else in pieces;
  - an element's or a building's `href` is its row's anchor on the elements or buildings page.
- The base game and Spaced Out! (`Game`) are a switch on every page: a record shows when its DLC terms allow it;
  every content pack counts as owned.
- Names are the game's English (`nameOf`); an id without a name is written in words. Translations will look names up
  by the key the book carries, on the server: the browser's data has no keys.

## The pages

| Page | What it shows |
|---|---|
| `/tools/recipes` | the recipe tool's group page: its lead links the two pages below. The old `/database/recipes` answers a permanent redirect here (`next.config.ts`) |
| `/tools/recipes/crafting`, `/tools/recipes/cooking` | the recipe tool, the archive's standard (the portal's docs/crafting.md → The recipe tool): the game switch, "Station", "What you want to make", Clear, and the station's recipes as the site's table (`RecipeBook`, one route `[kind]` for both) |
| `/database/buildings` | every building of the build menu, by menu: its materials at Construction, its converters, its power; a fabricator links to its recipes on the tool |
| `/database/elements` | every element the book names: its state, whether an asteroid holds it, a link to the recipes of the first fabricator that makes it on the tool, and each building that converts something into it |

Each page is a server component that hands its client table (`RecipeBook`, `BuildingTable`, `ElementTable`) the
book's data; the table builds `craftingOf(data)` once. Its form (React Hook Form) holds the game, and on the recipe
tool the station and the wanted item. Under it `CraftingSection` holds the book of the chosen game in the site's own
context (`components/oni/crafting/context.ts`, `useOniCrafting`: the readings, the book and the opened item) and
inside the shared `CraftingProvider` for the tree.

## The recipe tool

- **Crafting and cooking.** A fabricator of the game's Food build menu is a cooking station, every other one a
  crafting station (`pageOf`). Converters (kg/s, no orders) are not stations; they stay on the buildings page. There
  is no "By hand": every recipe needs a building.
- **Station** lists the page's stations with a recipe in the chosen game (`stationsOf`): the build menu's categories
  in the game's order (`MENUS_IN_ORDER`), by name within one, any outside the menu last. The first is chosen by
  default; a game switch to a game without the chosen station picks the first again.
- **What you want to make** lists every item the station's recipes give, by-products included, each with its
  picture (`RecipeBook/want.tsx`); a pick filters the table to the recipes that give it. A station that does not
  make the picked item clears it. **Clear** empties it and keeps the station; it is disabled while nothing is picked.
- **The address** is `?station=<slug>&want=<item id>` (`recipesPath`, `stationSlug`: the English name in lower case
  with dashes) and is rewritten on every change; an unknown station opens the first, an unknown item is ignored.
  The Database and the card link to `recipesPath(station, item)` of the first fabricator that makes it (`makerOf`).

- **An item** (`ItemPart`) is its picture and its name. Its amount stands on the picture's badge (`SlotTile`'s
  `amount`, the same badge as the tree's), never after the name: an element's mass (kg, kg/s) always, a piece's
  count as the bare number (`6`) only above one, nutrition as such. A click opens its card.
- **A recipe table** (`RecipeRows`) has two columns, Item and Ingredients, every cell aligned to the top: the item
  first, each by-product on a line of its own under it after a "+" (the item's line keeps the "+"'s place empty, so
  every picture of the cell stands in one column), then small notes: the station, the recipe's seconds and the
  station's power (`wattsOf`, left out at 0 W, `archive.crafting.notes`), and the research that opens it. Each
  ingredient stands on a line of its own; an ingredient any of several items may fill lists them under "one of"; one
  the craft does not use up says so. No arrow is drawn. Every list of recipes on the site draws it: the tool, the
  card, a building's converters, an element's makers. A building's own materials on the buildings page are its
  ingredients alone (`IngredientPart`).
- **The card** (`ItemCard`, a dialog) shows the item, the site's facts (an element's state and whether an asteroid
  holds it), a group's members, the shared `RecipeTree` in whole crafts down to what an asteroid holds (its own
Short / Full button, named for what a click does: the last step alone, or down to what you gather; it opens Full,
and stays disabled when the full tree is no longer than its last step), then "Made by"
  and "Goes into" as recipe tables of at most `CARD_ROWS` rows each, a link to the item's recipes on the tool when a
  fabricator makes it, and a link to the item's row when it has one.

## Pictures

Every slot (the finder, a card, a tree, a row of Buildings and Elements) shows the game's own picture of its item:
three sheets, `public/crafting/{buildings,items,elements}.png`, and each id's sheet and tile in `lib/oni/icons.json`,
all written by the Oxygen Not Included generator from the game's animations. `craftingOf` gives each item its
`icon` and `SHEETS` the three sheets, so a page loads only the sheets its slots show. An item with no picture
(a tag such as Compostable, a worn suit) keeps an empty slot.

## Limits

- Raw is what the worldgen bands of a biome place or a geyser emits; what other sources bring is not counted.
- A tree takes the first recipe that makes an item as its main product; the book lists the fabricators' recipes first.

## Tests

`test/crafting.test.ts` checks the adapter on the real book: the browser's names in English without keys, names, units, the Kiln's ceramic and its fuels, a
building at Construction, a converter's rates, steel's tree in one whole craft down to raw, and that a tree takes no
rate; and the recipe tool: each station's address on its page, crafting and cooking split by the Food menu, the build
menu's order, a Spaced Out! station only in Spaced Out!, the pages under Tools, and an element sent to the
fabricator that makes it. `test/recipe-rows.test.tsx` draws the recipe table on the server: its two column heads and
no arrow, the Metal Refinery's Sulfur under Lead after a "+" with its notes, a count only above one, and the Mush
Bar's ingredients one a line with Water and Mucin under one "one of". `test/client-boundary.test.ts` checks that no
page or layout is a client component and that the book's files have one reader, which no client file imports.
