// The header's menu (D15: at most Database, Guides, Tools, Quests, named the
// same in every game): each item its index page, the dropdown's link to that
// index (one whole message, never built from the item's name), and the pages
// in its dropdown, with the sentence its index gives each page. The sitemap
// and the index pages read it too. Paths are without the language; links add
// it (D20).
export type MenuPage = { href: string; id: string; line: string };
export type MenuItem = {
  id: string;
  href: string;
  all: string;
  pages: MenuPage[];
};

export const MENU: MenuItem[] = [
  {
    id: "archive.database",
    href: "/database",
    all: "archive.allDatabase",
    pages: [
      {
        href: "/database/geysers",
        id: "archive.geysers",
        line: "pages.database.geysers",
      },
      {
        href: "/database/recipes",
        id: "archive.recipes",
        line: "pages.database.recipes",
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
    all: "archive.allGuides",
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
    ],
  },
  {
    id: "archive.tools",
    href: "/tools",
    all: "archive.allTools",
    pages: [{ href: "/tools/map", id: "archive.map", line: "pages.tools.map" }],
  },
  {
    id: "archive.quests",
    href: "/quests",
    all: "archive.allQuests",
    pages: [
      {
        href: "/quests/story-traits",
        id: "archive.storyTraits",
        line: "pages.quests.storyTraits",
      },
    ],
  },
];
