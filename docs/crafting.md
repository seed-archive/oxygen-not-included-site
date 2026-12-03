# Crafting: the Database's recipes, buildings and elements

Three pages of the Database show how Oxygen Not Included makes things, on the archive's shared crafting components
(`@seed-archive/ui/crafting`).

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
| `/database/recipes` | the game switch, the build menu's categories (the game's menu order), the fabricators of the chosen one, and the finder over their recipes |
| `/database/buildings` | every building of the build menu, by menu: its recipe at Construction, its converters, its power |
| `/database/elements` | every element the book names: its state, whether an asteroid holds it, the recipes and converters that make it |

Each page's form (React Hook Form) holds the game, and on the recipes page the menu and the fabricator. Under it a
`CraftingProvider` (`components/oni/crafting/CraftingSection`) holds the book of the chosen game, so every recipe
line, slot and tree reads it, and a click on any item opens its card: its whole tree in whole crafts down to what an
asteroid holds, what makes it, what it goes into, and the site's facts (an element's state and whether an asteroid
holds it). The finder lists only the chosen fabricators' recipes; a card and its tree read the whole book. `?want=`
and `?have=` start the finder.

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
rate.
