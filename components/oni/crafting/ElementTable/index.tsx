"use client";

import { type FC, useMemo } from "react";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { useQuery } from "@tanstack/react-query";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { FormattedMessage } from "react-intl";
import type { Book } from "@seed-archive/ui/crafting/book";

import { CraftingSection } from "@/components/oni/crafting/CraftingSection";
import { GameSwitch } from "@/components/oni/crafting/GameSwitch";
import { Game, inGameOf } from "@/lib/crafting";
import { Table as Tables, tableQuery } from "@/lib/oni/recipes";

import { ElementRows } from "./rows";

interface IElementFilter {
  game: Game;
}

export interface IElementTableProps {
  lang: string;
  // The base game's rows, server-rendered: the first view.
  first: Book;
}

// Every element the book names, with its state, whether an asteroid holds it,
// a link to the recipes that make it and the buildings that convert something
// into it; a click on any item opens its card. The first view is the base
// game's; the first game switch asks for the whole table, which the browser
// filters by game.
export const ElementTable: FC<IElementTableProps> = ({ lang, first }) => {
  const methods = useForm<IElementFilter>({
    defaultValues: { game: Game.BASE },
  });
  const game = useWatch({ control: methods.control, name: "game" });
  const { data: table } = useQuery({
    ...tableQuery(Tables.ELEMENTS, lang),
    enabled: game !== Game.BASE,
  });
  const book = useMemo<Book>(
    () => (table ? { ...table, recipes: inGameOf(table, game) } : first),
    [table, game, first],
  );
  return (
    <FormProvider {...methods}>
      <Stack spacing={2}>
        <GameSwitch name="game" />
        <CraftingSection book={book} game={game}>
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
                  <FormattedMessage id="pages.database.crafting.madeBy" />
                </TableCell>
              </TableRow>
            </TableHead>
            <ElementRows lang={lang} />
          </Table>
        </CraftingSection>
      </Stack>
    </FormProvider>
  );
};
