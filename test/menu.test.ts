import { describe, expect, it } from "vitest";
import type { MenuItem as SiteMenuItem } from "@seed-archive/ui/menu";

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
