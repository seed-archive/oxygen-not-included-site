"use client";

import { type FC, useCallback } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { FormattedMessage } from "react-intl";
import { ItemCard as SharedItemCard } from "@seed-archive/ui/crafting";
import type { Recipe } from "@seed-archive/ui/crafting/book";

import { useOniCrafting } from "@/components/oni/crafting/context";
import { Fact, type RecipePage, recipeAddress } from "@/lib/crafting";
import { cardQuery } from "@/lib/oni/recipes";
import { sitePath } from "@/lib/site";

export interface IItemCardProps {
  item: string;
  onOpen: (item: string) => void;
  onClose: () => void;
}

// An item's card over the page: the archive's shared card (the portal's
// docs/crafting.md → The item card), its name and picture from the page's
// book at once, the rest from the item's slice, which the site asks the
// recipe endpoint for. The site fills its slots: what the game says of an
// element, a station's power under each recipe, and the link to the item's
// recipes on the recipe tool.
export const ItemCard: FC<IItemCardProps> = ({ item, onOpen, onClose }) => {
  const { book, game } = useOniCrafting();
  const { lang } = useParams<{ lang: string }>();
  const { data: slice, isError } = useQuery(cardQuery(game, item, lang));
  const state = slice?.items[item]?.facts?.[Fact.STATE];
  // The first fabricator that makes it: where the card sends a reader for
  // the item's recipes.
  const station = slice?.recipes
    .filter((r) => r.out.some((o) => o.item === item))
    .map((r) => slice.items[r.at[0]]?.facts)
    .find((facts) => facts?.[Fact.SLUG]);
  const recipeNote = useCallback(
    (recipe: Recipe) => {
      const watts = slice?.items[recipe.at[0]]?.facts?.[Fact.WATTS];
      return watts ? (
        <FormattedMessage
          id="pages.database.crafting.watts"
          values={{ watts: Number(watts) }}
        />
      ) : null;
    },
    [slice],
  );
  return (
    <SharedItemCard
      item={book.items[item]}
      slice={slice}
      error={isError}
      onOpen={onOpen}
      onClose={onClose}
      facts={
        state ? (
          <Typography variant="body2" color="text.secondary">
            <FormattedMessage
              id="pages.database.crafting.facts"
              values={{
                state: String(state),
                raw: slice?.items[item].raw ? "yes" : "no",
              }}
            />
          </Typography>
        ) : undefined
      }
      recipeNote={recipeNote}
      actions={{
        makers: station ? (
          <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
            <Button
              size="small"
              href={sitePath(
                lang,
                recipeAddress(
                  station[Fact.PAGE] as RecipePage,
                  String(station[Fact.SLUG]),
                  item,
                ),
              )}
            >
              <FormattedMessage id="archive.crafting.showMade" />
            </Button>
          </Stack>
        ) : undefined,
      }}
    />
  );
};
