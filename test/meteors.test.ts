import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { serverIntl } from "@/lib/i18n/server";
import { MENU, pagesOf } from "@/lib/menu";
import { TEXT_VALUES } from "@/lib/oni/constants";
import {
  COMETS,
  METEOR_TEXT,
  materialComets,
  meteorRows,
} from "@/lib/oni/meteors";

const GUIDE = "content/en/guides/meteor-showers.md";

// The meteor showers guide: every asteroid named, every number of its text
// filled from the game's data, every heading of its tables translated.
describe("the meteor showers guide", () => {
  it("names every asteroid by the game's name, never by its file", () => {
    const files = meteorRows()
      .flatMap((r) => r.worlds)
      .filter((w) => w.includes("worlds/"));
    expect(files).toEqual([]);
  });

  it("shows the base game's showers with the rock meteor", () => {
    const base = meteorRows().find((r) => r.worlds.includes("Terra"));
    expect(base?.comets).toContain(COMETS.RockComet.name);
  });

  it("fills every number of its text", () => {
    const text = readFileSync(GUIDE, "utf8");
    const holes = [...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]);
    const empty = holes.filter(
      (h) => METEOR_TEXT[h] === undefined && TEXT_VALUES[h] === undefined,
    );
    expect(empty).toEqual([]);
  });

  it("lands the rock meteor hotter than it falls (the game's comet code)", () => {
    const rock = COMETS.RockComet;
    expect(rock.landsC[0]).toBeGreaterThan(rock.fallingC[1]);
  });

  it("lists only meteors that bring material", () => {
    const creatures = materialComets().filter(([, c]) => !c.material);
    expect(creatures).toEqual([]);
  });

  it("stands in the guides' menu with its name", () => {
    const intl = serverIntl("en");
    const guides = pagesOf(MENU[1]).map((p) => p.href);
    expect(guides).toContain("/guides/meteor-showers");
    expect("archive.meteorShowers" in intl.messages).toEqual(true);
  });
});
