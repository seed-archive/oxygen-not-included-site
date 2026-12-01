# Map

`/[lang]/tools/map` (`components/oni/MapScreen.tsx`, a client component over `@seed-archive/map`): one asteroid of a
recorded seed, computed in the visitor's browser by the Oxygen Not Included generator built to WebAssembly
(`public/wasm/`). The site stores no tiles.

## Address

The archive's one map address (`readAddress` of `@seed-archive/map`): the seed, the asteroid's index, and a cell to
centre on. No layer switches yet, so the address holds none. A seed missing from the address falls back to the first
recorded one (`SEEDS`).

## Data

- `lib/oni/generator.json` (the generator's output): the elements of the map's cells and their colours, the biomes,
  the built classes, the kinds of places and worlds, the recorded seeds, the geyser types, and the game's names
  (`names.elements`, `names.geysers`).
- `lib/oni/palette.ts`: the palette from those colours (`ELEMENTS`, `BIOMES`, `STRUCTURES`, `SPACE`).
- `lib/oni/generator.ts`: the places decoder (`decodePlaces`, ten numbers a place), the module URL, the names
  (`ELEMENT_NAMES`, `GEYSER_NAMES`).

## What it shows

- Tiles: one palette index a cell, at zoom 0 one pixel a cell; above `MAX_NATIVE_ZOOM` the viewer enlarges cells.
  Zoom runs from `MIN_ZOOM` to `MAX_ZOOM`; a linked cell opens at `FOCUS_ZOOM`.
- A click on a cell: its element by the game's name (or Vacuum), its biome, and what is built there.
- Places: a marker each, white for geysers, gold for the placed devices. A geyser's card has its game name, its
  rolled average, eruption and rest, and, for water, natural gas and hydrogen, what its average feeds (Electrolyzers,
  generators). Other places are named by react-intl messages (`pages.map.places.*`).

## Limits

- Cells are coloured by each element's average colour; the game's own tile textures are an open task of the
  generator.
- Names are English on every language's page: the generator writes English only.
