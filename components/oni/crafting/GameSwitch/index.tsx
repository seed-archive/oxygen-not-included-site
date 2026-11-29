"use client";

import type { FC } from "react";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { Controller, useFormContext } from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";

import { Game } from "@/lib/crafting";

const LABELS: Record<Game, string> = {
  [Game.BASE]: "pages.database.crafting.base",
  [Game.SPACED_OUT]: "pages.database.crafting.spacedOut",
};

export interface IGameSwitchProps {
  name: string;
}

// The base game or Spaced Out!: their recipes and buildings differ, so the
// reader picks the one he plays. A field of the page's form.
export const GameSwitch: FC<IGameSwitchProps> = ({ name }) => {
  const intl = useIntl();
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <ToggleButtonGroup
          exclusive
          size="small"
          value={field.value}
          aria-label={intl.formatMessage({
            id: "pages.database.crafting.game",
          })}
          onChange={(_, value: Game | null) => value && field.onChange(value)}
        >
          {Object.values(Game).map((game) => (
            <ToggleButton key={game} value={game}>
              <FormattedMessage id={LABELS[game]} />
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      )}
    />
  );
};
