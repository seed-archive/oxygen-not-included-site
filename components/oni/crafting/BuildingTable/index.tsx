"use client";

import { type FC, useMemo } from "react";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { useQuery } from "@tanstack/react-query";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { FormattedMessage } from "react-intl";
import type { Book } from "@seed-archive/ui/crafting/book";

import { CraftingSection } from "@/components/oni/crafting/CraftingSection";
import { GameSwitch } from "@/components/oni/crafting/GameSwitch";
import { ItemPart } from "@/components/oni/crafting/ItemPart";
import {
  IngredientPart,
  RecipeRows,
} from "@/components/oni/crafting/RecipeRows";
import {
  CONSTRUCTION,
  Fact,
  Game,
  inGameOf,
  type RecipePage,
  recipeAddress,
} from "@/lib/crafting";
import { Table as Tables, tableQuery } from "@/lib/oni/recipes";
import { sitePath } from "@/lib/site";

interface IBuildingFilter {
  game: Game;
}

export interface IBuildingTableProps {
  lang: string;
  // The base game's rows, server-rendered: the first view.
  first: Book;
}

// Every building of the build menu, by its menu: what it is made of (its
// materials at "Construction"), what it converts every second, and its power;
// a fabricator links to its recipes on the recipes tool; a click on any item
// opens its card. The first view is the base game's rows; the first game
// switch asks for the whole table, which the browser filters by game.
export const BuildingTable: FC<IBuildingTableProps> = ({ lang, first }) => {
  const methods = useForm<IBuildingFilter>({
    defaultValues: { game: Game.BASE },
  });
  const game = useWatch({ control: methods.control, name: "game" });
  const { data: table } = useQuery({
    ...tableQuery(Tables.BUILDINGS, lang),
    enabled: game !== Game.BASE,
  });
  const book = useMemo<Book>(
    () => (table ? { ...table, recipes: inGameOf(table, game) } : first),
    [table, game, first],
  );
  const built = book.recipes.filter((r) => r.at[0] === CONSTRUCTION);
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
              {built.map((recipe) => {
                const id = recipe.out[0].item;
                const facts = book.items[id].facts ?? {};
                const converters = book.recipes.filter((r) => r.at[0] === id);
                const watts = facts[Fact.WATTS];
                const generates = facts[Fact.GENERATES];
                return (
                  <TableRow key={id} id={id}>
                    <TableCell>
                      <Stack spacing={0.5} sx={{ alignItems: "flex-start" }}>
                        <ItemPart item={id} />
                        {facts[Fact.SLUG] ? (
                          <Link
                            href={sitePath(
                              lang,
                              recipeAddress(
                                facts[Fact.PAGE] as RecipePage,
                                String(facts[Fact.SLUG]),
                              ),
                            )}
                          >
                            <FormattedMessage id="pages.database.crafting.recipesLink" />
                          </Link>
                        ) : null}
                      </Stack>
                    </TableCell>
                    <TableCell>{facts[Fact.MENU] ?? null}</TableCell>
                    <TableCell>
                      <Stack spacing={0.5} sx={{ alignItems: "flex-start" }}>
                        {recipe.in.map((ingredient, at) => (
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
                          values={{ watts: Number(watts) }}
                        />
                      ) : null}
                      {generates ? (
                        <FormattedMessage
                          id="pages.database.crafting.generates"
                          values={{ watts: Number(generates) }}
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
