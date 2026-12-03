/**
 * A layer over the map, `size`² bytes as [`tile`] lays them out. Layer 1 is the x-ray of the buildings already on
 * the asteroid (`terrain::map::XRAY_*`): 1 a veil over solid rock, then each cell a placed building or entity covers
 * by its class, 0 elsewhere. Layer 2 is each cell's biome index plus one (as [`point`]'s), 0 outside. Layer 3 is
 * the ground masks' variation slot of each cell's bottom-left corner (`terrain::map::MapWorld::slot_at`). Layer 4
 * is each liquid cell's fill, 0 to 255 (255 under a liquid or a solid cell), 0 on every other cell. Layer 5 is each
 * gas cell's pressure share, 0 to 255, a liquid cell taking the share of the gas cell above it, 0 elsewhere. Every
 * other layer is empty.
 * @param {string} seed
 * @param {number} world
 * @param {number} layer
 * @param {number} x0
 * @param {number} y0
 * @param {number} step
 * @param {number} size
 * @returns {Uint8Array}
 */
export function overlay(seed, world, layer, x0, y0, step, size) {
  const val2 = +world;
  const val3 = +layer;
  const val4 = +x0;
  const val5 = +y0;
  const val6 = +step;
  const val7 = +size;
  const ptr0 = passStringToWasm0(
    seed,
    wasm.__wbindgen_malloc,
    wasm.__wbindgen_realloc,
  );
  const len0 = WASM_VECTOR_LEN;
  const ret = wasm.overlay(ptr0, len0, val2, val3, val4, val5, val6, val7);
  var v8 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
  wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
  return v8;
}

/**
 * Every place of the asteroid, ten numbers each: `kind, x, y` (`kind` indexes the kinds of places the page names),
 * then a geyser's long-term average (kg/s), its emission while erupting (kg/s), eruption length (s), eruption period
 * (s), active and dormant spells (cycles) and output temperature (°C); zeros for a place that is not a geyser.
 * @param {string} seed
 * @param {number} world
 * @returns {Float32Array}
 */
export function places(seed, world) {
  const val2 = +world;
  const ptr0 = passStringToWasm0(
    seed,
    wasm.__wbindgen_malloc,
    wasm.__wbindgen_realloc,
  );
  const len0 = WASM_VECTOR_LEN;
  const ret = wasm.places(ptr0, len0, val2);
  var v3 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
  wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
  return v3;
}

/**
 * What a click reads: `[element, biome, built]`: the element's palette index (0 outside), the
 * biome's index plus one (0 outside), and the built class's palette index (0 when nothing is built there).
 * @param {string} seed
 * @param {number} world
 * @param {number} x
 * @param {number} y
 * @returns {Float64Array}
 */
export function point(seed, world, x, y) {
  const val2 = +world;
  const val3 = +x;
  const val4 = +y;
  const ptr0 = passStringToWasm0(
    seed,
    wasm.__wbindgen_malloc,
    wasm.__wbindgen_realloc,
  );
  const len0 = WASM_VECTOR_LEN;
  const ret = wasm.point(ptr0, len0, val2, val3, val4);
  var v5 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
  wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
  return v5;
}

/**
 * Every picture the map draws on the asteroid, four numbers each: the prefab's index in the page's list of kinds
 * (`terrain::map::sprite_kinds`), the point in cells, y up, where its picture's origin goes (the bottom centre of
 * its anchor cell), and its orientation as the game numbers it (0 as drawn; 1, 2, 3 turned 90°, 180°, 270°
 * clockwise about the point half a cell above; 5 mirrored about the vertical line through the point; 6 mirrored
 * about the horizontal line half a cell above). Back to front.
 * @param {string} seed
 * @param {number} world
 * @returns {Float32Array}
 */
export function sprites(seed, world) {
  const val2 = +world;
  const ptr0 = passStringToWasm0(
    seed,
    wasm.__wbindgen_malloc,
    wasm.__wbindgen_realloc,
  );
  const len0 = WASM_VECTOR_LEN;
  const ret = wasm.sprites(ptr0, len0, val2);
  var v3 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
  wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
  return v3;
}

/**
 * The map itself, `size`² palette indices: the top-left pixel centred at (`x0`, `y0`), `step` cells a pixel, rows
 * going down. Index `n` is element `n − 1` of the element table (vacuum included), then the built classes; 0 is nothing,
 * outside the asteroid.
 * @param {string} seed
 * @param {number} world
 * @param {number} x0
 * @param {number} y0
 * @param {number} step
 * @param {number} size
 * @returns {Uint8Array}
 */
