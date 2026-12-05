# Map

`/[lang]/tools/map` (`components/oni/MapScreen.tsx`, a client component over `@seed-archive/map`): one asteroid of
any seed, computed in the visitor's browser by the Oxygen Not Included generator built to WebAssembly
(`public/wasm/`): its cells, the buildings already on it and its geysers. The site stores no tiles.

## Address and seed

The archive's one map address (`readAddress` of `@seed-archive/map`): the seed, the asteroid's index, and a cell to
centre on, and one layer switch, `xray` (`layers[xray]`), off by default. The switch is a button on the map
itself: the shared `LayerSwitch` (`@seed-archive/map/layer-switch`) in the shared `Toolbar`
(`@seed-archive/ui/toolbar`), passed as the viewer's child; its labels are `pages.map.xrayShow` and
`pages.map.xrayHide`, and it writes the address with `withSwitches`. A seed missing from the address falls back to the first
example (`SEEDS`). The seed field (`components/oni/SeedField`, React Hook Form) takes any coordinate the reader
types, upper-cased, sent when it reads as one (cluster prefix, seed, then three codes; `pages.map.seedInvalid`
otherwise); the recorded clusters are offered as examples, at least one of every pack's, each with its cluster's
name as the game's cluster picker shows it (`clusterName`: the coordinate's prefix, every part but the last four,
looked up in the generator's `clusters`). A seed the generator gives no worlds for (an unknown
cluster, or a guaranteed mix the cluster has no slot for, which the game refuses too) shows
`pages.map.unknownSeed`. A seed with a mixing code draws its mixed worlds: a pack's asteroid in a mixing slot, a
pack's biomes in a world's mixing slots.

## This seed's settings

Under the asteroid picker, `components/oni/SeedSettings` (a closed accordion) shows what the game's destination screen
shows for the seed: the cluster's name and survival chance, the story traits on, the packs and remixes mixed in, the
game settings that differ from the default, and each asteroid by the game's name with its world traits.
- The codes are read on the page by `readCoordinate` (`lib/oni/coordinate.ts`): base 36, least significant digit
  first, read from the last setting back, each taking its range; a setting's level is the first of that value. The
  tables (the game settings in the game's order with ranges and labels, the stories in order, the mixing settings,
  the clusters by prefix with their survival chance) are written by the Oxygen Not Included generator into
  `lib/oni/generator.json`.
- The world traits are drawn in the visitor's browser: the page calls the generator's `traits(seed)` through the
  map client (`client.call`), which answers, per asteroid, the count and each trait's number in `names.traits`.
- **The worker's answers are queries** (`lib/oni/queries.ts`, TanStack Query; the `react` rule → Server data): the
  map client itself once it answers (`clientQuery`, one worker for the page's life), a seed's asteroids
  (`worldsQuery`, keyed by the seed), an asteroid's places and pictures (`placesQuery`, `spritesQuery`, keyed by the
  seed and the asteroid) and the traits (`traitsQuery`, keyed by the seed). The generator answers the same for the
  same inputs, so an answer never goes stale: a seed visited again reads the cache. A query waits (`skipToken`)
  while the client or the seed is not there. The tiles inside the viewer's canvas are the viewer's own, outside
  these queries. `test/map-queries.test.ts` checks the cache by seed and asteroid with the browser's `Worker`
  stubbed.
- `test/coordinate.test.ts` reads a destination the game itself showed and checks the cluster, survival chance,
  stories and packs the screen showed, and the settings code.

## Data

