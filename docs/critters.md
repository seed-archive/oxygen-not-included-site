# The critters table

`/[lang]/database/critters`: every critter by family, with where it lives wild, what it eats and makes, the eggs it
starts out laying, and what the game counts towards each morph's egg.

## How the page is made

- `app/[lang]/database/critters/page.tsx`, a server page in the shared `PageFrame`, its lead
  `pages.database.critterTable.lead`, its column heads `pages.database.critterTable.*`.
- One `<h2>` per family (`crittersByFamily`: families by name, the family's own critter first, then its morphs by
  name), one table row per critter: its name and content; where it lives wild (`livesValue`: its biomes on its
  asteroids, empty when it spawns nowhere wild); what it eats for each thing it makes (`eatsMakes`, or `eatsOnly`
  when it makes nothing); the eggs it lays at first with their shares (`egg`); the game's own sentences for what
  makes its egg come more often.
- The menu (`lib/menu.ts` → Database) holds it as `archive.critters`, its index line `pages.database.critters`.

## The data

`lib/oni/critters.json`, written by the Oxygen Not Included generator, read by `lib/oni/critters.ts` (`CRITTERS`,
`crittersByFamily`), in the game's English. A family is the critters their eggs connect, named by the one no
condition favours. The egg shares are the starting weights; what a critter eats and where it lives shift them as it
lives. A critter missing from the table is one the generator cannot read yet (its issue lists them).

## Languages

English only, as the whole site until its translation, which comes last.

## Tests

`test/critters.test.ts`: where a critter lives (also one spelled in another case), a morph found nowhere wild, a diet
grouped by product, the egg weights and a morph's condition, a family named by its base.
