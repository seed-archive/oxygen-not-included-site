# The critters table

`/[lang]/database/critters`: every critter by family, with where it lives wild, what it eats and makes, the eggs it
starts out laying, and what the game counts towards each morph's egg.

## How the page is made

- `app/[lang]/database/critters/page.tsx`, a server page in the shared `PageFrame`, its lead
  `pages.database.critterTable.lead`, its column heads `pages.database.critterTable.*`.
- One `<h2>` per family (`crittersByFamily`: families by name, the family's own critter first, then its morphs by
  name), one table row per critter: its name and content; where it lives wild (`livesValue`: its biomes on its
  asteroids, empty when it spawns nowhere wild); what it eats for each thing it makes, a line per product and share
  of the mass: the kilograms eaten and made a cycle where the data has them (`eatsMakesRate`, `eatsOnlyRate`), else
  the share of the mass (`eatsMakesShare`), else the foods alone (`eatsMakes`, `eatsOnly`); its life (`lifespan`,
  `burns` in kcal a cycle, `laysEvery`, each where known); the eggs it lays at first with their shares (`egg`); and
  each condition that makes its egg come more often, the game's own sentence with the share it adds a cycle
  (`favouredCycle`, `favouredCycleBoth` when the chance falls as much outside it) or each time it tends a crop
  (`favouredTend`). Kilograms show three significant digits, shares as signed percentages.
- The menu (`lib/menu.ts` → Database) holds it as `archive.critters`, its index line `pages.database.critters`.

## The data

`lib/oni/critters.json`, written by the Oxygen Not Included generator, read by `lib/oni/critters.ts` (`CRITTERS`,
`crittersByFamily`), in the game's English. A family is the critters their eggs connect, named by the one no
condition favours. The egg shares are the starting weights; what a critter eats and where it lives shift them as it
lives, by the share a condition carries (`favoured[].shift`: a cycle in it, a cycle fed only on its food, or each
tended crop when `tended`; never past a whole), after which the game scales the shares back to a whole. A diet's
`eatsPerCycle` and `makesPerCycle` are a full stomach's kilograms (its kcal a cycle over the food's kcal a kilogram,
times the share of the mass), only for what it eats by the kilogram at one calorie value. A critter missing from the table is one the generator cannot read yet (its issue lists them).

## Languages

English only, as the whole site until its translation, which comes last.

## Tests

`test/critters.test.ts`: where a critter lives (also one spelled in another case), a morph found nowhere wild, a diet
grouped by product and share, a cycle's kilograms (Hatch, Puft) and none where the calories differ, a critter's burn,
lifespan and laying, the egg weights, and each kind of condition's shift (diet, temperature, element with its
inverse, tended crop, a diet capped at a whole), a family named by its base.
