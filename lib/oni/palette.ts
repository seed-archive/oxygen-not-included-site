import { BASE_PATH } from "@/lib/site";

// The map's look, drawn in the browser: it computes with these files whole
// (every edge box, sprite box and layer, every fluid and texture entry), so
// they are imported here rather than read on the server (the `react` rule →
// Server and client components). `sprites.json`'s `kinds` and `connected` are
// the one part the browser does not read, a few KB the generator's test reads.
import fluids from "./fluids.json";
import generator from "./generator.json";
import masks from "./masks.json";
import sprites from "./sprites.json";
import textures from "./textures.json";

// A built class the table lacks is grey.
const UNKNOWN: [number, number, number] = [128, 128, 128];

// Beyond the asteroid: space.
export const SPACE = "#14141e";
const SPACE_RGB = [0x14, 0x14, 0x1e];

export const BIOMES: string[] = generator.biomes;
export const STRUCTURES: string[] = generator.structures;
// The elements of the map's cells, in the tile's order, and each one's colour
// as the game's overlays draw it (its RGBA, read from the game's assets).
export const ELEMENTS: string[] = generator.elements;
const ELEMENT_COLOUR: number[][] = generator.colours;

// The colour of each built class: our own choice, greys and metals that stand
// out from every biome.
const STRUCTURE_COLOUR: Record<string, [number, number, number]> = {
  wall: [235, 235, 225],
  tile: [160, 160, 170],
  window: [150, 220, 240],
  door: [255, 200, 60],
  ladder: [200, 140, 70],
  wire: [255, 120, 40],
  pipe: [120, 200, 120],
};

// The x-ray layer's bytes from 1 on (overlay layer 1): the veil over solid
// rock, then the classes of buildings.
export const XRAY_CLASSES: string[] = generator.xray;
// The veil darkens the rock under it: black, this opaque (our own choice).
const VEIL_ALPHA = 180;
// Each class's colour: our own choice, bright against the veiled rock.
const XRAY_COLOUR: Record<string, [number, number, number, number]> = {
  veil: [0, 0, 0, VEIL_ALPHA],
  place: [255, 193, 7, 255],
  building: [255, 82, 82, 255],
  structure: [224, 224, 224, 255],
};

// The x-ray overlay's palette: 0 transparent, the veil, each class opaque.
export function xrayPalette(): Uint8ClampedArray {
  const p = new Uint8ClampedArray(256 * 4);
  XRAY_CLASSES.forEach((key, i) => {
    p.set(XRAY_COLOUR[key] ?? [...UNKNOWN, 255], (i + 1) * 4);
  });
  return p;
}

// Each element's tile texture as the game draws it (`public/textures/`, by
// the Oxygen Not Included generator) and the cells one repeat covers, one
// entry a palette index: null keeps the index's colour (vacuum, the liquids
// and gases, the built classes).
const TEXTURE_CELLS: (number | null)[] = textures.cells;

// A gas is drawn at this share of the game's gas alpha (our own choice): at
// the full alpha a gas reads as solid as a liquid, and Oxygen's blue cannot
// be told from Water's, while in the game a gas is a faint haze over the
// background.
const GAS_HAZE = 0.5;

// The overlay layers the Oxygen Not Included generator writes for the ground's
// edges: each cell's biome (plus one) and the shape variation of its
// bottom-left corner.
const BIOME_LAYER = 2;
const SLOT_LAYER = 3;
// The overlay layers the generator writes from the game's own fluid textures:
// how full each liquid cell is, and each gas cell's pressure.
const LIQUID_FILL_LAYER = 4;
const GAS_PRESSURE_LAYER = 5;

// The screen height the game's camera is taken at, in pixels (our own choice:
// the common 1080 p screen). The game's ortho size is half the cells its view
// shows top to bottom, so a cell spans this height / (2 · ortho size) pixels.
const GAME_VIEW_HEIGHT = 1080;

// The game's rounded edges where elements meet: the edge shapes' sheet, a box
// per biome, shape and variation, and each palette index's stacking order (a
// higher one draws over a lower; −1 for the flat indices). All written by the
// Oxygen Not Included generator from the game's own shapes.
function edgeMasks() {
  const order: number[] = Array(256).fill(-1);
  masks.substance.forEach((s, i) => {
    if (s !== null && TEXTURE_CELLS[i] !== null) {
      order[i + 1] = s;
    }
  });
  return {
    atlas: `${BASE_PATH}/textures/masks.png`,
    boxes: masks.boxes,
    slots: masks.slots,
    biomeLayer: BIOME_LAYER,
    slotLayer: SLOT_LAYER,
    order,
  };
}

