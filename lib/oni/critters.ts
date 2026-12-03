import data from "./critters.json";

// Every critter, written by the Oxygen Not Included generator from the game's
// own files and code, in the game's English: its name and description, the
// content it needs, its family (the morphs its eggs connect, named by the one
// no condition favours), what it eats for each thing it makes, the kilocalories
// it burns a cycle, its lifespan and laying in cycles, the eggs it lays with
// their starting weights, what favours its egg and by how much, and the
// asteroids and biomes it lives on wild.
export type Critter = {
  id: string;
  name: string;
  description: string | null;
  content: string;
  family: string;
  diet: Diet[];
  caloriesPerCycle: number | null;
  lifespan: number | null;
  eggCycles: number | null;
  eggs: { critter: string; weight: number }[];
  favoured: Favoured[];
  worlds: string[];
  biomes: string[];
};

// What a critter eats for one product at one share of the mass. Eaten by the
// kilogram at one calorie value, it carries the kilograms eaten and made a
// cycle on a full stomach; a plant or prey is counted otherwise, and carries
// none.
export type Diet = {
  eats: string[];
  makes: string | null;
  conversion: number | null;
  eatsPerCycle: number | null;
  makesPerCycle: number | null;
};

// A condition that favours an egg: the game's own sentence, the share it adds
// to the egg's chance a cycle, or each time the critter tends a crop when
// `tended`, and whether the chance falls as much outside the condition.
export type Favoured = {
  text: string;
  shift: number | null;
  tended: boolean;
  invert: boolean;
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
