import { describe, expect, it } from "vitest";

import { readCoordinate } from "@/lib/oni/coordinate";

// A destination the game itself showed (its Choose a Destination screen, build
// U60-764961): the cluster, survival chance, the stories on, the packs on.
const SHOWN = "SNDST-C-694921505-HIJYM31-V9-CKZRH4Y1";

describe("reading a coordinate as the game does", () => {
  it("names the cluster and its survival chance as the game's screen did", () => {
    const s = readCoordinate(SHOWN);
    expect(s?.cluster).toEqual("Terrania Cluster");
    expect(s?.survival).toEqual("Ideal");
  });

  it("turns on the five stories the screen ticked, not Ancient Specimen", () => {
    const s = readCoordinate(SHOWN);
    expect([...(s?.stories ?? [])].sort()).toEqual(
      [
        "Biobot Builder",
        "Critter Flux-O-Matic",
        "Mysterious Hermit",
        "Printerceptor",
        "Somnium Synthesizer",
      ].sort(),
    );
  });

  it("mixes in the four packs the screen ticked, with no remix", () => {
    const s = readCoordinate(SHOWN);
    expect(s?.mixing.map((m) => m.label).sort()).toEqual(
      [
        "The Aquatic Planet Pack",
        "The Bionic Booster Pack",
        "The Frosty Planet Pack",
        "The Prehistoric Planet Pack",
      ].sort(),
    );
  });

  it("reads the game settings code, the easier level of every list", () => {
    // HIJYM31 is 2396744009: every list setting at 1, the toggles at 0 (worked
    // by hand from the game's settings order, docs of the generator).
    const s = readCoordinate(SHOWN);
    const hunger = s?.settings.find((x) => x.label === "Hunger");
    expect(hunger?.level).toEqual("Fasting");
    const meteors = s?.settings.find((x) => x.label === "Meteor Showers");
    expect(meteors?.level).toEqual("Spring Showers");
    const packages = s?.settings.find((x) => x.label === "Care Packages");
    expect(packages?.isDefault).toEqual(true);
  });

  it("reads all defaults from zeros", () => {
    const s = readCoordinate("SNDST-A-0-0-0-0");
    expect(s?.settings.every((x) => x.isDefault)).toEqual(true);
    expect(s?.stories).toEqual([]);
    expect(s?.mixing).toEqual([]);
  });

  it("refuses what is not a coordinate of a cluster", () => {
    expect(readCoordinate("NOPE-A-1-0-0-0")).toEqual(null);
    expect(readCoordinate("SNDST-A-1-0-0")).toEqual(null);
  });
});
