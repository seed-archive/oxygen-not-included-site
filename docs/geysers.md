# Geyser table

`/[lang]/database/geysers` (`app/[lang]/database/geysers/page.tsx`): the Database's first page, a static server page
with one row a geyser type.

## Data

Everything comes from `lib/oni/generator.json`, written by the Oxygen Not Included generator:

- `geyserTypes`: each type's id, emitted element, temperature (°C), and the ranges its rolls can take — kg per cycle
  (`rate`), eruption period and share (`iteration`, `iterationShare`), year and active share (`year`, `yearShare`) —
  and whether the generic spawner may pick it (`random`).
- `names.geysers` and `names.elements`: the game's own English names by the game's keys (`lib/oni/generator.ts` →
  `GEYSER_NAMES`, `ELEMENT_NAMES`). The site never names a geyser or an element from its id.

## Columns

Name, element, temperature, emission per cycle (a range, or one number when both ends agree), eruption (share and
seconds), active cycles (`yearShare × year / CYCLE_SECONDS`, `lib/oni/constants.ts`), and a mark for types the generic
spawner may pick. Heads, the lead and the range format are react-intl messages (`pages.database.geyserTable.*`).

## Languages

Names are English on every language's page for now: the generator writes English only. A page in another language
will need the generator to write that language's names by the same keys.

## Tests

`test/names.test.ts`: geysers and elements whose ids differ from the game's names are named as the game names them,
and every geyser type, its element and every element of the map has a name.
