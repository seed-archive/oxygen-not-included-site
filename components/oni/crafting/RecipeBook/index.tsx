"use client";

import { type FC, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Stack from "@mui/material/Stack";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useIntl } from "react-intl";
import { RecipeFinder } from "@seed-archive/ui/crafting";

import { ChipField } from "@/components/oni/crafting/ChipField";
import { GameSwitch } from "@/components/oni/crafting/GameSwitch";
import { useBook } from "@/components/oni/crafting/useBook";
import {
  choose,
  FABRICATORS,
  fabricatorMenu,
  FULL_DEPTH,
  Game,
  MENUS,
  nameOf,
  OTHER_MENU,
  SHEETS,
  SLOTS,
} from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

interface IRecipeFilter {
  game: Game;
  menu: string;
  station: string;
}

// Every fabricator's recipes, chosen by the game's build menu and then by the
// fabricator, and found by what you have and what you want; a click on an item
// opens its card and its tree, rounded to whole batches. The finder takes the
// chosen recipes only, so a tree crosses the fabricators of the chosen menu,
// and every fabricator when no menu is chosen. The address's `?result=<id>`
// is the item the search starts from.
export const RecipeBook: FC = () => {
  const intl = useIntl();
  const asked = useSearchParams().get("result");
  const methods = useForm<IRecipeFilter>({
    defaultValues: { game: Game.BASE, menu: "", station: "" },
  });
  const [game, menu, picked] = useWatch({
    control: methods.control,
    name: ["game", "menu", "station"],
  });
  const book = useBook(game);
  const stations = FABRICATORS.filter(
    (f) => !menu || fabricatorMenu(f) === menu,
  );
  // A fabricator of another menu than the one now chosen counts as none.
  const station = stations.includes(picked) ? picked : "";
  // The chosen fabricators' recipes; the items stay the whole book's.
  const shown = useMemo(
    () => ({
      items: book.items,
      recipes: book.recipes.filter((recipe) =>
        recipe.at.some((at) =>
          station ? at === station : stations.includes(at),
        ),
      ),
    }),
    [book, stations, station],
  );
  const label = (id: string) => intl.formatMessage({ id });
  return (
    <FormProvider {...methods}>
      <Stack spacing={2}>
        <GameSwitch name="game" />
        <ChipField
          name="menu"
          options={[
            { value: "", label: label("pages.database.crafting.allMenus") },
            ...MENUS.map((m) => ({
              value: m,
              label:
                m === OTHER_MENU
                  ? label("pages.database.crafting.other")
                  : nameOf(`menu:${m}`),
            })),
          ]}
        />
        <ChipField
          name="station"
          options={[
            {
              value: "",
              label: label("pages.database.crafting.allFabricators"),
            },
            ...stations.map((s) => ({ value: s, label: nameOf(s) })),
          ]}
        />
        {/* A new choice starts the search again on its recipes. */}
        <RecipeFinder
          key={`${game}:${menu}:${station}`}
          book={shown}
          sheets={SHEETS}
          basePath={BASE_PATH}
          slots={SLOTS}
          choose={choose}
          depth={FULL_DEPTH}
          batches
          values={asked ? { want: asked } : undefined}
        />
      </Stack>
    </FormProvider>
  );
};
