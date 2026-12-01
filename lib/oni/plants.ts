import data from "./plants.json";

// Every plant a player grows, written by the Oxygen Not Included generator from
// the game's own files and code, in the game's English: its name and
// description, the content it needs, the temperatures it grows in (wilting
// outside the warning bounds, dying beyond the lethal ones, °C), the gases it
// lives in and the lowest pressure it grows at (kg), what it drinks and is
// fertilised with a cycle (kg), its crop when tended, its seed, whether it
// needs light or darkness, and where it grows wild.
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
  crop: { products: { item: string; count: number }[]; cycles: number } | null;
  seed: string | null;
  light: "light" | "dark" | null;
  worlds: string[];
  biomes: string[];
};

export const PLANTS = (data.plants as Plant[]).sort((a, b) =>
  a.name.localeCompare(b.name),
);
