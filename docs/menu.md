# The menu: header and index pages

The section's menu is written once, in `lib/menu.ts`, and every place that lists the section's pages reads it: the
header, the four index pages, the trails of the pages under them, and the sitemap.

## The data

- `MENU` holds the four menu items (Database, Guides, Tools, Quests; D15). Each item has its message id, its index
  path, and either its pages (`pages`) or its groups (`groups`), never both; `pagesOf(item)` gives every page of an
  item in order. Each page has its path, its message id, and `line`: the message id of its description on
  the index. The description stands alone under the page's name (the portal's `docs/seo.md` → An index line): it
  starts with a capital, holds no `<link>` or `<b>` mark, no question and no colon, is at most `LINE_MAX` characters,
  and does not repeat the page's name.
- **Groups** follow the portal's `docs/seo.md` (A group is a divider only; Groups by meaning, all or none). A group
  (`MenuGroup`: its label's message id under `archive.groups`, and its pages) only divides its item's pages in the
  header and on the index. It has no page, no step in a trail and no segment in an address: a page's address is its
  item's path and its own slug (`/guides/asteroids`). An item is split only where its pages fall into kinds a player
  tells apart, never by count; then every page is in a group, at least two groups of at least two pages.
  - Guides: Your world (Choosing a seed, First cycles, Asteroids, Geysers, Meteor showers: the world a seed gives, in
    any game) and Spaced Out! and the packs (Spaced Out!, World mixing, the four packs: what each content adds, read
    by the player who owns it).
  - Database (kinds of record), Tools (Map, Crafting recipes, Cooking recipes) and Quests (Story traits): one list.
- Paths are without the language (`/tools/map`). Links add it (D20).
- `siteMenu(intl, lang)` turns `MENU` into the shared package's `MenuItem` shape (`@seed-archive/ui/menu`):
  - each label is formatted in the page's language;
  - each `href` carries the language (`localePath`);
  - each page keeps its `line` id;
  - an item's pages go in `children`, its groups in `groups` (`MenuGroup` of `@seed-archive/ui/menu`).

  The client calls it with `useIntl()`, a server page with `serverIntl(lang)`. The header reads only `archive.*`
  messages; an index page gets its pages' `line` messages through `MessagesProvider` (`docs/messages.md`).
- A new page goes into `MENU` and nowhere else. Its label and its line are messages in `lib/i18n/<locale>.json`.

## The header

`components/archive/ArchiveBar` is the package's `SiteHeader`. It shows, in order:

- the portal's home in the page's language, `/<lang>`, a plain link to another zone;
- the section's home;
- the menu;
- the language switcher, with the same page in each published language;
- the signed-in visitor's picture, from the shared sign-in.

From 900 px up, a section's word in the header bar leads to its index, and the arrow beside it opens the section's
pages. Below 900 px the whole menu sits in a drawer. The package owns the look of both. The site gives only the
words, through the messages the package reads (its README, Messages).

Every page uses this header. The map page shows the header without the footer.

## Index pages

`components/archive/IndexPage` is the page at a menu item's path (`/database`, `/guides`, `/tools`, `/quests`). It
holds the header, the package's `SectionIndex`, and the footer. `SectionIndex` draws:

- the trail Home › item;
- the item's name as the `h1`;
- every page of the item: its name as a bold link on a line of its own, its description below in plain text; an
  item's groups as `h2` headings that link nowhere, each over its pages.

Each index page sets its own metadata and its alternates (`lib/alternates.ts`).

## Tests

`test/menu.test.ts` checks the following, in a language other than English:

- the Guides alone are split, every page in groups, at least two of at least two pages; every other item is one list;
- no page's address has a segment between its item's path and its slug;
- every entry of `siteMenu` leads to its address in the page's language, in the order of `MENU`;
- every label, a group's too, is a word, not a message id;
- every page's sentence exists in the messages;
- in every published language, every page's description follows the index line's rule above.
