import { describe, expect, it } from "vitest";

import type { Geyser, Place } from "@/lib/oni/generator";
import { asteroidSummary } from "@/lib/oni/summary";

// A geyser of `kind` giving `average` kg/s; its other rolls do not count here.
const geyser = (kind: string, average: number): Place => ({
  kind,
  x: 0,
  y: 0,
  geyser: {
    average,
    emit: 0,
    erupt: 0,
    period: 0,
    active: 0,
    dormant: 0,
    temperature: 0,
  } satisfies Geyser,
});

// Two Water Geysers (hot water), a Cool Steam Vent, a Salt Water Geyser and a
// device with no geyser (the printing pod): the summary ranks the four
// geysers by average and sums the two that give water.
const PLACES: Place[] = [
  geyser("hot_water", 0.5),
  geyser("steam", 1.2),
  { kind: "Headquarters", x: 0, y: 0 },
  geyser("salt_water", 3),
  geyser("hot_water", 2),
];

describe("an asteroid's summary", () => {
  it("ranks its geysers by average output", () => {
    const { geysers } = asteroidSummary(PLACES);
    expect(geysers.map((g) => [g.kind, g.average])).toEqual([
      ["salt_water", 3],
      ["hot_water", 2],
      ["steam", 1.2],
      ["hot_water", 0.5],
    ]);
  });

  it("sums the averages by element, largest first", () => {
    const { elements } = asteroidSummary(PLACES);
    expect(elements.map((e) => [e.element, e.average])).toEqual([
      ["SaltWater", 3],
      ["Water", 2.5],
      ["Steam", 1.2],
    ]);
  });

  it("is empty for an asteroid without geysers", () => {
    const summary = asteroidSummary([{ kind: "Headquarters", x: 0, y: 0 }]);
    expect(summary).toEqual({ geysers: [], elements: [] });
  });
});
