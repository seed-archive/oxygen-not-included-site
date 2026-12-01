import data from "./traits.json";

// Every world trait an asteroid can draw, written by the Oxygen Not Included
// generator from the game's own files, in the game's English: its name and
// description, the content it needs and the contents that rule it out, the biomes it adds, the elements whose
// bands and mass it scales, the finds it places and the traits it rules out.
export type WorldTrait = {
  id: string;
  name: string;
  description: string | null;
  content: string;
  /** The contents that rule the trait out when turned on (its Spaced Out! counterpart replaces it). */
  forbidden: string[];
  biomes: string[];
  elements: { element: string; mass: number; band: number }[];
  finds: string[];
  excludes: string[];
};

export const TRAITS: WorldTrait[] = data.traits;
