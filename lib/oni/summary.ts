import { GEYSER_ELEMENTS, type Place } from "@/lib/oni/generator";

// An asteroid's summary above the map (the Oxygen Not Included generator's
// docs/analytics.md, tables 1 and 2): its geysers ranked by average output,
// and the sum of those averages by the element they emit, largest first.
export type Summary = {
  geysers: { kind: string; average: number }[];
  elements: { element: string; average: number }[];
};

export function asteroidSummary(places: Place[]): Summary {
  const geysers = places
    .filter((p) => p.geyser && GEYSER_ELEMENTS[p.kind])
    .map((p) => ({ kind: p.kind, average: p.geyser!.average }))
    .sort((a, b) => b.average - a.average);
  const sums = new Map<string, number>();
  for (const g of geysers) {
    const element = GEYSER_ELEMENTS[g.kind];
    sums.set(element, (sums.get(element) ?? 0) + g.average);
  }
  const elements = [...sums]
    .map(([element, average]) => ({ element, average }))
    .sort((a, b) => b.average - a.average);
  return { geysers, elements };
}
