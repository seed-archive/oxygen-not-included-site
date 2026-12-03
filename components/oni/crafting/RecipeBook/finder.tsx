"use client";

import { type FC, useEffect, useMemo, useState } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { Controller, useForm, useWatch, type Control } from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";
import type { Book, Recipe } from "@seed-archive/ui/crafting";
import { SlotTile } from "@seed-archive/ui/slot-tile";

import {
  type ISearch,
  useOniCrafting,
} from "@/components/oni/crafting/context";
import { RecipeRows } from "@/components/oni/crafting/RecipeRows";
import { SHEETS, SLOTS } from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

// How many recipes the list shows before a button shows the rest (our own
// choice).
const PAGE_ROWS = 60;

interface IFinderValues {
  have: (string | null)[];
  want: string | null;
}

const EMPTY: IFinderValues = {
  have: Array<string | null>(SLOTS).fill(null),
  want: null,
};

// The address's search: `?want=<item>` and `?have=<item>`, repeated for
// several.
function fromAddress(): ISearch | null {
  const params = new URLSearchParams(window.location.search);
  const want = params.get("want") ?? undefined;
  const have = params.getAll("have");
  return want || have.length ? { want, have } : null;
}

// Whether an item fills a recipe's slot: the slot's item itself, or a member
// of its group.
const fills = (book: Book, slot: string, item: string) =>
  slot === item || (book.items[slot]?.members ?? []).includes(item);

// Whether a recipe gives the item wanted and takes every item at hand, each
// in a slot of its own.
export function matches(book: Book, recipe: Recipe, values: IFinderValues) {
  if (values.want && !recipe.out.some((o) => o.item === values.want)) {
    return false;
  }
  const left = [...recipe.in];
  for (const item of values.have) {
    if (!item) {
      continue;
    }
    const at = left.findIndex((i) =>
      i.any.some((o) => fills(book, o.item, item)),
    );
    if (at < 0) {
      return false;
    }
    left.splice(at, 1);
  }
  return true;
}

const ItemField: FC<{
  name: `have.${number}` | "want";
  label: string;
  options: string[];
  control: Control<IFinderValues>;
}> = ({ name, label, options, control }) => {
  const { book } = useOniCrafting();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Autocomplete
          options={options}
          value={field.value ?? null}
          onChange={(_, value) => field.onChange(value)}
          getOptionLabel={(id) => book.items[id]?.name ?? id}
          renderOption={({ key, ...rest }, id) => {
            const icon = book.items[id]?.icon;
            const sheet = icon ? SHEETS[icon.sheet] : undefined;
            return (
              <Box component="li" key={key} {...rest}>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: "center" }}
                >
                  <SlotTile
                    tile={icon && sheet ? icon.tile : null}
                    sprite={sheet ?? { src: "", columns: 1 }}
                    basePath={BASE_PATH}
                  />
                  <span>{book.items[id]?.name ?? id}</span>
                </Stack>
              </Box>
            );
          }}
          renderInput={(params) => (
            <TextField {...params} label={label} size="small" />
          )}
          sx={{ flex: "1 1 200px", minWidth: 180 }}
        />
      )}
    />
  );
};

export interface IFinderProps {
  // The fabricators whose recipes the finder lists.
  stations: string[];
}

// The search over the chosen fabricators' recipes: what you have, what you
// want, then the matching recipes as the site's table. A card's buttons fill
// it; a card and its tree read the whole book.
export const Finder: FC<IFinderProps> = ({ stations }) => {
  const intl = useIntl();
  const { book, search } = useOniCrafting();
  const { control, reset } = useForm<IFinderValues>({
    defaultValues: EMPTY,
  });
  const [shown, setShown] = useState(PAGE_ROWS);
  // A card's buttons hand the search over; before any, the address starts it
  // (`?want=<item>`, `?have=<item>` repeated for several), read once the page
  // is in the browser.
  useEffect(() => {
    const next = search ?? fromAddress();
    if (next) {
      reset({
        ...EMPTY,
        want: next.want ?? null,
        have: EMPTY.have.map((_, at) => next.have?.[at] ?? null),
      });
    }
  }, [search, reset]);
  const [have, want] = useWatch({ control, name: ["have", "want"] });
  const values = { have, want };
  const recipes = useMemo(
    () => book.recipes.filter((r) => r.at.some((at) => stations.includes(at))),
    [book, stations],
  );
  const ingredients = useMemo(
    () =>
      [
        ...new Set(
          recipes.flatMap((r) =>
            r.in.flatMap((i) =>
              i.any.flatMap((o) => book.items[o.item]?.members ?? [o.item]),
            ),
          ),
        ),
      ].sort((a, b) =>
        (book.items[a]?.name ?? a).localeCompare(book.items[b]?.name ?? b),
      ),
    [book, recipes],
  );
  const results = useMemo(
    () =>
      [...new Set(recipes.flatMap((r) => r.out.map((o) => o.item)))].sort(
        (a, b) =>
          (book.items[a]?.name ?? a).localeCompare(book.items[b]?.name ?? b),
      ),
    [book, recipes],
  );
  const found = recipes.filter((r) => matches(book, r, values));
  return (
    <Stack spacing={2}>
      <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", gap: 1 }}>
        {EMPTY.have.map((_, at) => (
          <ItemField
            key={at}
            name={`have.${at}`}
            label={intl.formatMessage(
              { id: "archive.crafting.have" },
              { number: at + 1 },
            )}
            options={ingredients}
            control={control}
          />
        ))}
      </Stack>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <ItemField
          name="want"
          label={intl.formatMessage({ id: "archive.crafting.want" })}
          options={results}
          control={control}
        />
        <Button onClick={() => reset(EMPTY)}>
          <FormattedMessage id="archive.crafting.clear" />
        </Button>
      </Stack>
      <Typography variant="body2">
        <FormattedMessage
          id="archive.crafting.count"
          values={{ count: found.length }}
        />
      </Typography>
      {found.length ? <RecipeRows recipes={found.slice(0, shown)} /> : null}
      {found.length > shown ? (
        <Button onClick={() => setShown(shown + PAGE_ROWS)}>
          <FormattedMessage
            id="archive.crafting.showMore"
            values={{ count: Math.min(PAGE_ROWS, found.length - shown) }}
          />
        </Button>
      ) : null}
    </Stack>
  );
};
