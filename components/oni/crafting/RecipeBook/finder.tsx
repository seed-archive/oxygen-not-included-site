"use client";

import { type FC, useMemo } from "react";
import { RecipeFinder, useCrafting } from "@seed-archive/ui/crafting";

import { SLOTS } from "@/lib/crafting";

export interface IFinderProps {
  // The fabricators whose recipes the finder lists.
  stations: string[];
}

// The search over the chosen fabricators' recipes; a card and its tree read
// the whole book.
export const Finder: FC<IFinderProps> = ({ stations }) => {
  const { book } = useCrafting();
  const recipes = useMemo(
    () =>
      book.recipes.filter((recipe) =>
        recipe.at.some((at) => stations.includes(at)),
      ),
    [book, stations],
  );
  return <RecipeFinder slots={SLOTS} recipes={recipes} />;
};
