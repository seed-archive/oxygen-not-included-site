import { existsSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { serverIntl } from "@/lib/i18n/server";
import { clusterName, GEYSER_NAMES, KINDS, SEEDS } from "@/lib/oni/generator";
import {
  BIOMES,
  ELEMENTS,
  mapPalette,
  mapSprites,
  mapTextures,
  XRAY_CLASSES,
  xrayPalette,
} from "@/lib/oni/palette";
import spritesData from "@/lib/oni/sprites.json";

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
    // 0 is nothing (outside an asteroid), then every element, then the built
    // classes.
    expect(ELEMENTS.length).toBeGreaterThan(200);
    const palette = mapPalette();
    expect(palette.length).toEqual(256 * 4);
    expect(palette[ELEMENTS.length * 4 + 3]).toEqual(255);
    expect(Array.from(palette.slice(0, 4))).toEqual([0, 0, 0, 0]);
  });

  it("draws vacuum without a background as space", () => {
    // Vacuum shows its biome's background; space above the surface has none,
    // and must not show a light colour there (#58).
    const palette = mapPalette();
    const at = (ELEMENTS.indexOf("Vacuum") + 1) * 4;
    expect(Array.from(palette.slice(at, at + 4))).toEqual([
      0x14, 0x14, 0x1e, 255,
    ]);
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

  // Crude Oil and Chlorine carry a full-size texture in the game's materials,
  // yet a liquid and a gas are drawn by the fluid layers, never as a tile.
  it.each(["CrudeOil", "Petroleum", "Chlorine"])(
    "draws %s in its colour, not as a tile",
    (id) => {
      const { urls } = mapTextures();
      expect(urls[ELEMENTS.indexOf(id) + 1]).toEqual(null);
      expect(existsSync(`public/textures/${id}.png`)).toEqual(false);
    },
  );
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

  it("tints each liquid and gas as its own kind and leaves solids to their pictures", () => {
    const { fluids } = mapTextures();
    const alpha = (colours: number[], id: string) =>
      colours[(ELEMENTS.indexOf(id) + 1) * 4 + 3];
    // Water is a liquid, Oxygen a gas, Granite a solid (alpha 0: not this
    // fluid). Hydrogen and Naphtha carry alpha 0 in the game's substance
    // table, which the game never draws: they are tinted like any other.
    const cases: [string, boolean, boolean][] = [
      ["Water", true, false],
      ["Naphtha", true, false],
      ["Oxygen", false, true],
      ["Hydrogen", false, true],
      ["Granite", false, false],
    ];
    for (const [id, liquid, gas] of cases) {
      expect(alpha(fluids.liquid.colours, id) > 0).toEqual(liquid);
      expect(alpha(fluids.gas.colours, id) > 0).toEqual(gas);
    }
    expect(fluids.liquid.colours.length).toEqual(256 * 4);
  });

  it("gives magma the game's magma pattern and water none", () => {
    // The game's pattern enum: Magma is 1, the first layer; Water has none.
    const { fluids } = mapTextures();
    const index = (id: string) => ELEMENTS.indexOf(id) + 1;
    expect(fluids.liquid.patterns[index("Magma")]).toEqual(
      "/oxygen-not-included/textures/liquid/0.png",
    );
    expect(fluids.liquid.patterns[index("Water")]).toEqual(null);
    expect(existsSync("public/textures/liquid/0.png")).toEqual(true);
    expect(existsSync("public/textures/gas.png")).toEqual(true);
  });

  it("gives every liquid the game's shine, repeating at the material's tiling", () => {
    const { fluids } = mapTextures();
    const { shine } = fluids.liquid;
    expect(shine.url).toEqual("/oxygen-not-included/textures/liquid-shine.png");
    expect(existsSync("public/textures/liquid-shine.png")).toEqual(true);
    // The liquid material repeats every 5 cells and tiles its normal map
    // 0.4 × 0.6 times (the game's material, read by the generator).
    expect(shine.cells[0]).toBeCloseTo(12.5);
    expect(shine.cells[1]).toBeCloseTo(8.333, 2);
  });

  it("rounds liquids and gases from the generator's fill and pressure layers, as the game's shaders do", () => {
    const { fluids } = mapTextures();
    const { fill } = fluids.liquid;
    // Layers 4 and 5 of the generator's overlay; the edge is the game's
    // liquid material's: the 0.31 contour, 0.04 wide at ortho size 4 and 0.09
    // at 20, which a 1080 px tall view shows as 135 and 27 px a cell.
    expect(fill.layer).toEqual(4);
    expect(fluids.gas.pressureLayer).toEqual(5);
    expect(fill.start).toBeCloseTo(0.31);
    expect(fill.range[0]).toBeCloseTo(0.04);
    expect(fill.range[1]).toBeCloseTo(0.09);
    expect(fill.pixels).toEqual([135, 27]);
  });

  it("gives every kind of picture a box on the sheet, six zeros for one with none", () => {
    const { url, cellPixels, boxes, layers } = mapSprites();
    const { kinds, connected } = spritesData;
    expect(url).toEqual("/oxygen-not-included/textures/sprites.png");
    expect(existsSync("public/textures/sprites.png")).toEqual(true);
    expect(cellPixels).toEqual(32);
    // A box a kind, then 256 a connected kind (one a set of neighbours), and
    // a layer a box.
    const total = kinds.length + connected.length * 256;
    expect(boxes.length).toEqual(total * 6);
    expect(layers.length).toEqual(total);
    // A tile over the ground, a back wall behind the fluids.
    expect(layers[kinds.indexOf("TilePOI")]).toEqual(2);
    expect(layers[kinds.indexOf("ExteriorWall")]).toEqual(0);
    expect(layers[kinds.indexOf("Headquarters")]).toEqual(1);
    // The printing pod has its picture; a kind the generator could not draw
    // is skipped by the viewer through its zero width.
    const box = (id: string) =>
      boxes.slice(kinds.indexOf(id) * 6, kinds.indexOf(id) * 6 + 6);
    expect(box("Headquarters")[2]).toBeGreaterThan(0);
    const none = kinds.filter((_, i) => spritesData.boxes[i] === null);
    for (const id of none) {
      expect(box(id)).toEqual([0, 0, 0, 0, 0, 0]);
    }
  });

  it("puts a background behind every biome but space", () => {
    const { fluids } = mapTextures();
    const { urls, biomeLayer } = fluids.background;
    // One picture a map biome, read through the biome overlay layer.
    expect(urls.length).toEqual(BIOMES.length);
    expect(biomeLayer).toEqual(2);
    expect(urls[BIOMES.indexOf("Space")]).toEqual(null);
    const drawn = urls.filter((u): u is string => u !== null);
    for (const url of drawn) {
      expect(
        existsSync(url.replace("/oxygen-not-included/", "public/")),
      ).toEqual(true);
    }
    expect(urls[BIOMES.indexOf("Sandstone")]).not.toEqual(null);
  });

  it("offers the recorded clusters as examples", () => {
    expect(SEEDS).toContain("SNDST-A-0-0-0-0");
  });

  // Each pack's cluster as the game's cluster picker names it
  // (STRINGS.CLUSTER_NAMES): the Frosty pack's Ceres, the Prehistoric pack's
  // Relica, the Aquatic pack's Marinea, and a Spaced Out! cluster.
  it.each([
    ["CER-A-0-0-0-0", "Ceres"],
    ["PRE-A-0-0-0-0", "Relica"],
    ["AQU-A-1029392200-0-0-0", "Marinea"],
    ["V-SNDST-C-42-0-0-0", "Terra Cluster"],
  ])("offers %s, named %s", (seed, name) => {
    expect(SEEDS).toContain(seed);
    expect(clusterName(seed)).toEqual(name);
  });
});