export function tile(seed, world, x0, y0, step, size) {
  const val2 = +world;
  const val3 = +x0;
  const val4 = +y0;
  const val5 = +step;
  const val6 = +size;
  const ptr0 = passStringToWasm0(
    seed,
    wasm.__wbindgen_malloc,
    wasm.__wbindgen_realloc,
  );
  const len0 = WASM_VECTOR_LEN;
  const ret = wasm.tile(ptr0, len0, val2, val3, val4, val5, val6);
  var v7 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
  wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
  return v7;
}

/**
 * Each asteroid's world traits, in `worlds()`' order: for each, the count, then each trait's index in the kinds of
 * traits the page names (every trait of the game by name, sorted); empty when the seed names no cluster.
 * @param {string} seed
 * @returns {Uint16Array}
 */
export function traits(seed) {
  const ptr0 = passStringToWasm0(
    seed,
    wasm.__wbindgen_malloc,
    wasm.__wbindgen_realloc,
  );
  const len0 = WASM_VECTOR_LEN;
  const ret = wasm.traits(ptr0, len0);
  var v2 = getArrayU16FromWasm0(ret[0], ret[1]).slice();
  wasm.__wbindgen_free(ret[0], ret[1] * 2, 2);
  return v2;
}

/**
 * The asteroids of a seed: five numbers each, `kind, x0, y0, x1, y1`, in cells; empty when the seed names no
 * cluster.
 * @param {string} seed
 * @returns {Float64Array}
 */
export function worlds(seed) {
  const ptr0 = passStringToWasm0(
    seed,
    wasm.__wbindgen_malloc,
    wasm.__wbindgen_realloc,
  );
  const len0 = WASM_VECTOR_LEN;
  const ret = wasm.worlds(ptr0, len0);
  var v2 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
  wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
  return v2;
}
function __wbg_get_imports() {
  const import0 = {
    __proto__: null,
    __wbindgen_init_externref_table: function () {
      const table = wasm.__wbindgen_externrefs;
      table.set(0, undefined);
      table.set(1024, undefined);
      table.set(1025, null);
      table.set(1026, true);
      table.set(1027, false);
    },
  };
  return {
    __proto__: null,
    "./map_bg.js": import0,
  };
}

