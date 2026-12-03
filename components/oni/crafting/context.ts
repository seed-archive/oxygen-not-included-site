"use client";

import { createContext, useContext } from "react";
import type { Book } from "@seed-archive/ui/crafting";

// What the finder starts from: the item wanted, the items at hand.
export interface ISearch {
  want?: string;
  have?: string[];
}

// The crafting of one page: its book, the one item card open on it, and the
// search a card's buttons hand the page's finder.
export interface IOniCrafting {
  book: Book;
  open: (item: string) => void;
  search: ISearch | null;
  show: (search: ISearch) => void;
}

export const OniCraftingContext = createContext<IOniCrafting | null>(null);

export function useOniCrafting(): IOniCrafting {
  const value = useContext(OniCraftingContext);
  if (!value) {
    throw new Error("useOniCrafting outside a CraftingSection");
  }
  return value;
}
