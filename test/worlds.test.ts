import { describe, expect, it } from "vitest";

import { readPage } from "@/lib/content";
import { serverIntl } from "@/lib/i18n/server";
import { NO_KIND, WORLDS, worldsByKind } from "@/lib/oni/worlds";

const world = (id: string) => {
  const found = WORLDS.find((w) => w.id === id);
  if (!found) {
    throw new Error(`no world ${id}`);
  }
  return found;
};

// The asteroids guide: each kind of world, what it is made of and holds, from
// the game's files the Oxygen Not Included generator reads.
describe("the asteroids guide", () => {
  it("names every kind of world the data holds", () => {
    const intl = serverIntl("en");
    const unnamed = worldsByKind()
      .map(([kind]) => `pages.worlds.kinds.${kind}`)
      .filter((id) => !(id in intl.messages));
    expect(unnamed).toEqual([]);
  });

  it("lists an asteroid the game gives no kind", () => {
    // worlds/SandstoneDefault.yaml (Terra) has no nameTables.
    const other = worldsByKind().find(([kind]) => kind === NO_KIND);
    const names = other?.[1].map((w) => w.id) ?? [];
    expect(names).toContain("worlds/SandstoneDefault");
  });

  it("names no point of interest's furnishing as a find", () => {
    const decor = ["Light Fixture", "Lab Wall", "Gravitas Door", "Chandelier"];
    const found = WORLDS.flatMap((w) => [
      ...w.guaranteed,
      ...w.possible,
    ]).filter((f) => decor.includes(f));
    expect(found).toEqual([]);
  });

  it("sums a biome's counts over the world's subworlds", () => {
    // MediumRadioactiveVanillaWarpPlanet.yaml: med_Radioactive at least 3,
    // med_UraniumFields at least 1, med_FrozenUraniumFields at least 2.
    const warp = world("expansion1::worlds/MediumRadioactiveVanillaWarpPlanet");
    const radioactive = warp.biomes.find((b) => b.name === "Radioactive Biome");
    expect(radioactive?.min).toEqual(6);
    expect(radioactive?.max).toEqual(null);
  });

  it("marks a world a start only where a cluster starts", () => {
    expect(world("worlds/SandstoneDefault").start).toBe(true);
    // A warp target has a start subworld for the teleporter, but no cluster
    // starts on it.
    expect(
      world("expansion1::worlds/MediumRadioactiveVanillaWarpPlanet").start,
    ).toBe(false);
  });

  it("counts the geysers its template rules place", () => {
    // worlds/SandstoneDefault.yaml: five one-geyser rules that always place
    // (jungle steam, jungle methane or chlorine, hotmarsh steam and methane,
    // the ocean's salt water), and `geysers/generic` tried 12 times.
    const terra = world("worlds/SandstoneDefault");
    expect(terra.geysers).toEqual([5, 17]);
  });

  it("opens with its question", async () => {
    const page = await readPage("guides", "asteroids", "en");
    expect(page.html.startsWith("<p><strong>")).toBe(true);
  });
});