function getArrayF32FromWasm0(ptr, len) {
  ptr = ptr >>> 0;
  return getFloat32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

function getArrayF64FromWasm0(ptr, len) {
  ptr = ptr >>> 0;
  return getFloat64ArrayMemory0().subarray(ptr / 8, ptr / 8 + len);
}

function getArrayU16FromWasm0(ptr, len) {
  ptr = ptr >>> 0;
  return getUint16ArrayMemory0().subarray(ptr / 2, ptr / 2 + len);
}

function getArrayU8FromWasm0(ptr, len) {
  ptr = ptr >>> 0;
  return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedFloat32ArrayMemory0 = null;
function getFloat32ArrayMemory0() {
  if (
    cachedFloat32ArrayMemory0 === null ||
    cachedFloat32ArrayMemory0.byteLength === 0
  ) {
    cachedFloat32ArrayMemory0 = new Float32Array(wasm.memory.buffer);
  }
  return cachedFloat32ArrayMemory0;
}

let cachedFloat64ArrayMemory0 = null;
function getFloat64ArrayMemory0() {
  if (
    cachedFloat64ArrayMemory0 === null ||
    cachedFloat64ArrayMemory0.byteLength === 0
  ) {
    cachedFloat64ArrayMemory0 = new Float64Array(wasm.memory.buffer);
  }
  return cachedFloat64ArrayMemory0;
}

let cachedUint16ArrayMemory0 = null;
function getUint16ArrayMemory0() {
  if (
    cachedUint16ArrayMemory0 === null ||
    cachedUint16ArrayMemory0.byteLength === 0
  ) {
    cachedUint16ArrayMemory0 = new Uint16Array(wasm.memory.buffer);
  }
  return cachedUint16ArrayMemory0;
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
  if (
    cachedUint8ArrayMemory0 === null ||
    cachedUint8ArrayMemory0.byteLength === 0
  ) {
    cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
  }
  return cachedUint8ArrayMemory0;
}

function passStringToWasm0(arg, malloc, realloc) {
  if (realloc === undefined) {
    const buf = cachedTextEncoder.encode(arg);
    const ptr = malloc(buf.length, 1) >>> 0;
    getUint8ArrayMemory0()
      .subarray(ptr, ptr + buf.length)
      .set(buf);
    WASM_VECTOR_LEN = buf.length;
    return ptr;
  }

  let len = arg.length;
  let ptr = malloc(len, 1) >>> 0;

  const mem = getUint8ArrayMemory0();

  let offset = 0;

  for (; offset < len; offset++) {
    const code = arg.charCodeAt(offset);
    if (code > 0x7f) break;
    mem[ptr + offset] = code;
  }
  if (offset !== len) {
    if (offset !== 0) {
      arg = arg.slice(offset);
    }
    ptr = realloc(ptr, len, (len = offset + arg.length * 3), 1) >>> 0;
    const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
    const ret = cachedTextEncoder.encodeInto(arg, view);

    offset += ret.written;
    ptr = realloc(ptr, len, offset, 1) >>> 0;
  }

  WASM_VECTOR_LEN = offset;
  return ptr;
}

const cachedTextEncoder = new TextEncoder();

if (!("encodeInto" in cachedTextEncoder)) {
  cachedTextEncoder.encodeInto = function (arg, view) {
    const buf = cachedTextEncoder.encode(arg);
    view.set(buf);
    return {
      read: arg.length,
      written: buf.length,
    };
  };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
  wasmInstance = instance;
  wasm = instance.exports;
  wasmModule = module;
  cachedFloat32ArrayMemory0 = null;
  cachedFloat64ArrayMemory0 = null;
  cachedUint16ArrayMemory0 = null;
  cachedUint8ArrayMemory0 = null;
  wasm.__wbindgen_start();
  return wasm;
}

async function __wbg_load(module, imports) {
  if (typeof Response === "function" && module instanceof Response) {
    if (!module.ok) {
      throw new Error(
        `failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`,
      );
    }

    if (typeof WebAssembly.instantiateStreaming === "function") {
      try {
        return await WebAssembly.instantiateStreaming(module, imports);
      } catch (e) {
        const validResponse = expectedResponseType(module.type);

        if (
          validResponse &&
          module.headers.get("Content-Type") !== "application/wasm"
        ) {
          console.warn(
            "`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",
            e,
          );
        } else {
          throw e;
        }
      }
    }

    const bytes = await module.arrayBuffer();
    return await WebAssembly.instantiate(bytes, imports);
  } else {
    const instance = await WebAssembly.instantiate(module, imports);

    if (instance instanceof WebAssembly.Instance) {
      return { instance, module };
    } else {
      return instance;
    }
  }

  function expectedResponseType(type) {
    switch (type) {
      case "basic":
      case "cors":
      case "default":
        return true;
    }
    return false;
  }
}

function initSync(module) {
  if (wasm !== undefined) return wasm;

  if (module !== undefined) {
    if (Object.getPrototypeOf(module) === Object.prototype) {
      ({ module } = module);
    } else {
      console.warn(
        "using deprecated parameters for `initSync()`; pass a single object instead",
      );
    }
  }

  const imports = __wbg_get_imports();
  if (!(module instanceof WebAssembly.Module)) {
    module = new WebAssembly.Module(module);
  }
  const instance = new WebAssembly.Instance(module, imports);
  return __wbg_finalize_init(instance, module);
}

let __wbg_init_promise;
async function __wbg_init(module_or_path) {
  if (wasm !== undefined) return wasm;
  if (__wbg_init_promise === undefined) {
    __wbg_init_promise = __wbg_init_once(module_or_path);
    __wbg_init_promise.catch(() => {
      __wbg_init_promise = undefined;
    });
  }
  return __wbg_init_promise;
}

async function __wbg_init_once(module_or_path) {
  if (module_or_path !== undefined) {
    if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
      ({ module_or_path } = module_or_path);
    } else {
      console.warn(
        "using deprecated parameters for the initialization function; pass a single object instead",
      );
    }
  }

  if (module_or_path === undefined) {
    module_or_path = new URL("map_bg.wasm", import.meta.url);
  }
  const imports = __wbg_get_imports();

  if (
    typeof module_or_path === "string" ||
    (typeof Request === "function" && module_or_path instanceof Request) ||
    (typeof URL === "function" && module_or_path instanceof URL)
  ) {
    module_or_path = fetch(module_or_path);
  }

  const { instance, module } = await __wbg_load(await module_or_path, imports);

  return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
