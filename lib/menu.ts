import type { IntlShape } from "react-intl";
import type { MenuItem as SiteMenuItem } from "@seed-archive/ui/menu";

import { localePath } from "@/lib/i18n/locales";

// The header's menu (D15: at most Database, Guides, Tools, Quests, named the
// same in every game): each item its index page and the pages under it, with
// the sentence its index gives each page. The sitemap, the trails and the
// index pages read it too. Paths are without the language; links add it (D20).
// A page may group pages of its own (the recipe tool's crafting and cooking);
// the header lists the group, the sitemap every page.
export type MenuPage = {
  href: string;
  id: string;
  line: string;
  pages?: MenuPage[];
};
export type MenuItem = {
  id: string;
  href: string;
  pages: MenuPage[];
};

// The menu in the shared package's shape, in the page's language: the header
// and every index page are built from it.
export const siteMenu = (intl: IntlShape, lang: string): SiteMenuItem[] =>
  MENU.map((item) => ({
    label: intl.formatMessage({ id: item.id }),
    href: localePath(lang, item.href),
    children: item.pages.map((page) => ({
      label: intl.formatMessage({ id: page.id }),
      href: localePath(lang, page.href),
      line: page.line,
    })),
  }));

export const MENU: MenuItem[] = [
  {
    id: "archive.database",
    href: "/database",
    pages: [
      {
        href: "/database/geysers",
        id: "archive.geysers",
        line: "pages.database.geysers",
      },
      {
        href: "/database/critters",
        id: "archive.critters",
        line: "pages.database.critters",
      },
      {
        href: "/database/plants",
        id: "archive.plants",
        line: "pages.database.plants",
      },
      {
        href: "/database/world-traits",
        id: "archive.worldTraits",
        line: "pages.database.worldTraits",
      },
      {
        href: "/database/buildings",
        id: "archive.buildings",
        line: "pages.database.buildings",
      },
      {
        href: "/database/elements",
        id: "archive.elements",
        line: "pages.database.elements",
      },
    ],
  },
  {
    id: "archive.guides",
    href: "/guides",
    pages: [
      {
        href: "/guides/first-cycles",
        id: "archive.firstCycles",
        line: "pages.guides.firstCycles",
      },
      {
        href: "/guides/geysers",
        id: "archive.geysersGuide",
        line: "pages.guides.geysers",
      },
      {
        href: "/guides/choosing-a-seed",
        id: "archive.choosingASeed",
        line: "pages.guides.choosingASeed",
      },
      {
        href: "/guides/asteroids",
        id: "archive.asteroids",
        line: "pages.guides.asteroids",
      },
      {
        href: "/guides/meteor-showers",
        id: "archive.meteorShowers",
        line: "pages.guides.meteorShowers",
      },
      {
        href: "/guides/spaced-out",
        id: "archive.spacedOut",
        line: "pages.guides.spacedOut",
      },
      {
        href: "/guides/world-mixing",
        id: "archive.worldMixing",
        line: "pages.guides.worldMixing",
      },
      {
        href: "/guides/frosty-planet-pack",
        id: "archive.frostyPlanetPack",
        line: "pages.guides.frostyPlanetPack",
      },
      {
        href: "/guides/bionic-booster-pack",
        id: "archive.bionicBoosterPack",
        line: "pages.guides.bionicBoosterPack",
      },
      {
        href: "/guides/prehistoric-planet-pack",
        id: "archive.prehistoricPlanetPack",
        line: "pages.guides.prehistoricPlanetPack",
      },
      {
        href: "/guides/aquatic-planet-pack",
        id: "archive.aquaticPlanetPack",
        line: "pages.guides.aquaticPlanetPack",
      },
    ],
  },
  {
    id: "archive.tools",
    href: "/tools",
    pages: [
      { href: "/tools/map", id: "archive.map", line: "pages.tools.map" },
      {
        href: "/tools/recipes",
        id: "archive.recipes",
        line: "pages.tools.recipes",
        pages: [
          {
            href: "/tools/recipes/crafting",
            id: "archive.craftingRecipes",
            line: "pages.tools.craftingRecipes",
          },
          {
            href: "/tools/recipes/cooking",
            id: "archive.cookingRecipes",
            line: "pages.tools.cookingRecipes",
          },
        ],
      },
    ],
  },
  {
    id: "archive.quests",
    href: "/quests",
    pages: [
      {
        href: "/quests/story-traits",
        id: "archive.storyTraits",
        line: "pages.quests.storyTraits",
      },
    ],
  },
];
