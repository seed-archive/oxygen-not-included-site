"use client";

import { type FC, useMemo, useState } from "react";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { FormattedMessage } from "react-intl";
import { RecipeLine } from "@seed-archive/ui/crafting";

import { CraftingCard } from "@/components/oni/crafting/CraftingCard";
import { GameSwitch } from "@/components/oni/crafting/GameSwitch";
import { useBook } from "@/components/oni/crafting/useBook";
import {
  BUILDINGS,
  buildingRecipe,
  convertersOf,
  Game,
  inGameRow,
  MENUS_IN_ORDER,
  nameOf,
  SHEETS,
} from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

interface IBuildingFilter {
  game: Game;
}

// Every building of the build menu, by its menu: what it is made of (its
// recipe at "Construction"), what it converts every second, and its power; a
// click on any item opens its card.
export const BuildingTable: FC = () => {
  const methods = useForm<IBuildingFilter>({
    defaultValues: { game: Game.BASE },
  });
  const game = useWatch({ control: methods.control, name: "game" });
  const book = useBook(game);
  const [open, setOpen] = useState<string | null>(null);
  const rows = useMemo(
    () =>
      BUILDINGS.filter((row) => inGameRow(game, row)).sort(
        (a, b) =>
          MENUS_IN_ORDER.indexOf(a[3] ?? "") -
            MENUS_IN_ORDER.indexOf(b[3] ?? "") ||
          nameOf(a[0]).localeCompare(nameOf(b[0])),
      ),
    [game],
  );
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
                <FormattedMessage id="pages.database.crafting.menu" />
              </TableCell>
              <TableCell>
                <FormattedMessage id="pages.database.crafting.recipe" />
              </TableCell>
              <TableCell>
                <FormattedMessage id="pages.database.crafting.converter" />
              </TableCell>
              <TableCell>
                <FormattedMessage id="pages.database.crafting.power" />
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => {
              const [id, , , menu, , watts, generates] = row;
              const converters = convertersOf(id, game);
              return (
                <TableRow key={id} id={id}>
                  <TableCell>{nameOf(id)}</TableCell>
                  <TableCell>{menu ? nameOf(`menu:${menu}`) : null}</TableCell>
                  <TableCell>
                    <RecipeLine {...common} recipe={buildingRecipe(row)} />
                  </TableCell>
                  <TableCell>
                    <Stack spacing={1}>
                      {converters.map((recipe, at) => (
                        <RecipeLine key={at} {...common} recipe={recipe} />
                      ))}
                    </Stack>
                  </TableCell>
                  <TableCell>
                    {watts ? (
                      <FormattedMessage
                        id="pages.database.crafting.watts"
                        values={{ watts }}
                      />
                    ) : null}
                    {generates ? (
                      <FormattedMessage
                        id="pages.database.crafting.generates"
                        values={{ watts: generates }}
                      />
                    ) : null}
                  </TableCell>
                </TableRow>
              );
            })}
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
