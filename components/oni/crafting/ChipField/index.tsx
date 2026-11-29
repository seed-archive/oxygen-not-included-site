"use client";

import type { FC } from "react";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import { Controller, useFormContext } from "react-hook-form";

export interface IChipFieldProps {
  name: string;
  // The choices: a value and its label; the first is "every one" when its
  // value is "".
  options: { value: string; label: string }[];
}

// One choice of a row of chips, a field of the page's form.
export const ChipField: FC<IChipFieldProps> = ({ name, options }) => {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
          {options.map(({ value, label }) => (
            <Chip
              key={value}
              label={label}
              color={field.value === value ? "primary" : "default"}
              variant={field.value === value ? "filled" : "outlined"}
              onClick={() => field.onChange(value)}
            />
          ))}
        </Stack>
      )}
    />
  );
};
