"use client";

import type { FC } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import ListItemText from "@mui/material/ListItemText";
import TextField from "@mui/material/TextField";
import { Controller, useForm } from "react-hook-form";
import { useIntl } from "react-intl";

import { clusterName, SEEDS } from "@/lib/oni/generator";

// A coordinate as the game writes it: the cluster's prefix (one or more parts),
// the seed, then the settings, story and mixing codes.
const COORDINATE = /^[A-Z0-9]+(-[A-Z0-9]+)*-\d+-[0-9A-Z]+-[0-9A-Z]+-[0-9A-Z]+$/;

export interface ISeedFieldProps {
  seed: string | null;
  onSeed: (seed: string) => void;
}

type Values = { seed: string };

// The map's seed: any coordinate the reader types (the recorded ones offered as
// examples, each with its cluster's name as the game shows it), sent when it
// reads as a coordinate.
export const SeedField: FC<ISeedFieldProps> = ({ seed, onSeed }) => {
  const intl = useIntl();
  const { control, handleSubmit } = useForm<Values>({
    values: { seed: seed ?? "" },
  });
  const submit = handleSubmit(({ seed: value }) =>
    onSeed(value.trim().toUpperCase()),
  );
  return (
    <form onSubmit={submit}>
      <Controller
        name="seed"
        control={control}
        rules={{
          validate: (v) =>
            COORDINATE.test(v.trim().toUpperCase()) || "pages.map.seedInvalid",
        }}
        render={({ field, fieldState: { error } }) => (
          <Autocomplete
            freeSolo
            options={SEEDS}
            renderOption={({ key, ...props }, option) => (
              <Box component="li" key={key} {...props}>
                <ListItemText
                  primary={option}
                  secondary={clusterName(option)}
                />
              </Box>
            )}
            inputValue={field.value}
            onInputChange={(_, v) => field.onChange(v)}
            onChange={(_, v) => {
              if (v) {
                field.onChange(v);
                void submit();
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label={intl.formatMessage({ id: "pages.map.seed" })}
                error={Boolean(error)}
                helperText={
                  error?.message
                    ? intl.formatMessage({ id: error.message })
                    : intl.formatMessage({ id: "pages.map.seedHint" })
                }
              />
            )}
          />
        )}
      />
    </form>
  );
};
