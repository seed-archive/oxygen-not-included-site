// The seed field reads every setting table below in the browser (the map's
// `SeedSettings`), a part of the file the map computes with whole
// (`generator.ts`).
import generator from "./generator.json";

// What a seed's coordinate says, read as the game reads it: the cluster, the
// game settings, the story traits and the packs mixed in. The tables (each
// setting's range and levels, in the order the game counts them, and the
// game's English names) are written by the Oxygen Not Included generator.

type Level = { id: string; label: string; value: number };
type QualitySetting = {
  id: string;
  label: string;
  range: number;
  default: string | null;
  levels: Level[];
};
type MixingSetting = {
  id: string;
  kind: string;
  label: string;
  levels: string[];
};

const QUALITY: QualitySetting[] = generator.quality;
const MIXING: MixingSetting[] = generator.mixing;
const STORIES: string[] = generator.stories;
const STORY_NAMES: Record<string, string> = generator.names.stories;
const CLUSTERS: Record<string, { name: string; survival: number }> =
  generator.clusters;
const SURVIVAL: string[] = generator.survival;
// A story is a digit of this many values (0 off, 1 on), a mixing setting of
// this many (a pack 0 off, 1 on; a remix 0 disabled, 1 likely, 2 guaranteed).
const STORY_LEVELS = BigInt(generator.storyLevels);
const MIXING_RANGE = BigInt(generator.mixingRange);
// The setting a coordinate does not hold (range −1).
const NOT_CODED = -1;

// The coordinate: everything up to the fourth dash from the end is the
// cluster's prefix, then the seed, the settings code, the story code and the
// mixing code.
const COORDINATE = /^(.*)-(\d+)-([0-9A-Z]+)-([0-9A-Z]+)-([0-9A-Z]+)$/;
const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const BASE = BigInt(DIGITS.length);

// A code is base 36, its first character the least significant.
function base36(code: string): bigint {
  return [...code]
    .reverse()
    .reduce((acc, c) => acc * BASE + BigInt(DIGITS.indexOf(c)), 0n);
}

// The digits of a code for settings of the given ranges, the game reading
// them from the last setting back.
function digits(code: string, ranges: bigint[]): number[] {
  let value = base36(code);
  const out: number[] = Array(ranges.length).fill(0);
  for (let i = ranges.length - 1; i >= 0; i--) {
    out[i] = Number(value % ranges[i]);
    value /= ranges[i];
  }
  return out;
}

export type Setting = { label: string; level: string; isDefault: boolean };
export type SeedSettings = {
  cluster: string;
  survival: string;
  settings: Setting[];
  stories: string[];
  mixing: { label: string; level: string }[];
};

// Everything the coordinate says, or null when it is not a coordinate of a
// cluster the game has.
export function readCoordinate(coordinate: string): SeedSettings | null {
  const m = COORDINATE.exec(coordinate);
  if (!m || !CLUSTERS[m[1]]) {
    return null;
  }
  const [, prefix, , settingsCode, storyCode, mixingCode] = m;
  const coded = QUALITY.filter((s) => s.range !== NOT_CODED);
  const values = digits(
    settingsCode,
    coded.map((s) => BigInt(s.range)),
  );
  const settings = coded.map((s, i) => {
    // The first level of that value, as the game picks it.
    const level = s.levels.find((l) => l.value === values[i]) ?? s.levels[0];
    return {
      label: s.label,
      level: level.label,
      isDefault: level.id === s.default,
    };
  });
  const storyDigits = digits(
    storyCode,
    STORIES.map(() => STORY_LEVELS),
  );
  const mixingDigits = digits(
    mixingCode,
    MIXING.map(() => MIXING_RANGE),
  );
  const cluster = CLUSTERS[prefix];
  return {
    cluster: cluster.name,
    survival: SURVIVAL[cluster.survival],
    settings,
    stories: STORIES.filter((_, i) => storyDigits[i] > 0).map(
      (s) => STORY_NAMES[s] ?? s,
    ),
    mixing: MIXING.map((s, i) => ({
      label: s.label,
      level: s.levels[mixingDigits[i]] ?? s.levels[0],
    })).filter((_, i) => mixingDigits[i] > 0),
  };
}
