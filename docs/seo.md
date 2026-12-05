# Search: the semantic core and the links

What is the Oxygen Not Included section's own in search: its sections, menu, semantic core and link map. What every section of
Seed Archive shares is the portal's `docs/seo.md` (the `seo` rule points to it); read it first. The section lives at
`seedarchive.gg/oxygen-not-included/` (`BASE_PATH` in `lib/site.ts`); every path below is under that prefix.

## Sections

| Section              | Path                         | What it is                                                 |
| -------------------- | ---------------------------- | ---------------------------------------------------------- |
| Home                 | `/`                          | the section's start page (being built)                     |
| Tools                | `/tools`                     | the Tools menu item's index                                |
| Map                  | `/tools/map`                 | the world map of a seed, computed in the visitor's browser |
| Crafting recipes     | `/tools/crafting`            | every fabricator's recipes, by station                     |
| Cooking recipes      | `/tools/cooking`             | every Food-menu station's recipes, by station              |

`/tools/recipes` and `/tools/recipes/<crafting|cooking>`, and the older `/database/recipes`, answer 308 in one hop to
`/tools` and `/tools/<crafting|cooking>` (`next.config.ts`): a menu group has no page or address of its own.

A page's address names its menu item (`/guides/…`, `/tools/<tool>`, `/quests/…`), each with an index page and the
breadcrumb Home › item › page; catalog lists stay at `/<kind>` (the shared `docs/seo.md`, the owner, 2026-11-16). A
full-screen tool such as the map keeps only the header: no breadcrumb, no footer.

Until the section has its first real pages, every page is `noindex` (`app/layout.tsx`).
