# Crafting: the Database's recipes, buildings and elements

Three pages of the Database show how Oxygen Not Included makes things. The site draws its own items, recipe tables,
finder and item card (`components/oni/crafting`); of the archive's shared crafting components
(`@seed-archive/ui/crafting`) it uses only the `Book` shape, `madeBy`, `CraftingProvider` (which gives the shared
`RecipeTree` the book, the sheets and the site's `onOpen`) and `RecipeTree` inside the card.

## The data

- `lib/oni/crafting.json` is the crafting book the Oxygen Not Included generator writes; it is never edited here. It
  holds compact arrays: `recipes` (a fabricator's recipe), `construction` (a building's materials, power, research,
  skill), `converters` (what a building turns into what, in kg/s), `items` (kind and whether an asteroid holds it),
  `groups` (the members of a material category), `names` (English and the key of the game's string table) and `dlc`
  (each record's DLC terms). Its `version` must equal `VERSION` in `lib/crafting.ts`, or the module throws.
- `lib/crafting.ts` turns it, in the browser, into the shared `Book`:
  - a fabricator's recipe at its fabricator; radbolts as the item `Radbolt`;
  - a building as a recipe at the station `Construction`, each material a category ingredient (`material: true`);
  - a converter as a recipe whose amounts are rates (`kg/s`), never added into a raw total or a tree;
  - a converter that gives nothing a player holds (a research station) makes no recipe;
  - an element in kg, anything else in pieces;
  - an element's or a building's `href` is its row's anchor on the elements or buildings page.
- The base game and Spaced Out! (`Game`) are a switch on every page: a record shows when its DLC terms allow it;
  every content pack counts as owned.
- Names are the game's English (`nameOf`); an id without a name is written in words. Translations will look names up
  by the key the book carries.

## The pages

| Page | What it shows |
|---|---|
| `/tools/recipes` | the recipes tool: the game switch, the build menu's categories (the game's menu order), the fabricators of the chosen one, and the finder over their recipes. `?station=<fabricator>` picks a fabricator and its menu; `?want=` and `?have=` start the search (`recipesPath`). The old `/database/recipes` answers a permanent redirect there, its search kept (`next.config.ts`) |
| `/database/buildings` | every building of the build menu, by menu: its materials at Construction, its converters, its power; a fabricator links to its recipes on the tool |
| `/database/elements` | every element the book names: its state, whether an asteroid holds it, a link to the fabricators' recipes that make it on the tool, and each building that converts something into it |

Each page's form (React Hook Form) holds the game, and on the recipes page the menu and the fabricator. Under it
`CraftingSection` holds the book of the chosen game in the site's own context (`components/oni/crafting/context.ts`,
`useOniCrafting`: the book, the opened item, the finder's search) and inside the shared `CraftingProvider` for the tree.

- **An item** (`ItemPart`) is its picture, its name and, when it is not one piece, its amount (kg, kg/s, nutrition or
  pieces); a click opens its card.
- **A recipe table** (`RecipeRows`) has two columns, Result and Ingredients, as No Man's Sky's first recipe table did:
  the results stacked in the first, each ingredient on a line of its own in the second. An ingredient any of several
  items may fill lists them under "one of"; one the craft does not use up says so. No station is named and no arrow
  drawn. Every list of recipes on the site draws it: the finder, the card, a building's converters, an element's
  makers. A building's own materials on the buildings page are its ingredients alone (`IngredientPart`).
- **The card** (`ItemCard`, a dialog) shows the item, the site's facts (an element's state and whether an asteroid
  holds it), a group's members, the shared `RecipeTree` in whole crafts down to what an asteroid holds (its own
Short / Full button, named for what a click does: the last step alone, or down to what you gather; it opens Full,
and stays disabled when the full tree is no longer than its last step), then "Made by"
  and "Goes into" as recipe tables of at most `CARD_ROWS` rows each, with buttons that hand the item to the finder
  (as wanted, or at hand), and a link to the item's row when it has one.
- **The finder** (`RecipeBook/finder.tsx`) holds `SLOTS` items at hand and one wanted item in React Hook Form and
  lists the chosen fabricators' recipes that give the wanted item and take every item at hand, each in a slot of its
  own; an item fills a slot of its own id or of a group it belongs to (`matches`). It shows `PAGE_ROWS` recipes and a
  button for more. A card's buttons fill it; before any, `?want=` and `?have=` (repeated) in the address do. The
  finder lists only the chosen fabricators' recipes; a card and its tree read the whole book.

## Pictures

Every slot (the finder, a card, a tree, a row of Buildings and Elements) shows the game's own picture of its item:
three sheets, `public/crafting/{buildings,items,elements}.png`, and each id's sheet and tile in `lib/oni/icons.json`,
all written by the Oxygen Not Included generator from the game's animations. `lib/crafting.ts` gives each item its
`icon` and `SHEETS` the three sheets, so a page loads only the sheets its slots show. An item with no picture
(a tag such as Compostable, a worn suit) keeps an empty slot.

## Limits

- Raw is what the worldgen bands of a biome place or a geyser emits; what other sources bring is not counted.
- A tree takes the first recipe that makes an item as its main product; the book lists the fabricators' recipes first.

## Tests

`test/crafting.test.ts` checks the adapter on the real book: names, units, the Kiln's ceramic and its fuels, a
building at Construction, a converter's rates, steel's tree in one whole craft down to raw, and that a tree takes no
rate. `test/recipe-rows.test.tsx` draws the recipe table on the server: its two column heads, no station and no
arrow, the Mush Bar's ingredients one a line with Water and Mucin under one "one of", and the finder's slot filled by
a group member (Copper Ore for the Electrolyzer's metal ore) but not by an item outside the group.
