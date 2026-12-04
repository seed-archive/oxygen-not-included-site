import { describe, expect, it } from "vitest";

import { feeds } from "@/lib/oni/feeds";
import type { Geyser } from "@/lib/oni/generator";
import { serverIntl } from "@/lib/i18n/server";

// A geyser giving `average` kg/s at `temperature` °C; the rest of its rolls
// does not change what it feeds.
const geyser = (average: number, temperature: number): Geyser => ({
  average,
  temperature,
  emit: 0,
  erupt: 0,
  period: 0,
  active: 0,
  dormant: 0,
});

// What a geyser's card says it feeds (oxygen-not-included#63), from the game's
// own buildings: a steam turbine takes 2 kg/s from 125 °C and gives 850 W in
// full from 200 °C, in proportion above 95 °C; a water sieve turns 5 kg/s of
// polluted water into 5 of water; a desalinator 5 kg/s of salt water into 4.65
// of water and 0.35 of salt, 5 of brine into 3.5 and 1.5; an electrolyzer
// takes 1 kg/s of water for 0.888 of oxygen, 0.1 a duplicant.
describe("what a geyser feeds", () => {
  it.each([
    ["steam", 2, 110, "pages.map.geyser.turbineCool", { degrees: 125 }],
    [
      "hot_steam",
      4,
      500,
      "pages.map.geyser.turbines",
      { turbines: 2, watts: 1700 },
    ],
    [
      "steam",
      2,
      147.5,
      "pages.map.geyser.turbines",
      { turbines: 1, watts: 425 },
    ],
    [
      "filthy_water",
      5,
      30,
      "pages.map.geyser.sieve",
      { sieves: 1, electrolyzers: 5, duplicants: 44.4 },
    ],
    [
      "salt_water",
      10,
      95,
      "pages.map.geyser.desalinator",
      { desalinators: 2, water: 9.3, salt: 0.7 },
    ],
    [
      "slush_salt_water",
      5,
      -10,
      "pages.map.geyser.desalinator",
      { desalinators: 1, water: 3.5, salt: 1.5 },
    ],
  ])("%s at %s kg/s and %s °C", (kind, average, temperature, id, values) => {
    const [line] = feeds(kind, geyser(average, temperature));
    expect(line.id).toEqual(id);
    for (const [key, value] of Object.entries(values)) {
      expect(line.values[key]).toBeCloseTo(value, 1);
    }
  });

  it("feeds nothing for a geyser whose output no building takes as it is", () => {
    const lines = feeds("chlorine_gas", geyser(1, 60));
    expect(lines).toEqual([]);
  });

  it.each([
    "pages.map.geyser.turbines",
    "pages.map.geyser.turbineCool",
    "pages.map.geyser.sieve",
    "pages.map.geyser.desalinator",
  ])("names %s", (id) => {
    const intl = serverIntl("en");
    expect(id in intl.messages).toEqual(true);
  });
});