- `lib/oni/generator.json` (the generator's output): every element in the generator's table order and its colour,
  the biomes, the built classes, every kind of place and of world the map can return, the example seeds, the geyser
  types, and the game's names (`names.elements`, `names.geysers`). It must come from the same generator build as
  `public/wasm/`: the tile's bytes and the kinds index these lists.
  It also holds `xray`, the names of the x-ray layer's bytes from 1 on: the veil, then the building classes.
- `lib/oni/palette.ts`: the palette from those colours (`ELEMENTS`, `BIOMES`, `STRUCTURES`, `SPACE`);
  `xrayPalette()` for the x-ray layer (`XRAY_CLASSES`): 0 transparent, the veil black at `VEIL_ALPHA`, each class
  opaque. The colours are our own choice.
- `lib/oni/generator.ts`: the places decoder (`decodePlaces`, ten numbers a place), the module URL, the names
  (`ELEMENT_NAMES`, `GEYSER_NAMES`).
- **What the browser downloads.** The map's client components import `generator.json` (through `generator.ts` and
  `coordinate.ts`) and, through `palette.ts`, `masks.json`, `sprites.json`, `fluids.json` and `textures.json`: the
  browser computes with them nearly whole, which a comment at each import says (the `react` rule → Server and client
  components). The parts it does not read are `sprites.json`'s `kinds` and `connected` and the geyser types' rolls,
  a few KB gzip of the map page's script; reading them on the server instead would take a file of their own from
  the generator, or move every file into the page's HTML, where it is no longer cached between visits.

## What it shows

- Tiles: one palette index a cell, at zoom 0 one pixel a cell; above `MAX_NATIVE_ZOOM` the viewer enlarges cells.
  Closer in, each solid is drawn with the game's own tile texture (`public/textures/<element>.png`, written by the
  Oxygen Not Included generator, and `lib/oni/textures.json`, the cells one repeat covers): `mapTextures()` passes
  the viewer one URL and one repeat a palette index (`textures`, `@seed-archive/map` 1.9.0), null for vacuum, the
  liquids and gases and the built classes, which keep their colour. The viewer fetches a texture the first time a
  cell needs it and keeps the flat colour while a cell is small on screen.
- Edges: where textured solids meet each other or anything flat, the edge is rounded as the game rounds it, by the
  game's own edge shapes (`public/textures/masks.png` and `lib/oni/masks.json`, written by the generator):
  `mapTextures().masks` passes the sheet, a box per biome × 4-bit shape × variation slot, the slots, the generator's
  overlay layers 2 (each cell's biome) and 3 (each corner's variation slot), and each palette index's stacking order
  (`-1` for flat indices). The viewer (`@seed-archive/map` 1.11.0) draws each solid on the grid of cell corners
  through those shapes, a higher order over a lower.
- Liquids, gases and backgrounds (`mapTextures().fluids`, `@seed-archive/map` 1.15.0, from `lib/oni/fluids.json`
  and `public/textures/{background,liquid}/<layer>.png`, `gas.png`, written by the generator from the game's
  materials): behind every flat cell, its biome's background picture (`background.urls`, one a map biome, read
  through overlay layer 2; none for space); over it, a liquid's colour times its pattern (`liquid.patterns`, one a
  palette index, null for a plain colour) at the game's liquid opacity, or a gas in its own colour, thicker and
  thinner as the one gas picture's clouds go, at `GAS_HAZE` of the game's gas alpha (our own choice: at the full
  alpha Oxygen's blue cannot be told from Water's). A pattern's clear parts are white, so they leave the liquid's
  colour as it is. Colours are four numbers a palette index,
  every liquid and gas at alpha 255 as the game draws them; alpha 0 means not that fluid. Each picture
  repeats every `worldUVScale` cells (`liquidUVScale` for the patterns); the gas picture's repeat is our own choice.
  Every liquid, water included, shines along the ripples of the game's liquid normal map
  (`public/textures/liquid-shine.png`, `liquid.shine`, `@seed-archive/map` 1.13.0), repeating every `liquidUVScale`
  cells divided by `liquidShineScale`, the material's tiling of it; the light, its strength and sharpness are the
  package's own choice.
  Liquids and gases have rounded edges as the game's shaders give them (`@seed-archive/map` 1.15.0). A liquid
  (`liquid.fill`) is the smoothed contour of each cell's fill, read from overlay layer 4 (`LIQUID_FILL_LAYER`), at
  `liquidEdge.start` of `fluids.json`. Its softness runs from `liquidEdge.range[0]` to `[1]` as the game's camera
  goes from `liquidEdge.orthoSize[0]` to `[1]`. `pixels` turns those ortho sizes into screen pixels a cell for a
  view `GAME_VIEW_HEIGHT` tall (our own choice: 1080 p). A gas fades with its pressure, read from overlay layer 5
  (`GAS_PRESSURE_LAYER`, `gas.pressureLayer`). Over a liquid's surface it blends toward the liquid's colour instead
  of ending.
  The textured ground with its rounded edges draws over all of it.
  Zoom runs from `MIN_ZOOM` to `MAX_ZOOM`; a linked cell opens at `FOCUS_ZOOM`.
