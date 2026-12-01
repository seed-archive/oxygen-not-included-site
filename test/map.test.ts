import { describe, expect, it } from "vitest";

import { serverIntl } from "@/lib/i18n/server";
import { GEYSER_NAMES, KINDS, SEEDS } from "@/lib/oni/generator";
import {
  ELEMENTS,
  mapPalette,
  XRAY_CLASSES,
  xrayPalette,
} from "@/lib/oni/palette";

// The map of any seed: the page names everything the Oxygen Not Included
// generator's map can return.
describe("the map of any seed", () => {
  it("names every kind of place the map can mark", () => {
    const intl = serverIntl("en");
    const unnamed = KINDS.filter(
      (k) => !GEYSER_NAMES[k] && !(`pages.map.places.${k}` in intl.messages),
    );
    expect(unnamed).toEqual([]);
  });

  it("has a colour for every element and the built classes in one byte", () => {
    // 0 is vacuum, then every element, then the built classes.
    expect(ELEMENTS.length).toBeGreaterThan(200);
    const palette = mapPalette();
    expect(palette.length).toEqual(256 * 4);
    expect(palette[ELEMENTS.length * 4 + 3]).toEqual(255);
  });

  it("dims the rock under the x-ray and nothing else", () => {
    const plain = mapPalette();
    const xray = mapPalette(true);
    // Sand is solid, water is a liquid (the game's element table).
    const sand = (ELEMENTS.indexOf("Sand") + 1) * 4;
    const water = (ELEMENTS.indexOf("Water") + 1) * 4;
    expect(xray[sand]).toBeLessThan(plain[sand]);
    expect(xray[sand + 3]).toEqual(255);
    expect(xray.slice(water, water + 4)).toEqual(plain.slice(water, water + 4));
  });

  it("colours every x-ray class and leaves 0 transparent", () => {
    const palette = xrayPalette();
    expect(XRAY_CLASSES).toEqual(["place", "building", "structure"]);
    expect(palette[3]).toEqual(0);
    const alphas = XRAY_CLASSES.map((_, i) => palette[(i + 1) * 4 + 3]);
    expect(alphas).toEqual([255, 255, 255]);
  });

  it("names the x-ray switch", () => {
    const intl = serverIntl("en");
    expect("pages.map.xray" in intl.messages).toEqual(true);
  });

  it("offers the recorded clusters as examples", () => {
    expect(SEEDS).toContain("SNDST-A-0-0-0-0");
  });
});
