# The world traits table

`/[lang]/database/world-traits`: every world trait an asteroid can draw, in one table.

## How the page is made

- `app/[lang]/database/world-traits/page.tsx`, a server page in the shared `PageFrame`, its lead
  `pages.database.traitTable.lead`, its column heads `pages.database.traitTable.*`.
- Columns: the trait's name; its description in the game's words; the content it needs, with the contents that rule
  it out (`contentCell`); what it changes, one line each: the biomes it adds, each ore it scales (bands and mass), the
  finds it places; the traits it never comes with.
- The menu (`lib/menu.ts` → Database) holds it as `archive.worldTraits`, its index line
  `pages.database.worldTraits`.

## The data

`lib/oni/traits.json`, written by the Oxygen Not Included generator, read by `lib/oni/traits.ts` (`TRAITS`), in the
game's English, in the order the game draws traits from. A trait the game ships for the base game and replaces when
Spaced Out! is on appears twice, once per content, the first marked as not with Spaced Out!. "Random geyser" is the
generator's own name for a geyser whose type the seed rolls.

## Languages

English only, as the whole site until its translation, which comes last.

## Tests

`test/traits.test.ts`: the base game's and Spaced Out!'s traits, a replaced trait marked, the traits a trait rules out,
the ores it scales, a random geyser and a crashed satellite as finds.
