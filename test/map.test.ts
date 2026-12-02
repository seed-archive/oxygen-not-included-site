import { existsSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { serverIntl } from "@/lib/i18n/server";
import { GEYSER_NAMES, KINDS, SEEDS } from "@/lib/oni/generator";
import {
  ELEMENTS,
  mapPalette,
  mapTextures,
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

  it("gives every textured element its picture and repeat, and leaves vacuum and liquids flat", () => {
    const { urls, cells } = mapTextures();
    const index = (id: string) => ELEMENTS.indexOf(id) + 1;
    // Sandstone and Granite are solids the game textures; Water is a liquid.
    for (const id of ["SandStone", "Granite"]) {
      expect(urls[index(id)]).toEqual(
        `/oxygen-not-included/textures/${id}.png`,
      );
      expect(existsSync(`public/textures/${id}.png`)).toEqual(true);
      expect(cells[index(id)]).toBeGreaterThan(0);
    }
    expect(urls[0]).toEqual(null);
    expect(urls[index("Water")]).toEqual(null);
  });

  it("stacks only textured solids for the rounded edges", () => {
    const { masks, urls } = mapTextures();
    const index = (id: string) => ELEMENTS.indexOf(id) + 1;
    // Granite is a textured solid; Water is a liquid, drawn flat.
    expect(masks.order[index("Granite")]).toBeGreaterThanOrEqual(0);
    expect(masks.order[index("Water")]).toEqual(-1);
    expect(masks.order[0]).toEqual(-1);
    const stacked = masks.order.filter((o) => o >= 0).length;
    const textured = urls.filter((u) => u !== null).length;
    expect(stacked).toBeLessThanOrEqual(textured);
    // A box per biome, shape and slot: four numbers each.
    expect(masks.boxes.length % (16 * masks.slots * 4)).toEqual(0);
  });

  it("offers the recorded clusters as examples", () => {
    expect(SEEDS).toContain("SNDST-A-0-0-0-0");
  });
});
