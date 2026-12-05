"use client";

import { type FC, useMemo } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { FormattedMessage } from "react-intl";
import {
  CARD_ROWS,
  CraftingProvider,
  madeBy,
  type Recipe,
  RecipeTree,
} from "@seed-archive/ui/crafting";
import { SlotTile } from "@seed-archive/ui/slot-tile";

import {
  OniCraftingContext,
  useOniCrafting,
} from "@/components/oni/crafting/context";
import { RecipeRows } from "@/components/oni/crafting/RecipeRows";
import { Fact, type RecipePage, recipeAddress } from "@/lib/crafting";
import { cardQuery } from "@/lib/oni/recipes";
import { BASE_PATH, sitePath } from "@/lib/site";

export interface IItemCardProps {
  item: string;
  onOpen: (item: string) => void;
  onClose: () => void;
}

// An item's card over the page: its picture and name, what the game says of
// it, its whole tree (the shared drawing), what makes it and what it goes
// into, and a link to its recipes on the recipe tool. Its name and picture
// come from the page's book at once; the rest from the item's own slice, which
// the card asks the recipe endpoint for.
export const ItemCard: FC<IItemCardProps> = ({ item, onOpen, onClose }) => {
  const { book, game } = useOniCrafting();
  const { lang } = useParams<{ lang: string }>();
  const { data: card } = useQuery(cardQuery(game, item, lang));
  const entry = book.items[item];
  const sheet = entry.icon ? book.sheets?.[entry.icon.sheet] : undefined;
  const value = useMemo(
    () => (card ? { book: card, game, open: onOpen } : null),
    [card, game, onOpen],
  );
  const made = card ? madeBy(card, item) : [];
  // What it goes into: a recipe taking it, or a material category it belongs
  // to (Metal takes Steel), as the card's slice counts its users.
  const used = card
    ? card.recipes.filter((r) =>
        r.in.some((i) =>
          i.any.some(
            (one) =>
              one.item === item ||
              card.items[one.item]?.members?.includes(item),
          ),
        ),
      )
    : [];
  // The first fabricator among the makers: where the card sends a reader for
  // the item's recipes.
  const station = made
    .map((r) => card!.items[r.at[0]]?.facts)
    .find((facts) => facts?.[Fact.SLUG]);
  const state = card?.items[item]?.facts?.[Fact.STATE];
  const list = (recipes: Recipe[], more: number) => (
    <Stack spacing={0.5}>
      <RecipeRows recipes={recipes.slice(0, CARD_ROWS)} />
      {more ? (
        <Typography variant="body2" color="text.secondary">
          <FormattedMessage
            id="archive.crafting.more"
            values={{ count: more }}
          />
        </Typography>
      ) : null}
    </Stack>
  );
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" scroll="body">
      <DialogTitle>
        <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
          <SlotTile
            tile={entry.icon && sheet ? entry.icon.tile : null}
            sprite={sheet ?? { src: "", columns: 1 }}
            basePath={BASE_PATH}
          />
          <Typography variant="h6" component="span">
            {entry.name}
          </Typography>
        </Stack>
      </DialogTitle>
      <DialogContent>
        {card && value ? (
          <OniCraftingContext.Provider value={value}>
            <CraftingProvider
              book={card}
              sheets={card.sheets!}
              basePath={BASE_PATH}
              onOpen={onOpen}
            >
              <Stack spacing={2}>
                {state ? (
                  <Typography variant="body2" color="text.secondary">
                    <FormattedMessage
                      id="pages.database.crafting.facts"
                      values={{
                        state: String(state),
                        raw: card.items[item].raw ? "yes" : "no",
                      }}
                    />
                  </Typography>
                ) : null}
                {entry.members ? (
                  <Stack spacing={0.5}>
                    {entry.members.map((m) => (
                      <Typography key={m} variant="body2">
                        {card.items[m]?.name ?? book.items[m]?.name ?? m}
                      </Typography>
                    ))}
                  </Stack>
                ) : null}
                {made.length ? (
                  <Box>
                    <RecipeTree
                      item={item}
                      title={
                        <Typography variant="subtitle2">
                          <FormattedMessage id="archive.crafting.tree" />
                        </Typography>
                      }
                    />
                  </Box>
                ) : null}
                {made.length ? (
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      <FormattedMessage id="archive.crafting.madeBy" />
                    </Typography>
                    {list(made, card.more.makers)}
                    {station ? (
                      <Stack
                        direction="row"
                        sx={{ justifyContent: "flex-end" }}
                      >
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
                    ) : null}
                  </Box>
                ) : null}
                {used.length ? (
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      <FormattedMessage id="archive.crafting.usedIn" />
                    </Typography>
                    {list(used, card.more.users)}
                  </Box>
                ) : null}
              </Stack>
            </CraftingProvider>
          </OniCraftingContext.Provider>
        ) : (
          <Stack sx={{ alignItems: "center", py: 4 }}>
            <CircularProgress size={32} />
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        {entry.href ? (
          <Button href={entry.href} onClick={onClose}>
            <FormattedMessage id="archive.crafting.home" />
          </Button>
        ) : null}
        <Button onClick={onClose}>
          <FormattedMessage id="archive.crafting.close" />
        </Button>
      </DialogActions>
    </Dialog>
  );
};
