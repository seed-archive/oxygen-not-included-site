"use client";

import type { FC, ReactNode } from "react";
import Typography from "@mui/material/Typography";
import { FormattedMessage } from "react-intl";
import { CraftingProvider } from "@seed-archive/ui/crafting";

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

// The crafting book of one game over a page of the Database: every recipe line
// and tree under it reads it, and a click on any item opens its card.
export const CraftingSection: FC<ICraftingSectionProps> = ({
  game,
  children,
}) => (
  <CraftingProvider
    book={useBook(game)}
    sheets={SHEETS}
    basePath={BASE_PATH}
    facts={facts}
  >
    {children}
  </CraftingProvider>
);
