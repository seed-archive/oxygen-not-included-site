"use client";

import { type FC, useEffect, useMemo } from "react";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Controller,
  FormProvider,
  useForm,
  useFormContext,
  useWatch,
} from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";

import { useOniCrafting } from "@/components/oni/crafting/context";
import { CraftingSection } from "@/components/oni/crafting/CraftingSection";
import { GameSwitch } from "@/components/oni/crafting/GameSwitch";
import { RecipeRows } from "@/components/oni/crafting/RecipeRows";
import {
  type CraftingData,
  craftingOf,
  Game,
  RecipePage,
} from "@/lib/crafting";

import { WantField } from "./want";

export interface IRecipeValues {
  game: Game;
  station: string;
  want: string | null;
}

export interface IRecipeBookProps {
  data: CraftingData;
  page: RecipePage;
}

// The station's recipes, those that make the wanted item when one is picked,
// and the address kept in step with the form: `?station=<slug>&want=<id>`.
const Recipes: FC<{ page: RecipePage }> = ({ page }) => {
  const intl = useIntl();
  const router = useRouter();
  const pathname = usePathname();
  const { crafting, book } = useOniCrafting();
  const { nameOf, stationSlug, stationsOf } = crafting;
  const { control, setValue } = useFormContext<IRecipeValues>();
  const [game, station, want] = useWatch({
    control,
    name: ["game", "station", "want"],
  });
  const stations = useMemo(
    () => stationsOf(page, game),
    [stationsOf, page, game],
  );
  const recipes = useMemo(
    () => book.recipes.filter((r) => r.at.includes(station)),
    [book, station],
  );
  const items = useMemo(
    () => [...new Set(recipes.flatMap((r) => r.out.map((o) => o.item)))],
    [recipes],
  );
  // A station the game lacks opens the first; an item the station does not
  // make is cleared.
  useEffect(() => {
    if (!stations.includes(station)) {
      setValue("station", stations[0]);
    } else if (want && !items.includes(want)) {
      setValue("want", null);
    }
  }, [stations, station, items, want, setValue]);
  useEffect(() => {
    const params = new URLSearchParams({ station: stationSlug(station) });
    if (want) {
      params.set("want", want);
    }
    router.replace(`${pathname}?${params}`, { scroll: false });
  }, [stationSlug, station, want, router, pathname]);
  const shown = want
    ? recipes.filter((r) => r.out.some((o) => o.item === want))
    : recipes;
  return (
    <Stack spacing={2}>
      <Stack
        direction="row"
        useFlexGap
        sx={{ flexWrap: "wrap", gap: 1, alignItems: "center" }}
      >
        <Controller
          name="station"
          control={control}
          render={({ field }) => (
            <TextField
              select
              size="small"
              label={intl.formatMessage({ id: "archive.crafting.station" })}
              value={stations.includes(field.value) ? field.value : ""}
              onChange={field.onChange}
              sx={{ minWidth: 220 }}
            >
              {stations.map((s) => (
                <MenuItem key={s} value={s}>
                  {nameOf(s)}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <WantField options={items} />
        <Button disabled={!want} onClick={() => setValue("want", null)}>
          <FormattedMessage id="archive.crafting.clear" />
        </Button>
      </Stack>
      <RecipeRows recipes={shown} />
    </Stack>
  );
};

// One page of the recipe tool (the portal's docs/crafting.md → The recipe
// tool): the game, then "Station" (the first by default), "What you want to
// make" and Clear, then the recipes as the site's table. The address starts
// it; an unknown station opens the first, an unknown item is ignored.
export const RecipeBook: FC<IRecipeBookProps> = ({ data, page }) => {
  const crafting = useMemo(() => craftingOf(data), [data]);
  const params = useSearchParams();
  const stations = crafting.stationsOf(page, Game.BASE);
  const slug = params.get("station");
  const station =
    stations.find((s) => crafting.stationSlug(s) === slug) ?? stations[0];
  const methods = useForm<IRecipeValues>({
    defaultValues: { game: Game.BASE, station, want: params.get("want") },
  });
  const game = useWatch({ control: methods.control, name: "game" });
  return (
    <FormProvider {...methods}>
      <Stack spacing={2}>
        <GameSwitch name="game" />
        <CraftingSection crafting={crafting} game={game}>
          <Recipes page={page} />
        </CraftingSection>
      </Stack>
    </FormProvider>
  );
};
