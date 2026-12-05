import type { IntlShape } from "react-intl";
import type { MenuItem as SiteMenuItem } from "@seed-archive/ui/menu";

import { localePath } from "@/lib/i18n/locales";

// The header's menu (D15: at most Database, Guides, Tools, Quests, named the
// same in every game): each item its index page and the pages under it, with
// the sentence its index gives each page. The sitemap, the trails and the
// index pages read it too. Paths are without the language; links add it (D20).
// Groups (the portal's docs/seo.md): a group only divides its item's pages,
// with no page or address of its own, and only where they fall into kinds a
// player tells apart; then every page is in a group, at least two groups of at
// least two pages. The Database is one list.
export type MenuPage = {
  href: string;
  id: string;
  line: string;
};
export type MenuGroup = {
  id: string;
  pages: MenuPage[];
};
export type MenuItem = {
  id: string;
  href: string;
  pages?: MenuPage[];
  groups?: MenuGroup[];
};

// Every page of an item, its groups' in their order.
export const pagesOf = (item: MenuItem): MenuPage[] =>
  item.pages ?? item.groups!.flatMap((group) => group.pages);

// The menu in the shared package's shape, in the page's language: the header
// and every index page are built from it.
export const siteMenu = (intl: IntlShape, lang: string): SiteMenuItem[] => {
  const entry = (page: MenuPage): SiteMenuItem => ({
    label: intl.formatMessage({ id: page.id }),
    href: localePath(lang, page.href),
    line: page.line,
  });
  return MENU.map((item) => ({
    label: intl.formatMessage({ id: item.id }),
    href: localePath(lang, item.href),
    ...(item.pages ? { children: item.pages.map(entry) } : {}),
    ...(item.groups
      ? {
          groups: item.groups.map((group) => ({
            label: intl.formatMessage({ id: group.id }),
            children: group.pages.map(entry),
          })),
        }
      : {}),
  }));
};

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
    groups: [
      {
        id: "archive.groups.yourWorld",
        pages: [
          {
            href: "/guides/choosing-a-seed",
            id: "archive.choosingASeed",
            line: "pages.guides.choosingASeed",
          },
          {
            href: "/guides/first-cycles",
            id: "archive.firstCycles",
            line: "pages.guides.firstCycles",
          },
          {
            href: "/guides/asteroids",
            id: "archive.asteroids",
            line: "pages.guides.asteroids",
          },
          {
            href: "/guides/geysers",
            id: "archive.geysersGuide",
            line: "pages.guides.geysers",
          },
          {
            href: "/guides/meteor-showers",
            id: "archive.meteorShowers",
            line: "pages.guides.meteorShowers",
          },
        ],
      },
      {
        id: "archive.groups.packs",
        pages: [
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
    ],
  },
  {
    id: "archive.tools",
    href: "/tools",
    pages: [
      { href: "/tools/map", id: "archive.map", line: "pages.tools.map" },
      {
        href: "/tools/crafting",
        id: "archive.craftingRecipes",
        line: "pages.tools.craftingRecipes",
      },
      {
        href: "/tools/cooking",
        id: "archive.cookingRecipes",
        line: "pages.tools.cookingRecipes",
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
