# The plants table

`/[lang]/database/plants`: every plant a player grows, in one table by name.

## How the page is made

- `app/[lang]/database/plants/page.tsx`, a server page in the shared `PageFrame`, its lead
  `pages.database.plantTable.lead`, its column heads `pages.database.plantTable.*`.
- Columns: the plant's name and content; where it grows wild (`livesValue`, empty when nowhere); the temperatures it
  grows at and dies beyond (`temperatureValue`, °C); the gases it lives in and whether it needs light or darkness;
  what it drinks and is fertilised with a cycle (`needsItem`, kg); its crop when tended (`cropValue`) and its seed.
- The menu (`lib/menu.ts` → Database) holds it as `archive.plants`, its index line `pages.database.plants`.

## The data

`lib/oni/plants.json`, written by the Oxygen Not Included generator, read by `lib/oni/plants.ts` (`PLANTS`, by
name), in the game's English. A tree's branch is folded into its tree; something with neither seed nor crop is left
out. The crop's cycles are for a tended plant.

## Languages

English only, as the whole site until its translation, which comes last.

## Tests

`test/plants.test.ts`: temperatures in °C, the needs a cycle, a branch folded into its tree, a hive left out, where a
plant grows wild.
