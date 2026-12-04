"use client";

import type { FC } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { Controller, useFormContext } from "react-hook-form";
import { useIntl } from "react-intl";
import { SlotTile } from "@seed-archive/ui/slot-tile";

import { useOniCrafting } from "@/components/oni/crafting/context";
import { SHEETS } from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

import type { IRecipeValues } from "./index";

export interface IWantFieldProps {
  // The items the chosen station makes.
  options: string[];
}

// "What you want to make": one of the station's items, each with its picture.
export const WantField: FC<IWantFieldProps> = ({ options }) => {
  const intl = useIntl();
  const { book } = useOniCrafting();
  const { control } = useFormContext<IRecipeValues>();
  const name = (id: string) => book.items[id]?.name ?? id;
  return (
    <Controller
      name="want"
      control={control}
      render={({ field }) => (
        <Autocomplete
          options={options}
          value={
            field.value && options.includes(field.value) ? field.value : null
          }
          onChange={(_, value) => field.onChange(value)}
          getOptionLabel={name}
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
                  <span>{name(id)}</span>
                </Stack>
              </Box>
            );
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label={intl.formatMessage({ id: "archive.crafting.wantMake" })}
              size="small"
            />
          )}
          sx={{ flex: "1 1 240px", minWidth: 200 }}
        />
      )}
    />
  );
};
