# The asteroids guide

`/[lang]/guides/asteroids`: every asteroid a player can meet in a playable cluster, grouped by its kind, with what
it is made of and what it holds. It answers how asteroids differ and what a seed decides inside each.

## How the page is made

- The text is Markdown in `content/en/guides/asteroids.md` (h1, the bold question and its answer, what a seed
  decides, how to read the lists), read by `markdownPage` (`components/archive/MarkdownPage.tsx`).
- Below it `markdownPage`'s `after` renders `WorldList` (`components/oni/WorldList`): one `<h2>` per kind
  (`pages.worlds.kinds.<KIND>`), one `<h3>` per asteroid with the game's description and a list of facts under the
  headings `pages.worlds.*`. A fact with nothing in it is left out.
- The menu (`lib/menu.ts` → Guides) holds the page as `archive.asteroids`, its index line `pages.guides.asteroids`.

## The data

`lib/oni/worlds.json`, written by the Oxygen Not Included generator, read by `lib/oni/worlds.ts` (`WORLDS`,
`worldsByKind`). Per asteroid, in the game's English:

- `kinds`: the words the game names a colony from on that asteroid; an asteroid of two kinds is listed under both,
  one with none (the base game's) under `NO_KIND` (`pages.worlds.kinds.OTHER`), shown last;
- each variant the game makes for another cluster is its own entry with its own clusters (they differ, most often
  by the teleporters of a start), so one name can head several entries;
- `size` (cells), `content` (base game, Spaced Out! or a pack), `clusters` it appears in;
- `start`: whether a cluster starts on it (a warp or teleporter target is not a start);
- `traits`: the least and most random traits it draws;
- `sunlight` (lux) and `cosmicRadiation` (rads) of its fixed traits;
- `biomes`: each biome with the count the game allows, summed over the asteroid's sub-biomes of that biome; `max`
  is null when there is no upper limit;
- `elements` its biomes are made of, and `onlyHere`, those no other asteroid's biomes hold;
- `guaranteed` and `possible`: the geysers and buildings its points of interest place every time or only perhaps,
  less anything a player can build and the furnishing of the ruins (props, doors, lamps, backdrops);
- `geysers`: how few and how many geysers its points of interest place, before its traits add or remove any; the
  page shows one number when both are equal, a range otherwise ("Geysers, before its traits").

## Languages

English only, as the whole site until its translation, which comes last.

## Tests

`test/worlds.test.ts`: every kind has its heading, an asteroid of no kind is listed, no furnishing is a find, a biome's count is the sum over its sub-biomes, only a cluster's
start is a start, the page opens with its question.
