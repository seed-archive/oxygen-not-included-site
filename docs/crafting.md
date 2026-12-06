# Crafting: the Database's recipes, buildings and elements

The recipe tool and two pages of the Database show how Oxygen Not Included makes things. The site draws its own
items, recipe tables and pickers (`components/oni/crafting`); from the archive's shared crafting package it takes
the `Book` shape and its pure logic (`@seed-archive/ui/crafting/book`, server-safe: `madeBy`, `usedIn`, `cardSlice`,
`stationSlice`, `CARD_ROWS`), `CraftingProvider` and the shared `ItemCard` (`@seed-archive/ui/crafting`, client).

## The data

- `lib/oni/crafting.json` is the crafting book the Oxygen Not Included generator writes; it is never edited here. It
  holds compact arrays: `recipes` (a fabricator's recipe), `construction` (a building's materials, power, research,
  skill), `converters` (what a building turns into what, in kg/s), `items` (kind and whether an asteroid holds it),
  `groups` (the members of a material category), `names` (English and the key of the game's string table) and `dlc`
  (each record's DLC terms). Its `version` must equal `VERSION` in `lib/oni/crafting.ts`, or the module throws.
- **Read on the server alone.** `lib/oni/crafting.ts` is the book's one reader, with `lib/oni/icons.json`: it
  builds `CRAFTING_DATA` (type `CraftingData`: the same rows, each name in English alone, the pictures' tiles),
  `CRAFTING` for server code (`PackContents`), and the packs' lists. No client component imports the reader or the
  JSON files (`test/client-boundary.test.ts`), and no page hands the browser `CRAFTING_DATA`.
- **The elements table on its endpoint**, the same way: `elementsTable(lang)` holds every element (`elementIds`: the
  items with a `state` fact) and every converter of both games with `Fact.GAMES`; `/api/elements/<lang>` serves it.
  A row's link to the recipes that make the element is its `Fact.MAKER`; its buildings are the converters that make
  it in the page's game (`madeBy`). The first view is the base game's, with every element kept
  (`tableInGame(table, game, elementIds)`).
- **The buildings table on its endpoint** (the portal's docs/crafting.md → Other heavy tables): `buildingsTable(lang)`
  (`lib/oni/book.ts`) is one `Book` of both games: every building's construction (in the build menu's order,
  `Fact.RANK`, then by name; a building outside the menu first) and every converter, each recipe once with the games
  that hold it (`Fact.GAMES`), and only the items and sheets they name (`sliceOf`). `/api/buildings/<lang>` serves it
  as a static file. The page renders the base game's rows (`tableInGame`) as its first view; the first switch to
  Spaced Out! asks for the file (`tableQuery`), and the browser filters it by game (`inGameOf`). A building's menu,
  watts, generated power and recipe page are its item's facts.
- **One book a game and language, on the server** (`lib/oni/book.ts`, `import "server-only"`; the portal's
  docs/crafting.md → The data): `bookFor(game, lang)` builds the whole `Book` once (a named cache), names in the
  page's language, Construction and the radbolt from the site's messages, every item linked by `sitePath`;
  `stationsFor(page, game)` the page's stations (`{ id, slug, name }`); `stationSliceFor` and `cardSliceFor` the
  slices the endpoints and the first view send.
- **Two static endpoints** (route handlers, `dynamic = "force-static"`, `generateStaticParams` over every value):
  - `/api/recipes/<page>/<game>/<station>/<lang>`: one station's slice (`stationSlice`), 404 for a station the
    page does not list in that game;
  - `/api/recipes/item/<game>/<id>/<lang>`: the item's card (`cardSlice`: its whole tree, its first `CARD_ROWS`
    makers and users, `more` with the counts left). The game is a segment here too, since the two games are two
    books.

  The browser asks them through TanStack Query (`lib/oni/recipes.ts`: `stationQuery`, `cardQuery`, keyed by every
  segment, `staleTime: Infinity`).
- `lib/crafting.ts` holds no data: its `craftingOf(data)` gives every reading of a book (`nameOf`, `stationsOf`,
  `recipesPath`, `bookOf`, `SHEETS`…). `bookOf` turns it into the shared `Book`, with `sheets`, every research or
  perk a recipe names as an item, and `facts` on items (`Fact`: an element's `state`, a building's `watts`, a
  fabricator's recipe `page` and `slug`):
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
| `/tools/crafting`, `/tools/cooking` | the recipe tool, the archive's standard (the portal's docs/crafting.md → The recipe tool): the game switch, "Station", "What you want to make", Clear, and the station's recipes as the site's table (`RecipeBook`, one route `app/[lang]/tools/[kind]` for both, its path `recipePagePath`). Two plain pages of Tools beside the map; the old `/tools/recipes…` and `/database/recipes` addresses answer 308 (`docs/seo.md`) |
| `/database/buildings` | every building of the build menu, by menu: its materials at Construction, its converters, its power; a fabricator links to its recipes on the tool |
| `/database/elements` | every element the book names: its state, whether an asteroid holds it, a link to the recipes of the first fabricator that makes it on the tool, and each building that converts something into it |

Each page is a server component. The recipe tool's page hands `RecipeBook` each game's stations and, as the first
view, the base game's first station's slice: the page is static and its first table is server-rendered. The tables
of the Database get the base game's slice of their table and ask for the whole table on the first game switch. Each form (React Hook Form) holds
the game, and on the recipe tool the station and the wanted item. Under it `CraftingSection` holds the book in the
site's own context (`components/oni/crafting/context.ts`, `useOniCrafting`: the book, the game and the opened item)
inside the shared `CraftingProvider`.

**The item card** is the shared `ItemCard` (`components/oni/crafting/ItemCard` wraps it). It shows the item's name
and picture from the page's book at once, asks `cardQuery` for the item's slice (a spinner until it comes,
`archive.crafting.failed` if it fails), and draws the tree, "Made by" and "Goes into" (a material category the item
belongs to counts, as `usedIn` counts it) with "N more" from the slice. The site fills its slots: `facts` (an
element's state and whether an asteroid holds it), `recipeNote` (the station's watts), and `actions.makers` (the
link to the item's recipes on the tool, from the first fabricator's `page` and `slug`).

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
- **The address** is `?station=<slug>&want=<item id>` (`recipeAddress`, `stationSlug`: the English name in lower
  case with dashes). It is read in the browser after the first view, so the page stays static, and rewritten on
  every change; an unknown station opens the first, an unknown item is ignored. The Database and the card link to
  the recipes of the first fabricator that makes the item.
- **Another station** is asked of the station endpoint (`stationQuery`); the table keeps the previous station's rows
  until it answers. A game switch to a game without the picked station asks for its first.

- **An item** (`ItemPart`) is its picture and its name. Its amount stands on the picture's badge (`SlotTile`'s
  `amount`, the same badge as the tree's), never after the name: an element's mass (kg, kg/s) always, a piece's
  count as the bare number (`6`) only above one, nutrition as such. A click opens its card.
- **A recipe table** (`RecipeRows`) has two columns, Item and Ingredients, every cell aligned to the top: the item
  first, each by-product on a line of its own under it after a "+" (the item's line keeps the "+"'s place empty, so
  every picture of the cell stands in one column), then small notes: the station, the recipe's seconds and the
  station's power (the station's `watts` fact, left out at 0 W, `archive.crafting.notes`), and the research that
  opens it. Each ingredient stands on a line of its own; an ingredient any of several items may fill lists them under
  "one of"; one the craft does not use up says so. No arrow is drawn. The tool, a building's converters and an
  element's makers draw it; the card draws the shared card's rows. A building's own materials on the buildings page
  are its ingredients alone (`IngredientPart`).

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
page or layout is a client component, that the book's files have one reader, which no client file imports, and that
no client file imports a value of `lib/oni/book.ts`. `test/recipe-endpoints.test.ts` calls the endpoints: the Kiln's
slice holds exactly the Kiln's recipes of the generator's data and only the items they name; a station of the other
page answers 404; steel's card holds its tree and at most `CARD_ROWS` users with the rest counted; and the static
params cover every page, game, station and language, and every item of each game's book.
