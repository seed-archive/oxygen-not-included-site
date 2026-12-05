"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { useIntl } from "react-intl";
import type { Book } from "@seed-archive/ui/crafting";

import {
  type Crafting,
  CONSTRUCTION,
  RADBOLT,
  type Game,
} from "@/lib/crafting";
import { sitePath } from "@/lib/site";

// The whole crafting book of one game in the page's language: every item
// links to its row on the Database's pages, and the two names the game's
// tables do not give (the station "Construction", the radbolt) come from the
// site's messages.
export function useBook(crafting: Crafting, game: Game): Book {
  const intl = useIntl();
  const { lang } = useParams<{ lang: string }>();
  return useMemo(
    () =>
      crafting.bookOf(game, (path) => sitePath(lang, path), {
        [CONSTRUCTION]: intl.formatMessage({
          id: "pages.database.crafting.construction",
        }),
        [RADBOLT]: intl.formatMessage({
          id: "pages.database.crafting.radbolt",
        }),
      }),
    [crafting, game, intl, lang],
  );
}
