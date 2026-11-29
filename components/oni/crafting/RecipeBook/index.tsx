"use client";

import type { FC } from "react";
import Stack from "@mui/material/Stack";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useIntl } from "react-intl";

import { ChipField } from "@/components/oni/crafting/ChipField";
import { CraftingSection } from "@/components/oni/crafting/CraftingSection";
import { GameSwitch } from "@/components/oni/crafting/GameSwitch";
import {
  FABRICATORS,
  fabricatorMenu,
  Game,
  MENUS,
  nameOf,
  OTHER_MENU,
} from "@/lib/crafting";

import { Finder } from "./finder";

interface IRecipeFilter {
  game: Game;
  menu: string;
  station: string;
}

// Every fabricator's recipes, chosen by the game's build menu and then by the
// fabricator, and found by what you have and what you want (`?want=`,
// `?have=` start the search); a click on an item opens its card and its whole
// tree, in whole crafts, across every fabricator.
export const RecipeBook: FC = () => {
  const intl = useIntl();
  const methods = useForm<IRecipeFilter>({
    defaultValues: { game: Game.BASE, menu: "", station: "" },
  });
  const [game, menu, picked] = useWatch({
    control: methods.control,
    name: ["game", "menu", "station"],
  });
  const stations = FABRICATORS.filter(
    (f) => !menu || fabricatorMenu(f) === menu,
  );
  // A fabricator of another menu than the one now chosen counts as none.
  const station = stations.includes(picked) ? picked : "";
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
        <CraftingSection game={game}>
          <Finder stations={station ? [station] : stations} />
        </CraftingSection>
      </Stack>
    </FormProvider>
  );
};
