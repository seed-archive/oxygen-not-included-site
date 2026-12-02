# Meteor showers guide

`/[lang]/guides/meteor-showers`: what falls on each asteroid, how much a cycle, how hot it lands, and what to do
with it. A Markdown page (`content/<lang>/guides/meteor-showers.md`, `markdownPage`) followed by
`components/oni/MeteorTables`, both server-rendered and static.

## Data

`lib/oni/meteors.json`, written by the Oxygen Not Included generator from the game's code; never edited by hand:
- `worlds`: each asteroid with showers, by the game's world id: its width, its seasons (period in cycles, the first
  cycle it may start, its showers with their expected comets, kg and heat for that world), and its kg and kDTU a
  cycle;
- `comets`: every meteor by prefab id: its game name, element, mass range (kg), falling and landing ranges (°C),
  tiles it may lay or loose pieces it breaks into, whether it brings material (a falling critter does not), its
  element's specific heat and melting point;
- `magma`: magma's name, specific heat and the temperature it is generated at; `referenceC`, the temperature the
  heat is counted above.

`lib/oni/meteors.ts` reads it:
- `meteorRows()`: one row per group of asteroids with the same seasons and width (so the same numbers), named by
  `lib/oni/worlds.json`, with the meteors that fall, the period, and tonnes and MDTU a cycle; heaviest first;
- `materialComets()`: the meteors that bring material, heaviest first;
- `METEOR_TEXT`: the numbers the guide's Markdown names as `{{name}}`, filled by `lib/content.ts`.

## What the page shows

- The text answers the owner's questions: the rock meteor's regolith lands hotter than it falls; loose rock on
  closed doors falls when they open; rock dropped on magma cools it.
- The showers table: asteroids, what falls, how often a shower starts, material and heat a cycle; its note says
  these are averages at the default meteor setting, counting each meteor's full mass.
- The meteors table: element, mass, falling and landing temperature, and what each leaves.

## Tests

`test/meteors.test.ts`: every asteroid is named by the game's name, the base game's row holds the rock meteor,
every `{{name}}` of the text has a value, the rock meteor lands hotter than it falls, the meteors table holds only
material, and the page stands in the guides' menu with its name.
