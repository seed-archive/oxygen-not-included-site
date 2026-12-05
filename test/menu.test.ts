import { describe, expect, it } from "vitest";
import type { MenuItem as SiteMenuItem } from "@seed-archive/ui/menu";

import { PUBLISHED } from "@/lib/i18n/locales";
import { serverIntl } from "@/lib/i18n/server";
import { MENU, pagesOf, siteMenu } from "@/lib/menu";

// Every entry of a menu, sections and pages, a group's pages in their place.
const entries = (items: SiteMenuItem[]): SiteMenuItem[] =>
  items.flatMap((item) => [
    item,
    ...entries([
      ...(item.children ?? []),
      ...(item.groups ?? []).flatMap((group) => group.children),
    ]),
  ]);

// The groups rule (the portal's docs/seo.md → Groups by meaning, all or none):
// a split item puts every page in a group, at least two groups of at least two
// pages; the Database and the Tools are one list, the Guides split into the
// world's guides and the packs'.
const GROUPS_MIN = 2;
const GROUP_PAGES_MIN = 2;
const GROUPED = ["archive.guides"];

describe("the menu's groups", () => {
  it.each(MENU.map((item) => [item.id, item] as const))(
    "%s: one plain list, or every page in groups of two or more",
    (id, item) => {
      const grouped = item.groups !== undefined;
      expect(grouped).toEqual(GROUPED.includes(id));
      expect(grouped && item.pages !== undefined).toEqual(false);
      if (grouped) {
        const sizes = item.groups!.map((group) => group.pages.length);
        expect(sizes.length).toBeGreaterThanOrEqual(GROUPS_MIN);
        expect(Math.min(...sizes)).toBeGreaterThanOrEqual(GROUP_PAGES_MIN);
      }
    },
  );

  it("gives a page's address no group segment", () => {
    for (const item of MENU) {
      for (const page of pagesOf(item)) {
        const rest = page.href.slice(item.href.length + 1);
        expect(page.href.startsWith(`${item.href}/`)).toEqual(true);
        expect(rest.includes("/")).toEqual(false);
      }
    }
  });
});

// A language the section has addresses in, other than the default one, so a
// link that forgets the language cannot pass (D20).
const LANG = "ru";

describe("the header's menu", () => {
  const menu = siteMenu(serverIntl(LANG), LANG);

  it("leads every section and page to its address in the page's language", () => {
    const hrefs = entries(menu).map((entry) => entry.href);
    const expected = MENU.flatMap((item) => [
      `/${LANG}${item.href}`,
      ...pagesOf(item).map((page) => `/${LANG}${page.href}`),
    ]);
    expect(hrefs).toEqual(expected);
  });

  it("names every entry in words, never by its message id", () => {
    const intl = serverIntl(LANG);
    const groups = menu.flatMap((item) => item.groups ?? []);
    for (const entry of [...entries(menu), ...groups]) {
      expect(entry.label in intl.messages).toBe(false);
    }
    expect(groups.map((group) => group.label)).toContain("Your world");
    expect(menu[0].label).toBe("Database");
  });

  it("gives every page a sentence the messages hold", () => {
    const intl = serverIntl(LANG);
    const pages = entries(menu).filter((entry) => entry.line !== undefined);
    expect(pages).toHaveLength(MENU.flatMap(pagesOf).length);
    for (const page of pages) {
      expect(page.line! in intl.messages).toBe(true);
    }
  });
});

// An index line (the portal's docs/seo.md → An index line, the owner,
// 2026-12-04): the page's name is the bold link above it, so its description
// stands alone: a capital first, no mark, question or colon, no more than a
// search snippet holds, and never the page's name again.
const LINE_MAX = 160;

describe.each(PUBLISHED)("every index line in %s", (lang) => {
  const intl = serverIntl(lang);
  const pages = entries(siteMenu(intl, lang)).filter(
    (entry) => entry.line !== undefined,
  );

  it.each(pages.map((page) => [page.label, page] as const))(
    "%s",
    (name, page) => {
      const line = intl.formatMessage({ id: page.line! });
      expect(line).toMatch(/^\p{Lu}/u);
      expect(line).not.toMatch(/[<>:?]/);
      expect(line.length).toBeLessThanOrEqual(LINE_MAX);
      expect(line.toLowerCase()).not.toContain(name.toLowerCase());
    },
  );
});
