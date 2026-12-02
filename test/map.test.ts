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

  it("veils the rock half-through and draws every building class opaque", () => {
    const palette = xrayPalette();
    expect(XRAY_CLASSES).toEqual(["veil", "place", "building", "structure"]);
    // 0 is transparent: liquids, gases and vacuum show as they are.
    expect(palette[3]).toEqual(0);
    const alphas = XRAY_CLASSES.map((_, i) => palette[(i + 1) * 4 + 3]);
    expect(alphas[0]).toBeGreaterThan(0);
    expect(alphas[0]).toBeLessThan(255);
    expect(alphas.slice(1)).toEqual([255, 255, 255]);
  });

  it.each(["pages.map.xrayShow", "pages.map.xrayHide"])(
    "names the x-ray switch: %s",
    (id) => {
      const intl = serverIntl("en");
      expect(id in intl.messages).toEqual(true);
    },
  );

  it("offers the recorded clusters as examples", () => {
    expect(SEEDS).toContain("SNDST-A-0-0-0-0");
  });
});
