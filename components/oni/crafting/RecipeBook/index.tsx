"use client";

import { type FC, useEffect, useMemo } from "react";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import {
  Controller,
  FormProvider,
  useForm,
  useFormContext,
  useWatch,
} from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";
import type { Book } from "@seed-archive/ui/crafting";

import { CraftingSection } from "@/components/oni/crafting/CraftingSection";
import { GameSwitch } from "@/components/oni/crafting/GameSwitch";
import { RecipeRows } from "@/components/oni/crafting/RecipeRows";
import { Game, RecipePage } from "@/lib/crafting";
import type { Station } from "@/lib/oni/book";
import { stationQuery } from "@/lib/oni/recipes";

import { WantField } from "./want";

export interface IRecipeValues {
  game: Game;
  station: string;
  want: string | null;
}

export interface IRecipeBookProps {
  page: RecipePage;
  lang: string;
  // Each game's stations of the page, in the build menu's order.
  stations: Record<Game, Station[]>;
  // The base game's first station's slice: the first view, server-rendered.
  first: Book;
}

// The station picker, the wanted item and Clear over the station's recipes,
// those that make the wanted item when one is picked, and the address kept in
// step with the form: `?station=<slug>&want=<id>`.
const Recipes: FC<{ book: Book; stations: Station[] }> = ({
  book,
  stations,
}) => {
  const intl = useIntl();
  const router = useRouter();
  const pathname = usePathname();
  const { control, setValue } = useFormContext<IRecipeValues>();
  const [station, want] = useWatch({ control, name: ["station", "want"] });
  const items = useMemo(
    () => [...new Set(book.recipes.flatMap((r) => r.out.map((o) => o.item)))],
    [book],
  );
  // A station the game lacks opens the first; an item the station does not
  // make is cleared.
  useEffect(() => {
    if (!stations.some((s) => s.slug === station)) {
      setValue("station", stations[0].slug);
    } else if (want && !items.includes(want)) {
      setValue("want", null);
    }
  }, [stations, station, items, want, setValue]);
  useEffect(() => {
    const params = new URLSearchParams({ station });
    if (want) {
      params.set("want", want);
    }
    router.replace(`${pathname}?${params}`, { scroll: false });
  }, [station, want, router, pathname]);
  const shown = want
    ? book.recipes.filter((r) => r.out.some((o) => o.item === want))
    : book.recipes;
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
              value={
                stations.some((s) => s.slug === field.value) ? field.value : ""
              }
              onChange={field.onChange}
              sx={{ minWidth: 220 }}
            >
              {stations.map((s) => (
                <MenuItem key={s.slug} value={s.slug}>
                  {s.name}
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
// tool and The data): the game, then "Station" (the first by default), "What
// you want to make" and Clear, then the station's recipes as the site's
// table. The first view is the base game's first station, server-rendered;
// another station's recipes come from the recipe endpoint. The address's
// station and item are read in the browser, so the page stays static; an
// unknown station opens the first, an unknown item is ignored.
export const RecipeBook: FC<IRecipeBookProps> = ({
  page,
  lang,
  stations,
  first,
}) => {
  const firstSlug = stations[Game.BASE][0].slug;
  const methods = useForm<IRecipeValues>({
    defaultValues: { game: Game.BASE, station: firstSlug, want: null },
  });
  const { control, setValue } = methods;
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const station = params.get("station");
    const want = params.get("want");
    if (stations[Game.BASE].some((s) => s.slug === station)) {
      setValue("station", station!);
    }
    if (want) {
      setValue("want", want);
    }
  }, [stations, setValue]);
  const [game, picked] = useWatch({ control, name: ["game", "station"] });
  // The station asked for is one the game has: a game switch to a game
  // without the picked station asks for its first until `Recipes` moves the
  // form there.
  const station = stations[game].some((s) => s.slug === picked)
    ? picked
    : stations[game][0].slug;
  const { data: book = first } = useQuery({
    ...stationQuery(page, game, station, lang),
    initialData:
      game === Game.BASE && station === firstSlug ? first : undefined,
    placeholderData: keepPreviousData,
  });
  return (
    <FormProvider {...methods}>
      <Stack spacing={2}>
        <GameSwitch name="game" />
        <CraftingSection book={book} game={game}>
          <Recipes book={book} stations={stations[game]} />
        </CraftingSection>
      </Stack>
    </FormProvider>
  );
};
