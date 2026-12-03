import { describe, expect, it } from "vitest";
import type { MenuItem as SiteMenuItem } from "@seed-archive/ui/menu";

import { PUBLISHED } from "@/lib/i18n/locales";
import { serverIntl } from "@/lib/i18n/server";
import { MENU, siteMenu } from "@/lib/menu";

// Every entry of a menu, sections and pages.
const entries = (items: SiteMenuItem[]): SiteMenuItem[] =>
  items.flatMap((item) => [item, ...entries(item.children ?? [])]);

// A language the section has addresses in, other than the default one, so a
// link that forgets the language cannot pass (D20).
const LANG = "ru";

describe("the header's menu", () => {
  const menu = siteMenu(serverIntl(LANG), LANG);

  it("leads every section and page to its address in the page's language", () => {
    const hrefs = entries(menu).map((entry) => entry.href);
    const expected = MENU.flatMap((item) => [
      `/${LANG}${item.href}`,
      ...item.pages.map((page) => `/${LANG}${page.href}`),
    ]);
    expect(hrefs).toEqual(expected);
  });

  it("names every entry in words, never by its message id", () => {
    const intl = serverIntl(LANG);
    for (const entry of entries(menu)) {
      expect(entry.label in intl.messages).toBe(false);
    }
    expect(menu[0].label).toBe("Database");
  });

  it("gives every page a sentence the messages hold", () => {
    const intl = serverIntl(LANG);
    const pages = menu.flatMap((section) => section.children ?? []);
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
  const pages = siteMenu(intl, lang).flatMap(
    (section) => section.children ?? [],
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
