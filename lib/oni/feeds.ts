import {
  DESALINATOR,
  DUPLICANT_OXYGEN,
  ELECTROLYZER_OXYGEN,
  ELECTROLYZER_WATER,
  GAS_GENERATOR,
  HYDROGEN_GENERATOR,
  STEAM_TURBINE,
  WATER_SIEVE,
} from "@/lib/oni/constants";
import type { Geyser } from "@/lib/oni/generator";

// One line of a geyser's card: its message id and the numbers it names.
export type FeedLine = { id: string; values: Record<string, number> };

// The electrolyzers a flow of water runs and the duplicants their oxygen
// keeps breathing.
const oxygen = (water: number) => {
  const electrolyzers = water / ELECTROLYZER_WATER;
  return {
    electrolyzers,
    duplicants: (electrolyzers * ELECTROLYZER_OXYGEN) / DUPLICANT_OXYGEN,
  };
};

// What a geyser's average feeds, by its type (only types whose output a
// building takes as it is): hot water the electrolyzers, polluted water a water
// sieve's, salt water and brine a desalinator's, steam the steam turbines,
// natural gas and hydrogen their generators.
export function feeds(kind: string, g: Geyser): FeedLine[] {
  switch (kind) {
    case "hot_water":
      return [{ id: "pages.map.geyser.oxygen", values: oxygen(g.average) }];
    case "filthy_water":
    case "slush_water": {
      const sieves = g.average / WATER_SIEVE.input;
      return [
        {
          id: "pages.map.geyser.sieve",
          values: { sieves, ...oxygen(sieves * WATER_SIEVE.water) },
        },
      ];
    }
    case "salt_water":
    case "slush_salt_water": {
      const d =
        kind === "salt_water" ? DESALINATOR.saltWater : DESALINATOR.brine;
      const desalinators = g.average / d.input;
      return [
        {
          id: "pages.map.geyser.desalinator",
          values: {
            desalinators,
            water: desalinators * d.water,
            salt: desalinators * d.salt,
          },
        },
      ];
    }
    case "steam":
    case "hot_steam": {
      if (g.temperature < STEAM_TURBINE.minCelsius) {
        return [
          {
            id: "pages.map.geyser.turbineCool",
            values: { degrees: STEAM_TURBINE.minCelsius },
          },
        ];
      }
      const turbines = g.average / STEAM_TURBINE.steam;
      const share = Math.min(
        1,
        (g.temperature - STEAM_TURBINE.outputCelsius) /
          (STEAM_TURBINE.idealCelsius - STEAM_TURBINE.outputCelsius),
      );
      return [
        {
          id: "pages.map.geyser.turbines",
          values: { turbines, watts: turbines * STEAM_TURBINE.watts * share },
        },
      ];
    }
    case "methane":
    case "hot_hydrogen": {
      const generator = kind === "methane" ? GAS_GENERATOR : HYDROGEN_GENERATOR;
      const generators = g.average / generator.burn;
      return [
        {
          id: "pages.map.geyser.power",
          values: { generators, watts: generators * generator.watts },
        },
      ];
    }
    default:
      return [];
  }
}
