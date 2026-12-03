# The plants table

`/[lang]/database/plants`: every plant a player grows, in one table by name.

## How the page is made

- `app/[lang]/database/plants/page.tsx`, a server page in the shared `PageFrame`, its lead
  `pages.database.plantTable.lead`, its column heads `pages.database.plantTable.*`.
- Columns: the plant's name and content; where it grows wild (`livesValue`, empty when nowhere); the temperatures it
  grows at and dies beyond (`temperatureValue`, °C); the gases it lives in, whether it needs light (`lux` where the
  game sets a threshold) or darkness, and what it does to the air (`takesGives`, `takes`, a Wheezewort's `cools`, an
  Oxyfern's kg a cycle `exchangeWild` and `exchangeReplanted`); a carnivorous plant's prey goes with its needs
  (`prey`, the Lura Plant's flying critters);
  what it drinks and is fertilised with a cycle (`needsItem`, kg); its crop when tended (`cropValue`), wild
  (`cropWild`) and its seed; in Spaced Out!, the radiation it bears (`radiation`, `radiationRange`) and whether it
  can mutate (`mutable`).
- The menu (`lib/menu.ts` → Database) holds it as `archive.plants`, its index line `pages.database.plants`.

## The data

`lib/oni/plants.json`, written by the Oxygen Not Included generator, read by `lib/oni/plants.ts` (`PLANTS`, by
name), in the game's English. A tree's branch is folded into its tree; something with neither seed nor crop is left
out. The crop's `cycles` are for a tended plant, `wildCycles` for a wild one (it grows slower by the game's ratio of
the two growth rates). `air.takes` is null when a plant takes in any gas. Radiation and mutations are Spaced Out!'s
alone; a plant whose radiation is null has none set.

## Languages

English only, as the whole site until its translation, which comes last.

## Tests

`test/plants.test.ts`: temperatures in °C, the needs a cycle, a branch folded into its tree, a hive left out, where a
plant grows wild, a crop tended and wild, the lux, what the Oxyfern and the Wheezewort do to the air and the
Oxyfern's kg a cycle wild and replanted, what the Lura Plant catches, and the
radiation and mutability of Spaced Out!.
