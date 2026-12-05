"use client";

import { createContext, useContext } from "react";
import type { Book } from "@seed-archive/ui/crafting";

import type { Crafting } from "@/lib/crafting";

// The crafting of one page: what it reads of the book, the book of its game,
// and the one item card open on it.
export interface IOniCrafting {
  crafting: Crafting;
  book: Book;
  open: (item: string) => void;
}

export const OniCraftingContext = createContext<IOniCrafting | null>(null);

export function useOniCrafting(): IOniCrafting {
  const value = useContext(OniCraftingContext);
  if (!value) {
    throw new Error("useOniCrafting outside a CraftingSection");
  }
  return value;
}
