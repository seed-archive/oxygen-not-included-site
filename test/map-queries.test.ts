import { QueryClient, skipToken } from "@tanstack/react-query";
import { MapClient, type World } from "@seed-archive/map/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TRAIT_NAMES } from "@/lib/oni/generator";
import { placesQuery, traitsQuery, worldsQuery } from "@/lib/oni/queries";

// The map's answers from the generator's worker go through TanStack Query,
// keyed by every input (the `react` rule → Server data): a second visit of a
// seed reads the cache, and a different seed or asteroid asks again. The
// worker is the boundary: the browser's `Worker` is stubbed, the client real.

const SEED = "SNDST-A-0-0-0-0";
const OTHER_SEED = "V-SNDST-C-42-0-0-0";
const WORLDS: World[] = [{ kind: 0, x0: 0, y0: 0, x1: 256, y1: 384 }];
// Ten numbers a place (kind, x, y and seven of a geyser), one place.
const PLACES = new Float32Array([0, 10, 20, 0, 0, 0, 0, 0, 0, 0]);

class StubWorker {
  onmessage: ((event: MessageEvent) => void) | null = null;
  postMessage() {}
  terminate() {}
}

let client: MapClient;
let queries: QueryClient;

beforeEach(() => {
  vi.stubGlobal("Worker", StubWorker);
  client = new MapClient("/wasm/map.js", 1);
  queries = new QueryClient();
});

afterEach(() => {
  queries.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the map's queries", () => {
  it("reads a seed's asteroids from the cache on a second visit", async () => {
    const worlds = vi.spyOn(client, "worlds").mockResolvedValue(WORLDS);
    const first = await queries.fetchQuery(worldsQuery(client, SEED));
    const again = await queries.fetchQuery(worldsQuery(client, SEED));
    const other = await queries.fetchQuery(worldsQuery(client, OTHER_SEED));
    expect(first).toEqual(WORLDS);
    expect(again).toEqual(WORLDS);
    expect(other).toEqual(WORLDS);
    expect(worlds.mock.calls).toEqual([[SEED], [OTHER_SEED]]);
  });

  it("asks again for another asteroid of the same seed, and only once each", async () => {
    const places = vi.spyOn(client, "places").mockResolvedValue(PLACES);
    const first = await queries.fetchQuery(placesQuery(client, SEED, 0));
    await queries.fetchQuery(placesQuery(client, SEED, 1));
    await queries.fetchQuery(placesQuery(client, SEED, 0));
    expect(places.mock.calls).toEqual([
      [SEED, 0],
      [SEED, 1],
    ]);
    expect(first).toHaveLength(1);
    expect(first[0].x).toEqual(10);
  });

  it("waits while the worker or the seed is not there", () => {
    const noClient = worldsQuery(undefined, SEED);
    const noSeed = placesQuery(client, null, 0);
    expect(noClient.queryFn).toBe(skipToken);
    expect(noSeed.queryFn).toBe(skipToken);
  });

  it("names each asteroid's traits from the generator's numbers", async () => {
    // Two asteroids: the first with traits 0 and 1, the second with none.
    const raw = new Uint16Array([2, 0, 1, 0]);
    const call = vi.spyOn(client, "call").mockResolvedValue(raw);
    const traits = await queries.fetchQuery(traitsQuery(client, SEED));
    await queries.fetchQuery(traitsQuery(client, SEED));
    expect(traits).toEqual([[TRAIT_NAMES[0], TRAIT_NAMES[1]], []]);
    expect(call.mock.calls).toEqual([["traits", [SEED]]]);
  });
});
