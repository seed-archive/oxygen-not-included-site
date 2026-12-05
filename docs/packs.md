# The packs' guides

Five guides under `/[lang]/guides/`: `spaced-out`, `frosty-planet-pack`, `bionic-booster-pack`,
`prehistoric-planet-pack`, `aquatic-planet-pack`. Each tells what Spaced Out! or the pack changes from the base game.

## How a page is made

- The text is Markdown in `content/en/guides/<slug>.md` (h1, the bold question and its answer, then sections on how
  the pack plays: Spaced Out!'s radiation and rockets; Ceres and the Frosty pack's mercury and ethanol; Demolior, the
  Prehistoric pack's hunting critters and biodiesel; bionic Duplicants and power banks; Minnow and diving), read by
  `markdownPage` (`components/archive/MarkdownPage.tsx`). Its numbers are `{{name}}` slots filled from
  `lib/oni/constants.ts` → `TEXT_VALUES` (radiation's sickness marks and the setting's factor; Mercury's, Ethanol's
  and water's freezing points and conductivity; Demolior's cycles by difficulty, its health, a Blastshot's damage; a
  bionic Duplicant's watts by difficulty, its power banks, a bank's joules, its oil and oxygen cycles), never typed.
- The lists include the elements a pack's biomes bring (`elements`, `pages.packs.elements`).
- Spaced Out!'s page opens `PackContents` with its rocket engines (`pages.packs.engines`, one row an engine,
  `pages.packs.engine.*`): fuel (with an oxidizer where it needs one), power and burden, the tallest rocket in cells
  and most modules, the fuel a hex (kg, or radbolts for the Radbolt Engine), the kg of each oxidizer a hex for an
  engine that needs one (`oxidizerValue`), and the engine's own tank with the hexes it carries alone. The guide's Rockets section points to it and types no number.
- Below it `markdownPage`'s `after` renders `PackContents` (`components/oni/PackContents`) for the pack's content id
  (`EXPANSION1_ID`, `DLC2_ID`…`DLC5_ID`): lists from the game's data, each under a heading of `pages.packs.*`, a list
  with nothing in it left out.
- The menu (`lib/menu.ts` → Guides) holds the five pages; each label (`archive.<pack>`) equals the page's h1 and each
  index line is `pages.guides.<pack>`.

## The data

- `lib/oni/packs.json`, written by the Oxygen Not Included generator (`lib/oni/packs.ts` → `PACKS`, `packById`): per
  pack its name, the game's one-line description, its clusters (prefix and name), the asteroid and biomes it lets a
  player mix into another cluster, the critters, plants and materials it adds to the game's encyclopedia, and, for
  Spaced Out! alone, its rocket engines (`engines`, type `Engine`: `fuelPerHex` is fuel a starmap hex, `tankHexes`
  the hexes its own tank carries, null without one), all in the game's English. The critters and plants are the encyclopedia's entries that need the pack, less any whose title
  is a base-game species (one whose game config needs no content): an entry can describe a base-game critter.
- `lib/oni/crafting.json` through its reader `lib/oni/crafting.ts`, on the server: `buildingsOfPack`, `recipesOfPack` (a recipe as its first
  product and where it is made, `pages.packs.recipe`) and `buildingsWithoutSpacedOut` (the base game's buildings that
  forbid Spaced Out!, shown on its page only). A record needing several packs belongs to the last of `PACK_IDS`
  (Spaced Out!, then the packs in the game's release order), the generator's own rule.

## Languages

English only, as the whole site until its translation, which comes last. The lists' names are the game's English;
the generator holds their keys.

## Tests

`test/packs.test.ts`: a building goes to the pack it needs, one needing Spaced Out! and a pack goes to the pack,
Spaced Out!'s removed buildings, each pack's clusters (none for the Bionic Booster Pack, no developers' test cluster),
every guide opens with its question, the engines' fuel a hex, and the game's numbers written into Spaced Out!'s and
the Frosty pack's text.
