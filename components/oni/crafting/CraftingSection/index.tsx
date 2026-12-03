"use client";

import { type FC, type ReactNode, useMemo, useState } from "react";
import Typography from "@mui/material/Typography";
import { FormattedMessage } from "react-intl";
import { CraftingProvider } from "@seed-archive/ui/crafting";

import {
  type ISearch,
  OniCraftingContext,
} from "@/components/oni/crafting/context";
import { ItemCard } from "@/components/oni/crafting/ItemCard";
import { useBook } from "@/components/oni/crafting/useBook";
import {
  type Game,
  ELEMENT_STATES,
  isRaw,
  kindOf,
  SHEETS,
} from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

// What the game says of an item in its card: an element's state, and that an
// asteroid holds it.
const facts = (item: string): ReactNode => {
  const kind = kindOf(item);
  if (!kind || !ELEMENT_STATES.has(kind)) {
    return null;
  }
  return (
    <Typography variant="body2" color="text.secondary">
      <FormattedMessage
        id="pages.database.crafting.facts"
        values={{ state: kind, raw: isRaw(item) ? "yes" : "no" }}
      />
    </Typography>
  );
};

export interface ICraftingSectionProps {
  game: Game;
  children: ReactNode;
}

// The crafting book of one game over a page of the Database: every recipe row
// under it reads it, and a click on any item opens its card. The shared
// provider is there for the recipe tree the card draws; a click in the tree
// opens this card too (`onOpen`, `@seed-archive/ui` 2.9.0).
export const CraftingSection: FC<ICraftingSectionProps> = ({
  game,
  children,
}) => {
  const book = useBook(game);
  const [opened, setOpened] = useState<string | null>(null);
  const [search, setSearch] = useState<ISearch | null>(null);
  const value = useMemo(
    () => ({
      book,
      open: setOpened,
      search,
      show: (next: ISearch) => {
        setSearch(next);
        setOpened(null);
      },
    }),
    [book, search],
  );
  return (
    <OniCraftingContext.Provider value={value}>
      <CraftingProvider
        book={book}
        sheets={SHEETS}
        basePath={BASE_PATH}
        onOpen={setOpened}
      >
        {children}
        {opened ? (
          <ItemCard
            item={opened}
            facts={facts}
            onClose={() => setOpened(null)}
          />
        ) : null}
      </CraftingProvider>
    </OniCraftingContext.Provider>
  );
};