- A click on the ground opens nothing, as on the Valheim map: the page passes the viewer no `describe`, so panning
  and clicking never raise a card. The cursor's cell shows in the corner (`onCursor`, `pages.map.cursor`).
- The asteroid's summary (`AsteroidSummary`, under the seed's settings in the panel): its geysers by average output,
  each by its game name, then the sum of their averages by the element they emit, largest first
  (`asteroidSummary` in `lib/oni/summary.ts`, the element of each type from `GEYSER_ELEMENTS`); a device that is not
  a geyser does not count; an asteroid without geysers says so.
- Places: a marker each, white for geysers, gold for the placed devices. A geyser's card has its game name, its
  rolled average, eruption and rest, and what its average feeds (`lib/oni/feeds.ts`, from the game's buildings in
  `lib/oni/constants.ts`): hot water the electrolyzers and the duplicants their oxygen keeps; polluted water the water
  sieves, then the same; salt water and brine the desalinators, with the water and salt they give; steam the steam
  turbines and their watts, in proportion to its temperature, or a note that it is too cool when it comes out below
  the turbine's lowest; natural gas and hydrogen their generators. Each line is a message (`pages.map.geyser.*`);
  its numbers keep the digits `FEED_DIGITS` names. Other places are named by react-intl messages
  (`pages.map.places.*`).
- Pictures: everything a world starts with (the ruins' buildings and furniture, the printing pod's
  surroundings, critters, plants, every geyser as its type) stands in its game picture (`mapSprites()`,
  `@seed-archive/map` 1.16.0 `textures.sprites`). The generator writes the sheet `public/textures/sprites.png`
  and `lib/oni/sprites.json`: `cellPixels`, the kinds and a box a kind (sheet x, y, width, height and the origin's
  pixel), flattened by the page to six numbers a kind with six zeros for a kind with no picture. Each asteroid's
  pictures come from the generator's `sprites` call, four numbers each (kind, x, y, orientation), and go to the
  viewer as `places`. The viewer draws them where a cell is at least 4 screen pixels, over the liquids and
  gases and under the textured ground, so rock hides what it buries. Tiles, back walls, windows, doors and
  ladders are pictures too (wires and pipes stay x-ray squares): a tile's or ladder's picture is the variant
  for its neighbours of the same kind, which the generator picks, its boxes following the kinds' own
  (`connected` in `sprites.json`). `layers` (`@seed-archive/map` 1.18.0, one a box) puts a back wall or window
  behind the liquids and gases (0) and a tile over the textured ground (2), so a one-row floor shows; anything
  else is a building (1).
- X-ray: the generator's overlay layer 1. With the switch on, the veil (byte 1, `XRAY_VEIL`, passed as the
  overlay's `veil`) darkens only the textured ground along its rounded edges, the pictures draw over it, and the
  cells a wall, tile, door, ladder, wire or pipe covers are drawn light grey over everything. Liquids, gases and
  vacuum stay clear. The page passes the viewer one overlay (`xray`) and its visibility; switching it redraws the
  ground.

## Limits

- Far out, cells are coloured by each element's average colour. Liquids and gases stand still: the game scrolls
  its liquid patterns and moves its gas, and how its shaders blend the layers is not readable from its files, so the
  blend is our approximation. The game also lights its ground; the map does not.
- Names are English on every language's page: the generator writes English only.
- The map shows the world before the game's settle simulation (native code, not ported): liquids and gases sit where
  the world generation put them.

## Tests

`test/map.test.ts`: every kind of place the map can return has a name, the palette holds every element and the built
classes in one byte, the x-ray's veil is half-transparent and its every building class opaque, both labels of its switch are named, the recorded
clusters are offered as examples.
