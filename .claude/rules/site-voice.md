---
paths:
  - "content/**"
  - "lib/i18n/**"
  - "app/**/page.tsx"
---

<!-- Repository rule. Source: .agents/rules/site-voice.md (rendered for every agent); edit the source, not this copy. -->

# Site text

The rules of text shared with the No Man's Sky site, with Oxygen Not Included's own where the games differ. The one question the
section answers is not set yet; it is the owner's, when the first pages are written.

## A page

- Every page has one `<h1>`. A menu label equals the `<h1>` of the page it opens.
- Each page opens with its question in bold, in the words a player types, and answers it in the same line. The sections
  back the answer up, biggest point first.
- A page's `<title>` is `<title> in Oxygen Not Included — Seed Archive`. The game's name stands once a page, in its `<title>`; the
  bold question and the headings do not repeat it (`docs/seo.md`).
- A full-screen tool (the map) keeps the shared header and drops the footer; it has a title, a description and a
  canonical address, stands in the sitemap, and is linked from at least two pages of the section (the shared
  `seed-archive/docs/seo.md`, "Header and footer").
- No number is typed into a text: numbers come from the data, so a recount moves them.
- Every claim is proven in the Oxygen Not Included generator's notes. A page states what is known and is silent on the rest: never
  "not researched yet". What only the game can answer stays in the generator's notes and off the page.
- A page gives the player's tip briefly; the mechanism and the data behind it stay in the generator's notes.

## Header and home page

The shared rules (the portal's D15 and `seed-archive/docs/seo.md`, the owner, 2026-11-16):

- The header menu has at most four items, each a visitor's question named the same in every game: Database (the coordinator, 2026-11-24, was Catalog), Guides,
  Tools, Quests — only the ones the section has. The map goes under Tools. More goes into their dropdowns. Below md
  (900 px) the whole menu is in the drawer. About is in the footer, never in the header.
- The home page links About once, inline in the home page's lead (as the No Man's Sky site has it), the anchor text
  as on the About page.

## Links

- A link stands inside a sentence, and its anchor text appears on the page it opens (its `<h1>`, lead, or title). No
  "See also" or "See more" rows.
- No page links to itself in its own text; the header and the footer are the only exception.
- No links to Reddit (they leak rank). External links only where a page cites a rule.

## Words

- **Seed** is the player's word and stays: a seed is what a player types to make a world.
- Never on the site: generator, code; sample sizes, counts of worlds, "none of N". A table note names what was
  measured, never how many.
- Terms as in the game or the community: biome names as the game shows them (Meadows, Black Forest, Swamp, Mountain,
  Plains, Mistlands, Ashlands, Deep North), the bosses' names (Eikthyr, The Elder, Bonemass, Moder, Yagluth, The Queen,
  Fader), Haldor, Hildir, the Bog Witch, Burial Chambers, Sunken Crypts.

When a rule changes, change it here; `docs/seo.md` keeps the semantic core and the review before a release.
