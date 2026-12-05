"use client";

import { type FC, type ReactNode, useMemo, useState } from "react";
import { CraftingProvider } from "@seed-archive/ui/crafting";
import type { Book } from "@seed-archive/ui/crafting/book";

import { OniCraftingContext } from "@/components/oni/crafting/context";
import { ItemCard } from "@/components/oni/crafting/ItemCard";
import type { Game } from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

export interface ICraftingSectionProps {
  book: Book;
  game: Game;
  children: ReactNode;
}

// The crafting of a page (a station's slice on the recipe tool, a table's
// book on the Database): every recipe row under it reads the book, and a
// click on any item opens its card, which asks for the item's own slice. The
// shared provider is the card's: its pictures and its clicks.
export const CraftingSection: FC<ICraftingSectionProps> = ({
  book,
  game,
  children,
}) => {
  const [opened, setOpened] = useState<string | null>(null);
  const value = useMemo(() => ({ book, game, open: setOpened }), [book, game]);
  return (
    <OniCraftingContext.Provider value={value}>
      <CraftingProvider book={book} basePath={BASE_PATH} onOpen={setOpened}>
        {children}
        {opened ? (
          <ItemCard
            key={opened}
            item={opened}
            onOpen={setOpened}
            onClose={() => setOpened(null)}
          />
        ) : null}
      </CraftingProvider>
    </OniCraftingContext.Provider>
  );
};
