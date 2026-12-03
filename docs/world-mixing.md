# World mixing

`/[lang]/guides/world-mixing` (`app/[lang]/guides/world-mixing/page.tsx`, a `markdownPage` under Guides): what
mixing a pack does to each cluster a player can pick.

## Text and tables

- The text is `content/<lang>/guides/world-mixing.md`: the two kinds of mixing (a pack's asteroid in place of one
  of the cluster's, its biomes in the cluster's biome slots), Likely and Guaranteed, and how several packs compete
  for the same slots. Every claim is the game's, traced in the Oxygen Not Included generator's notes.
- After it, `components/oni/MixingTables`: a section for the base game's clusters, then Spaced Out!'s, each
  cluster by name. A cluster's table has a row per asteroid in the game's order (the start one marked
  `pages.mixing.startWorld`): the pack asteroids that may take its place (`pages.mixing.none` for none) and how many
  biome slots it has. Under it, the pack biomes some slot of the cluster takes (`pages.mixing.biomesFit`, or
  `pages.mixing.noBiomes`).

## Data

`lib/oni/mixing.json`, written by the Oxygen Not Included generator (never by hand), read by `lib/oni/mixing.ts`
(`MIXING_CLUSTERS`, `mixingClusters(spacedOut)`, `clusterBiomes`): every cluster a player can pick, with its
prefix, name, whether it is Spaced Out!'s, and its asteroids, each with its name, whether the cluster starts on it,
the pack asteroids its slot accepts, its biome slot count and the pack biomes they accept, all in the game's English.

## Tests

`test/mixing.test.ts`: the base game's Terra has its biome slots and no asteroid slot; a Spaced Out! cluster's small
world takes a pack asteroid; a pack's own cluster takes none of its own asteroid.
