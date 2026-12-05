import { renderToStaticMarkup } from "react-dom/server";
import { IntlProvider } from "react-intl";
import { describe, expect, it } from "vitest";
import { madeBy } from "@seed-archive/ui/crafting/book";
import { flattenMessages } from "@seed-archive/ui/localization";

import { OniCraftingContext } from "@/components/oni/crafting/context";
import { RecipeRows } from "@/components/oni/crafting/RecipeRows";
import { CONSTRUCTION, Game } from "@/lib/crafting";
import { MESSAGES } from "@/lib/i18n";
import { CRAFTING } from "@/lib/oni/crafting";

// The base game's book, as the Database's pages build it.
const book = CRAFTING.bookOf(Game.BASE, (path) => path, {
  [CONSTRUCTION]: "Construction",
});

// The recipes that make an item, drawn on the server as the page draws them.
const draw = (item: string) =>
  renderToStaticMarkup(
    <IntlProvider locale="en" messages={flattenMessages(MESSAGES.en)}>
      <OniCraftingContext.Provider
        value={{ book, game: Game.BASE, open: () => {} }}
      >
        <RecipeRows recipes={madeBy(book, item)} />
      </OniCraftingContext.Provider>
    </IntlProvider>,
  );

// The inside of each cell of a kind (`th` or `td`), tags left in. The styles
// Material UI writes inline on the server are dropped first.
const cells = (html: string, tag: "th" | "td") =>
  [
    ...html
      .replace(/<style[^>]*>.*?<\/style>/g, "")
      .matchAll(new RegExp(`<${tag}(?: [^>]*)?>(.*?)</${tag}>`, "g")),
  ].map((m) => m[1]);

describe("the site's recipe table", () => {
  // The Electrolyzer is built at "Construction"; the table names no station
  // before its result and draws no arrow.
  // The standard's table: "Item | Ingredients", no arrow, the station only as
  // a note under the item.
  it("draws Item and Ingredients as two columns, no arrow", () => {
    const html = draw("Electrolyzer");
    const heads = cells(html, "th");
    expect(heads).toEqual(["Item", "Ingredients"]);
    expect(html.includes("→")).toEqual(false);
  });

  // The Metal Refinery turns Galena into Lead and Sulfur: Lead is the item,
  // Sulfur its by-product on a second line after a "+", and the notes give
  // the station, the time and its power.
  it("puts a by-product under its item after a +, the notes under both", () => {
    const [item] = cells(draw("Lead").replace(/\n/g, ""), "td");
    const text = item.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
    const lead = text.indexOf("Lead");
    const plus = text.indexOf("+");
    const sulfur = text.indexOf("Sulfur");
    expect(lead >= 0 && lead < plus && plus < sulfur).toEqual(true);
    expect(text.includes("Metal Refinery · 40 s · 1200 W")).toEqual(true);
  });

  // A piece's count stands on the badge as the bare number, only above one
  // (the portal's docs/crafting.md → The item tile): the Dehydrator packs six
  // Dried Stuffed Berries (the game's name of DehydratedSalsa), the
  // Electrolyzer is one building.
  it.each([
    ["DehydratedSalsa", " 6 Dried Stuffed Berry "],
    ["Electrolyzer", " Electrolyzer "],
  ])("writes %s's line as '%s'", (item, written) => {
    const [cell] = cells(draw(item), "td");
    const [line] = [...cell.matchAll(/<button[^>]*>(.*?)<\/button>/g)].map(
      (m) => m[1].replace(/<[^>]*>/g, " ").replace(/\s+/g, " "),
    );
    expect(line).toEqual(written);
  });

  // The Microbe Musher makes a Mush Bar of Dirt and of Water or Mucin: each
  // item a line (a button) of its own in the second column, the two that may
  // stand for each other under one "one of". The mass stands on the tile's
  // badge, before the name, never after it (the owner, 2026-12-04).
  it("puts each ingredient on a line of its own, its mass on the badge", () => {
    const [result, ingredients] = cells(draw("MushBar"), "td");
    const lines = [
      ...ingredients.matchAll(/<button[^>]*>(.*?)<\/button>/g),
    ].map((m) => m[1].replace(/<[^>]*>/g, " ").replace(/\s+/g, " "));
    const oneOf = ingredients.match(/one of/g) ?? [];
    expect(result.includes("Mush Bar")).toEqual(true);
    expect(lines).toEqual([" 75 kg Dirt ", " 75 kg Water ", " 75 kg Mucin "]);
    expect(oneOf).toHaveLength(1);
  });
});
