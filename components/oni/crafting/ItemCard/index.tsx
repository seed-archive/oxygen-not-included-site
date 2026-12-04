"use client";

import type { FC, ReactNode } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useParams } from "next/navigation";
import { FormattedMessage } from "react-intl";
import { madeBy, type Recipe, RecipeTree } from "@seed-archive/ui/crafting";
import { SlotTile } from "@seed-archive/ui/slot-tile";

import { useOniCrafting } from "@/components/oni/crafting/context";
import { RecipeRows } from "@/components/oni/crafting/RecipeRows";
import { sitePath } from "@/components/oni/crafting/useBook";
import { makerOf, recipesPath, SHEETS } from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

// How many recipes a card lists under each head before it says how many more
// (our own choice).
const CARD_ROWS = 12;

export interface IItemCardProps {
  item: string;
  facts: (item: string) => ReactNode;
  onClose: () => void;
}

// An item's card over the page: its picture and name, what the game says of
// it, its whole tree (the shared drawing), what makes it and what it goes
// into, and a link to its recipes on the recipe tool.
export const ItemCard: FC<IItemCardProps> = ({ item, facts, onClose }) => {
  const { book } = useOniCrafting();
  const { lang } = useParams<{ lang: string }>();
  const maker = makerOf(item);
  const entry = book.items[item];
  const sheet = entry?.icon ? SHEETS[entry.icon.sheet] : undefined;
  const made = madeBy(book, item);
  const used = book.recipes.filter((r) =>
    r.in.some((i) => i.any.some((one) => one.item === item)),
  );
  const list = (recipes: Recipe[]) => (
    <Stack spacing={0.5}>
      <RecipeRows recipes={recipes.slice(0, CARD_ROWS)} />
      {recipes.length > CARD_ROWS ? (
        <Typography variant="body2" color="text.secondary">
          <FormattedMessage
            id="archive.crafting.more"
            values={{ count: recipes.length - CARD_ROWS }}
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
            tile={entry?.icon && sheet ? entry.icon.tile : null}
            sprite={sheet ?? { src: "", columns: 1 }}
            basePath={BASE_PATH}
          />
          <Typography variant="h6" component="span">
            {entry?.name ?? item}
          </Typography>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          {facts(item)}
          {entry?.members ? (
            <Stack spacing={0.5}>
              {entry.members.map((m) => (
                <Typography key={m} variant="body2">
                  {book.items[m]?.name ?? m}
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
              {list(made)}
              {maker ? (
                <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
                  <Button
                    size="small"
                    href={sitePath(lang, recipesPath(maker, item))}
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
              {list(used)}
            </Box>
          ) : null}
        </Stack>
      </DialogContent>
      <DialogActions>
        {entry?.href ? (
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
