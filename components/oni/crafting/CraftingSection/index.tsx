"use client";

import { type FC, type ReactNode, useMemo, useState } from "react";
import type { Book } from "@seed-archive/ui/crafting";

import { OniCraftingContext } from "@/components/oni/crafting/context";
import { ItemCard } from "@/components/oni/crafting/ItemCard";
import type { Game } from "@/lib/crafting";

export interface ICraftingSectionProps {
  book: Book;
  game: Game;
  children: ReactNode;
}

// The crafting of a page (a station's slice on the recipe tool, a table's
// book on the Database): every recipe row under it reads the book, and a
// click on any item opens its card, which asks for the item's own slice.
export const CraftingSection: FC<ICraftingSectionProps> = ({
  book,
  game,
  children,
}) => {
  const [opened, setOpened] = useState<string | null>(null);
  const value = useMemo(() => ({ book, game, open: setOpened }), [book, game]);
  return (
    <OniCraftingContext.Provider value={value}>
      {children}
      {opened ? (
        <ItemCard
          key={opened}
          item={opened}
          onOpen={setOpened}
          onClose={() => setOpened(null)}
        />
      ) : null}
    </OniCraftingContext.Provider>
  );
};
