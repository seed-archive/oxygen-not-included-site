"use client";

import { createContext, useContext } from "react";
import type { Book } from "@seed-archive/ui/crafting";

// The crafting of one page: its book and the one item card open on it.
export interface IOniCrafting {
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
