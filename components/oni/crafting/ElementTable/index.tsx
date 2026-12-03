"use client";

import type { FC } from "react";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { FormattedMessage } from "react-intl";

import { CraftingSection } from "@/components/oni/crafting/CraftingSection";
import { GameSwitch } from "@/components/oni/crafting/GameSwitch";
import { Game } from "@/lib/crafting";

import { ElementRows } from "./rows";

interface IElementFilter {
  game: Game;
}

// Every element the book names, with its state, whether an asteroid holds it,
// a link to the recipes that make it and the buildings that convert something
// into it; a click on any item opens its card.
export const ElementTable: FC = () => {
  const methods = useForm<IElementFilter>({
    defaultValues: { game: Game.BASE },
  });
  const game = useWatch({ control: methods.control, name: "game" });
  return (
    <FormProvider {...methods}>
      <Stack spacing={2}>
        <GameSwitch name="game" />
        <CraftingSection game={game}>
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
            <ElementRows />
          </Table>
        </CraftingSection>
      </Stack>
    </FormProvider>
  );
};
