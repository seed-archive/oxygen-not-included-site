"use client";

import { type FC, useState } from "react";
import { Check } from "@mui/icons-material";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { FormattedMessage } from "react-intl";
import { madeBy, RecipeLine } from "@seed-archive/ui/crafting";

import { CraftingCard } from "@/components/oni/crafting/CraftingCard";
import { GameSwitch } from "@/components/oni/crafting/GameSwitch";
import { useBook } from "@/components/oni/crafting/useBook";
import { ELEMENTS, Game, nameOf, SHEETS } from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

interface IElementFilter {
  game: Game;
}

// Every element the book names, with its state, whether an asteroid holds it,
// and the recipes and converters that make it; a click on any item opens its
// card.
export const ElementTable: FC = () => {
  const methods = useForm<IElementFilter>({
    defaultValues: { game: Game.BASE },
  });
  const game = useWatch({ control: methods.control, name: "game" });
  const book = useBook(game);
  const [open, setOpen] = useState<string | null>(null);
  const common = { book, sheets: SHEETS, basePath: BASE_PATH, onOpen: setOpen };
  return (
    <FormProvider {...methods}>
      <Stack spacing={2}>
        <GameSwitch name="game" />
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>
                <FormattedMessage id="pages.database.crafting.name" />
              </TableCell>
              <TableCell>
                <FormattedMessage id="pages.database.crafting.state" />
              </TableCell>
              <TableCell>
                <FormattedMessage id="pages.database.crafting.raw" />
              </TableCell>
              <TableCell>
                <FormattedMessage id="pages.database.crafting.recipe" />
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ELEMENTS.map(({ id, state, raw }) => (
              <TableRow key={id} id={id}>
                <TableCell>{nameOf(id)}</TableCell>
                <TableCell>
                  <FormattedMessage id={`pages.database.crafting.${state}`} />
                </TableCell>
                <TableCell>
                  {raw ? <Check fontSize="small" color="success" /> : null}
                </TableCell>
                <TableCell>
                  <Stack spacing={1}>
                    {madeBy(book, id).map((recipe, at) => (
                      <RecipeLine key={at} {...common} recipe={recipe} />
                    ))}
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Stack>
      {open ? (
        <CraftingCard
          book={book}
          item={open}
          onOpen={setOpen}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </FormProvider>
  );
};
