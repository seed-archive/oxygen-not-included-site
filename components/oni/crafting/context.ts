"use client";

import { createContext, useContext } from "react";
import type { Book } from "@seed-archive/ui/crafting";

import type { Game } from "@/lib/crafting";

// The crafting of one page: the book it shows (a station's slice, or a
// table's book), its game, and the one item card open on it.
export interface IOniCrafting {
  book: Book;
  game: Game;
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
