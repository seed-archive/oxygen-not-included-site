"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { useIntl } from "react-intl";
import type { Book } from "@seed-archive/ui/crafting";

import { bookOf, CONSTRUCTION, RADBOLT, type Game } from "@/lib/crafting";
import { localePath } from "@/lib/i18n/locales";
import { BASE_PATH } from "@/lib/site";

// A path of this section as the address a plain link takes: the section's
// prefix and the page's language.
export const sitePath = (lang: string, path: string) =>
  `${BASE_PATH}${localePath(lang, path)}`;
// The whole crafting book of one game in the page's language: every item
// links to its row on the Database's pages, and the two names the game's
// tables do not give (the station "Construction", the radbolt) come from the
// site's messages.
export function useBook(game: Game): Book {
  const intl = useIntl();
  const { lang } = useParams<{ lang: string }>();
  return useMemo(
    () =>
      bookOf(game, (path) => sitePath(lang, path), {
        [CONSTRUCTION]: intl.formatMessage({
          id: "pages.database.crafting.construction",
        }),
        [RADBOLT]: intl.formatMessage({
          id: "pages.database.crafting.radbolt",
        }),
      }),
    [game, intl, lang],
  );
}
