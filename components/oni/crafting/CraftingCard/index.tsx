"use client";

import type { FC } from "react";
import type { Book } from "@seed-archive/ui/crafting";
import { ItemCard } from "@seed-archive/ui/crafting";

import { choose, FULL_DEPTH, SHEETS } from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

export interface ICraftingCardProps {
  book: Book;
  item: string;
  onOpen: (item: string) => void;
  onClose: () => void;
}

// An item's window: its tree rounded to whole batches, what makes it, what it
// goes into; the same on every page of the Database.
export const CraftingCard: FC<ICraftingCardProps> = ({
  book,
  item,
  onOpen,
  onClose,
}) => (
  <ItemCard
    book={book}
    sheets={SHEETS}
    basePath={BASE_PATH}
    item={item}
    choose={choose}
    depth={FULL_DEPTH}
    batches
    onOpen={onOpen}
    onClose={onClose}
  />
);
