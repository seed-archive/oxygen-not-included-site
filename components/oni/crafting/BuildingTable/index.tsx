"use client";

import { type FC, useMemo } from "react";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { useParams } from "next/navigation";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { FormattedMessage } from "react-intl";
import { CraftingSection } from "@/components/oni/crafting/CraftingSection";
import { useBook } from "@/components/oni/crafting/useBook";
import { GameSwitch } from "@/components/oni/crafting/GameSwitch";
import { ItemPart } from "@/components/oni/crafting/ItemPart";
import {
  IngredientPart,
  RecipeRows,
} from "@/components/oni/crafting/RecipeRows";
import { sitePath } from "@/lib/site";
import {
  buildingRecipe,
  type CraftingData,
  craftingOf,
  Game,
  MENUS_IN_ORDER,
} from "@/lib/crafting";

interface IBuildingFilter {
  game: Game;
}

export interface IBuildingTableProps {
  data: CraftingData;
}

// Every building of the build menu, by its menu: what it is made of (its
// materials at "Construction"), what it converts every second, and its power;
// a fabricator links to its recipes on the recipes tool; a click on any item
// opens its card.
export const BuildingTable: FC<IBuildingTableProps> = ({ data }) => {
  const crafting = useMemo(() => craftingOf(data), [data]);
  const {
    BUILDINGS,
    convertersOf,
    FABRICATORS,
    inGameRow,
    nameOf,
    recipesPath,
  } = crafting;
  const methods = useForm<IBuildingFilter>({
    defaultValues: { game: Game.BASE },
  });
  const game = useWatch({ control: methods.control, name: "game" });
  const book = useBook(crafting, game);
  const { lang } = useParams<{ lang: string }>();
  const rows = useMemo(
    () =>
      BUILDINGS.filter((row) => inGameRow(game, row)).sort(
        (a, b) =>
          MENUS_IN_ORDER.indexOf(a[3] ?? "") -
            MENUS_IN_ORDER.indexOf(b[3] ?? "") ||
          nameOf(a[0]).localeCompare(nameOf(b[0])),
      ),
    [BUILDINGS, inGameRow, nameOf, game],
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
                  <FormattedMessage id="pages.database.crafting.menu" />
                </TableCell>
                <TableCell>
                  <FormattedMessage id="pages.database.crafting.materials" />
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
                    <TableCell>
                      <Stack spacing={0.5} sx={{ alignItems: "flex-start" }}>
                        <ItemPart item={id} />
                        {FABRICATORS.includes(id) ? (
                          <Link href={sitePath(lang, recipesPath(id))}>
                            <FormattedMessage id="pages.database.crafting.recipesLink" />
                          </Link>
                        ) : null}
                      </Stack>
                    </TableCell>
                    <TableCell>
                      {menu ? nameOf(`menu:${menu}`) : null}
                    </TableCell>
                    <TableCell>
                      <Stack spacing={0.5} sx={{ alignItems: "flex-start" }}>
                        {buildingRecipe(row).in.map((ingredient, at) => (
                          <IngredientPart key={at} ingredient={ingredient} />
                        ))}
                      </Stack>
                    </TableCell>
                    <TableCell>
                      {converters.length ? (
                        <RecipeRows recipes={converters} />
                      ) : null}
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
        </CraftingSection>
      </Stack>
    </FormProvider>
  );
};