// The game's look of what is not solid, all written by the Oxygen Not
// Included generator from the game's own materials: each biome's background
// picture behind every cell (`fluids.background`, a picture layer per map
// biome, null for space), each liquid's colour times its moving pattern and
// each gas's colour times the one gas picture, laid over at the game's
// opacities. Every picture repeats every `worldUVScale` (`liquidUVScale` for
// the liquid patterns) cells, as the game's materials do; the gas picture's
// repeat is our own choice, the same as the background's. Every liquid also
// shines along the ripples of the game's liquid normal map, which repeats
// every `liquidUVScale` cells divided by the material's tiling of it.
function fluidTextures() {
  const colours = {
    liquid: Array(256 * 4).fill(0),
    gas: Array(256 * 4).fill(0),
  };
  const patterns: (string | null)[] = Array(256).fill(null);
  fluids.elements.forEach((e, i) => {
    if (e !== null) {
      colours[e.liquid ? "liquid" : "gas"].splice((i + 1) * 4, 4, ...e.colour);
      if (e.pattern !== null) {
        patterns[i + 1] = `${BASE_PATH}/textures/liquid/${e.pattern}.png`;
      }
    }
  });
  return {
    background: {
      urls: fluids.background.map((l) =>
        l === null ? null : `${BASE_PATH}/textures/background/${l}.png`,
      ),
      cells: fluids.worldUVScale,
      biomeLayer: BIOME_LAYER,
    },
    liquid: {
      colours: colours.liquid,
      patterns,
      cells: fluids.liquidUVScale,
      opacity: fluids.liquidOpacity,
      // The game's liquid edge: a smoothed contour of each cell's fill, its
      // softness growing as the camera zooms out.
      fill: {
        layer: LIQUID_FILL_LAYER,
        start: fluids.liquidEdge.start,
        range: fluids.liquidEdge.range as [number, number],
        pixels: fluids.liquidEdge.orthoSize.map(
          (ortho) => GAME_VIEW_HEIGHT / (2 * ortho),
        ) as [number, number],
      },
      shine: {
        url: `${BASE_PATH}/textures/liquid-shine.png`,
        cells: [
          fluids.liquidUVScale / fluids.liquidShineScale[0],
          fluids.liquidUVScale / fluids.liquidShineScale[1],
        ] as [number, number],
      },
    },
    gas: {
      colours: colours.gas,
      detail: `${BASE_PATH}/textures/gas.png`,
      cells: fluids.worldUVScale,
      opacity: fluids.gasAlpha * GAS_HAZE,
      pressureLayer: GAS_PRESSURE_LAYER,
    },
  };
}

// Everything a world starts with in its game picture, on one sheet the
// Oxygen Not Included generator writes from the game's animations: a box a
// kind, six numbers (sheet x, y, width, height and the origin's pixel inside
// it), in the order of the generator's kinds, then the boxes of the tiles'
// and ladders' variants (one for each set of neighbours, which the generator
// picks). A box with no picture is six zeros, which the viewer skips. The
// pictures' places come from the generator for each asteroid.
export function mapSprites() {
  return {
    url: `${BASE_PATH}/textures/sprites.png`,
    cellPixels: sprites.cellPixels,
    boxes: sprites.boxes.flatMap((b) => b ?? [0, 0, 0, 0, 0, 0]),
    // Each box's layer: 0 a back wall (behind the liquids and gases), 1 a
    // building, 2 a tile (over the ground).
    layers: Uint8Array.from(sprites.layers),
  };
}

export function mapTextures() {
  const urls: (string | null)[] = Array(256).fill(null);
  const cells: number[] = Array(256).fill(0);
  TEXTURE_CELLS.forEach((c, i) => {
    if (c !== null) {
      urls[i + 1] = `${BASE_PATH}/textures/${ELEMENTS[i]}.png`;
      cells[i + 1] = c;
    }
  });
  return { urls, cells, masks: edgeMasks(), fluids: fluidTextures() };
}

// 256 RGBA entries for the tile's bytes: 0 is vacuum or space (transparent, so
// the background shows), n is element n − 1, then the built classes. Every
// entry is opaque: a canvas would zero the colour of a transparent pixel.
export function mapPalette(): Uint8ClampedArray {
  const p = new Uint8ClampedArray(256 * 4);
  ELEMENT_COLOUR.forEach(([r, g, b], i) => {
    p.set([r, g, b, 255], (i + 1) * 4);
  });
  // Vacuum shows its biome's background; where the biome has none (space
  // above the surface) the map draws its flat colour, which is space's.
  p.set([...SPACE_RGB, 255], (ELEMENTS.indexOf("Vacuum") + 1) * 4);
  STRUCTURES.forEach((key, i) => {
    p.set(
      [...(STRUCTURE_COLOUR[key] ?? UNKNOWN), 255],
      (ELEMENTS.length + 1 + i) * 4,
    );
  });
  return p;
}
