"use client";

import type { FC } from "react";
import ButtonBase from "@mui/material/ButtonBase";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useIntl } from "react-intl";
import type { Amount } from "@seed-archive/ui/crafting";
import { SlotTile } from "@seed-archive/ui/slot-tile";

import { useOniCrafting } from "@/components/oni/crafting/context";
import { SHEETS } from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

export interface IItemPartProps {
  item: string;
  amount?: Amount;
}

// The unit of an amount as the message names it (`archive.crafting.amount`).
const UNIT: Record<string, string> = {
  kg: "kg",
  "kg/s": "kgs",
  nutrition: "nutrition",
};

// An item of a recipe: the game's picture with its amount on the tile's badge
// (an element's mass always, a piece's count only above one; the portal's
// docs/crafting.md → The recipe tool, 5), then its name; a click opens its
// card.
export const ItemPart: FC<IItemPartProps> = ({ item, amount }) => {
  const intl = useIntl();
  const { book, open } = useOniCrafting();
  const entry = book.items[item];
  const sheet = entry?.icon ? SHEETS[entry.icon.sheet] : undefined;
  const count =
    amount && amount.n !== null && !(amount.n === 1 && !amount.unit)
      ? intl.formatMessage(
          { id: "archive.crafting.amount" },
          {
            n: intl.formatNumber(amount.n),
            unit: amount.unit ? UNIT[amount.unit] : "piece",
          },
        )
      : null;
  return (
    <ButtonBase
      onClick={() => open(item)}
      sx={{
        borderRadius: 1,
        px: 0.5,
        py: 0.25,
        justifyContent: "flex-start",
        textAlign: "left",
      }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <SlotTile
          tile={entry?.icon && sheet ? entry.icon.tile : null}
          sprite={sheet ?? { src: "", columns: 1 }}
          basePath={BASE_PATH}
          amount={count ?? undefined}
        />
        <Typography variant="body2">{entry?.name ?? item}</Typography>
      </Stack>
    </ButtonBase>
  );
};
