import { queryOptions, skipToken } from "@tanstack/react-query";
import { MapClient } from "@seed-archive/map/client";

import { decodePlaces, moduleUrl, TRAIT_NAMES } from "@/lib/oni/generator";

// What the map waits for from the Oxygen Not Included generator's WebAssembly
// worker, as TanStack Query reads it (the `react` rule → Server data): each
// answer keyed by every input, so a second visit of a seed reads the cache.
// The generator answers the same for the same inputs, so an answer never goes
// stale. A query whose inputs are not there yet (no client, no seed) waits.

// The generator's call for an asteroid's pictures: four numbers each, kind, x,
// y and orientation.
const SPRITES_CALL = "sprites";
// The generator's call for each asteroid's world traits.
const TRAITS_CALL = "traits";

// The worker, once it answers: one for the page's life, created on the first
// visit of the map.
export const clientQuery = () =>
  queryOptions({
    queryKey: ["map", "client"],
    queryFn: async () => {
      const client = new MapClient(moduleUrl());
      await client.worlds("");
      return client;
    },
    staleTime: Infinity,
    gcTime: Infinity,
  });

// A seed's asteroids, their kinds and bounds.
export const worldsQuery = (
  client: MapClient | undefined,
  seed: string | null,
) =>
  queryOptions({
    queryKey: ["map", "worlds", seed],
    queryFn: client && seed ? () => client.worlds(seed) : skipToken,
    staleTime: Infinity,
  });

// Where an asteroid's pictures stand.
export const spritesQuery = (
  client: MapClient | undefined,
  seed: string | null,
  world: number,
) =>
  queryOptions({
    queryKey: ["map", "sprites", seed, world],
    queryFn:
      client && seed
        ? () => client.call<Float32Array>(SPRITES_CALL, [seed, world])
        : skipToken,
    staleTime: Infinity,
  });

// An asteroid's places: its geysers and the devices it starts with.
export const placesQuery = (
  client: MapClient | undefined,
  seed: string | null,
  world: number,
) =>
  queryOptions({
    queryKey: ["map", "places", seed, world],
    queryFn:
      client && seed
        ? async () => decodePlaces(await client.places(seed, world))
        : skipToken,
    staleTime: Infinity,
  });

// Each asteroid's world traits by name: the generator answers, per asteroid,
// the count, then each trait's number.
export const traitsQuery = (client: MapClient | undefined, seed: string) =>
  queryOptions({
    queryKey: ["map", "traits", seed],
    queryFn: client
      ? async () => {
          const raw = await client.call<Uint16Array>(TRAITS_CALL, [seed]);
          const out: string[][] = [];
          for (let at = 0; at < raw.length; at += 1 + raw[at]) {
            out.push(
              [...raw.slice(at + 1, at + 1 + raw[at])].map(
                (k) => TRAIT_NAMES[k],
              ),
            );
          }
          return out;
        }
      : skipToken,
    staleTime: Infinity,
  });
