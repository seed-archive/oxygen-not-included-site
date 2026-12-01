import data from "./critters.json";

// Every critter, written by the Oxygen Not Included generator from the game's
// own files and code, in the game's English: its name and description, the
// content it needs, its family (the morphs its eggs connect, named by the one
// no condition favours), what it eats for each thing it makes, the eggs it
// lays with their starting weights, the game's own sentence for what favours
// its egg, and the asteroids and biomes it lives on wild.
export type Critter = {
  id: string;
  name: string;
  description: string | null;
  content: string;
  family: string;
  diet: { eats: string[]; makes: string | null }[];
  eggCycles: number | null;
  eggs: { critter: string; weight: number }[];
  favoured: string[];
  worlds: string[];
  biomes: string[];
};

export const CRITTERS: Critter[] = data.critters;

// The families by name, each with the family's own critter first, then its
// morphs by name.
export const crittersByFamily = (): [string, Critter[]][] => {
  const families = [...new Set(CRITTERS.map((c) => c.family))].sort();
  return families.map((family) => [
    family,
    CRITTERS.filter((c) => c.family === family).sort((a, b) =>
      a.name === family
        ? -1
        : b.name === family
          ? 1
          : a.name.localeCompare(b.name),
    ),
  ]);
};
