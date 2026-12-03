import { renderToStaticMarkup } from "react-dom/server";
import { IntlProvider } from "react-intl";
import { describe, expect, it } from "vitest";
import { madeBy } from "@seed-archive/ui/crafting";
import { flattenMessages } from "@seed-archive/ui/localization";

import { OniCraftingContext } from "@/components/oni/crafting/context";
import { matches } from "@/components/oni/crafting/RecipeBook/finder";
import { RecipeRows } from "@/components/oni/crafting/RecipeRows";
import { bookOf, CONSTRUCTION, Game } from "@/lib/crafting";
import { MESSAGES } from "@/lib/i18n";

// The base game's book, as the Database's pages build it.
const book = bookOf(Game.BASE, (path) => path, {
  [CONSTRUCTION]: "Construction",
});

// The recipes that make an item, drawn on the server as the page draws them.
const draw = (item: string) =>
  renderToStaticMarkup(
    <IntlProvider locale="en" messages={flattenMessages(MESSAGES.en)}>
      <OniCraftingContext.Provider
        value={{ book, open: () => {}, search: null, show: () => {} }}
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
  it("draws Result and Ingredients as two columns, no station, no arrow", () => {
    const html = draw("Electrolyzer");
    const heads = cells(html, "th");
    expect(heads).toEqual(["Result", "Ingredients"]);
    expect(html.includes("Construction")).toEqual(false);
    expect(html.includes("→")).toEqual(false);
  });

  // The Microbe Musher makes a Mush Bar of Dirt and of Water or Mucin: each
  // item a line (a button) of its own in the second column, the two that may
  // stand for each other under one "one of".
  it("puts each ingredient on a line of its own", () => {
    const [result, ingredients] = cells(draw("MushBar"), "td");
    const lines = [
      ...ingredients.matchAll(/<button[^>]*>(.*?)<\/button>/g),
    ].map((m) => m[1].replace(/<[^>]*>/g, " ").replace(/\s+/g, " "));
    const oneOf = ingredients.match(/one of/g) ?? [];
    expect(result.includes("Mush Bar")).toEqual(true);
    expect(lines).toEqual([" Dirt 75 kg ", " Water 75 kg ", " Mucin 75 kg "]);
    expect(oneOf).toHaveLength(1);
  });
});

describe("the recipe search", () => {
  // The Electrolyzer takes any Metal Ore: Copper Ore at hand fills that slot,
  // Granite does not.
  it.each([
    ["Cuprite", true],
    ["Granite", false],
  ])("with %s at hand finds the Electrolyzer: %s", (item, found) => {
    const [electrolyzer] = madeBy(book, "Electrolyzer");
    const matched = matches(book, electrolyzer, { have: [item], want: null });
    expect(matched).toEqual(found);
  });
});
