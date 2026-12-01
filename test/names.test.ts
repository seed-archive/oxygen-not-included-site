import { describe, expect, it } from "vitest";

import { readPage } from "@/lib/content";
import { ELEMENT_NAMES, GEYSER_NAMES } from "@/lib/oni/generator";
import generator from "@/lib/oni/generator.json";
import { ELEMENTS } from "@/lib/oni/palette";

// The geyser table and the map name geysers and elements as the game does,
// from the game's own tables, never from an id split into words.
describe("the game's names", () => {
  it.each([
    // An id whose words differ from the game's name.
    ["chlorine_gas_cool", "Cool Chlorine Gas Vent"],
    ["filthy_water", "Polluted Water Vent"],
  ])("names the geyser %s %s", (id, name) => {
    const actual = GEYSER_NAMES[id];
    expect(actual).toEqual(name);
  });

  it.each([
    ["DirtyWater", "Polluted Water"],
    ["OxyRock", "Oxylite"],
    ["Methane", "Natural Gas"],
  ])("names the element %s %s", (id, name) => {
    const actual = ELEMENT_NAMES[id];
    expect(actual).toEqual(name);
  });

  it("has a name for every geyser type and its element", () => {
    const unnamed = generator.geyserTypes.filter(
      (g) => !GEYSER_NAMES[g.id] || !ELEMENT_NAMES[g.element],
    );
    expect(unnamed).toEqual([]);
  });

  it("has a name for every element of the map", () => {
    const unnamed = ELEMENTS.filter((id) => !ELEMENT_NAMES[id]);
    expect(unnamed).toEqual([]);
  });

  it("names the story traits as the game does", async () => {
    const page = await readPage("quests", "story-traits", "en");
    // Names whose words differ from the stories' file names.
    for (const name of [
      "Ancient Specimen",
      "Printerceptor",
      "Biobot Builder",
    ]) {
      expect(page.html).toContain(name);
    }
    expect(page.html).not.toContain("{{");
  });
});
