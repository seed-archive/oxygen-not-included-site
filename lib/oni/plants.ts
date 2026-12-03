import data from "./plants.json";

// Every plant a player grows, written by the Oxygen Not Included generator from
// the game's own files and code, in the game's English: its name and
// description, the content it needs, the temperatures it grows in (wilting
// outside the warning bounds, dying beyond the lethal ones, °C), the gases it
// lives in and the lowest pressure it grows at (kg), what it drinks and is
// fertilised with a cycle (kg), its crop when tended and how long it takes
// wild, its seed, whether it needs light (and how many lux) or darkness, what
// it takes from and gives to the air, the radiation it bears and whether it
// can mutate (Spaced Out!), and where it grows wild.
export type Plant = {
  id: string;
  name: string;
  description: string | null;
  content: string;
  celsius: {
    lethalLow: number;
    warningLow: number;
    warningHigh: number;
    lethalHigh: number;
  };
  atmospheres: string[];
  pressure: number | null;
  irrigation: { item: string; kg: number }[];
  fertilizer: { item: string; kg: number }[];
  crop: {
    products: { item: string; count: number }[];
    cycles: number;
    wildCycles: number | null;
  } | null;
  seed: string | null;
  light: "light" | "dark" | null;
  lux: number | null;
  // What it takes from the air (null: any gas) and gives off; a Wheezewort
  // cools the gas it takes in, kg a cycle, by `coolsBy` °C.
  // A converting plant (the Oxyfern) also takes in and gives off so many kg a
  // cycle wild and replanted.
  air: {
    takes: string | null;
    gives: string[];
    coolsBy: number | null;
    kgPerCycle: number | null;
    wild: Exchange | null;
    replanted: Exchange | null;
  } | null;
  maxRadiation: number | null;
  minRadiation: number | null;
  mutable: boolean;
  // The critters a carnivorous plant (the Lura Plant) catches.
  prey: string[];
  worlds: string[];
  biomes: string[];
};

// The kg a plant takes in and gives off a cycle.
export type Exchange = { takes: number; gives: number };

export const PLANTS = (data.plants as Plant[]).sort((a, b) =>
  a.name.localeCompare(b.name),
);
