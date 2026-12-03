import data from "./worlds.json";

// Every world a player can meet, written by the Oxygen Not Included generator
// from the game's own files, in the game's English: its kinds (the game's
// name tables), size, whether a cluster starts on it, its content and
// clusters, how many random traits it draws, its sunlight (lux) and cosmic
// radiation (rads), its biomes with the counts the game allows (no maximum is
// null), the elements of its biomes' backgrounds (those no other world has in
// `onlyHere`), the finds its points of interest place for sure or may, and
// how few and how many geysers they place before its traits add or take any.
export type World = {
  id: string;
  name: string;
  description: string | null;
  kinds: string[];
  size: number[];
  start: boolean;
  content: string;
  clusters: string[];
  traits: number[];
  sunlight: number;
  cosmicRadiation: number;
  biomes: { name: string; min: number; max: number | null }[];
  elements: string[];
  onlyHere: string[];
  guaranteed: string[];
  possible: string[];
  geysers: number[];
};

export const WORLDS: World[] = data.worlds;

// The section of the asteroids the game gives no kind (the base game's): our
// own key, shown last.
export const NO_KIND = "OTHER";

const kindsOf = (w: World) => (w.kinds.length > 0 ? w.kinds : [NO_KIND]);

// The kinds in the order the page shows them, each with its worlds by name.
export const worldsByKind = (): [string, World[]][] => {
  const named = [...new Set(WORLDS.flatMap((w) => w.kinds))].sort();
  const kinds = WORLDS.some((w) => w.kinds.length === 0)
    ? [...named, NO_KIND]
    : named;
  return kinds.map((kind) => [
    kind,
    WORLDS.filter((w) => kindsOf(w).includes(kind)).sort((a, b) =>
      a.name.localeCompare(b.name),
    ),
  ]);
};
