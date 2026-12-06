# Oxygen Not Included site

The Oxygen Not Included section of Seed Archive, to be served at https://seedarchive.gg/oxygen-not-included/
(`basePath` `/oxygen-not-included`, `lib/site.ts`). The Oxygen Not Included generator, a private repository, writes
its data here: `lib/oni/generator.json`, `lib/oni/crafting.json` and `public/wasm/`. How the games and the portal fit
together is the `architecture` rule; how to work here is `.claude/rules/` (shared) and `.agents/rules/` (this site's
own, synced into `.claude/rules/`).

## Parts

| Part | What it is |
|---|---|
| `app/[lang]` | every page under its language (`en` published): the home page, `database` (geysers, recipes, buildings, elements), `guides`, `quests`, `tools/map` |
| `components` | `archive` (the shared header, footer, page frame, section index), `providers` (theme, intl), `oni` (the map page over `@seed-archive/map`; `crafting`, the Database's recipe pages over `@seed-archive/ui/crafting`), `tools` |
| `lib` | `site.ts` (the section's prefix), `i18n` (messages and languages), `menu.ts` (the header's menu, the sitemap), `crafting.ts` (the generator's crafting book turned into the shared recipe shape), `content.ts` (Markdown pages), `oni` (the generator's data and the map's palette) |
| `content/<lang>` | the long texts, Markdown |
| `public/wasm` | the Oxygen Not Included generator built to WebAssembly (`map.js`, `map_bg.wasm`, generated) |
| `test` | Vitest |
| `docs` | `seo.md`: the section's semantic core and link map |

## Commands

Base branch: `dev` (`main` holds releases).

```bash
npm ci           # @seed-archive/* come from GitHub Packages: the token in ~/.npmrc
cp .env.sample .env.local   # every variable the code reads; fill the keys it names (test/env-sample.test.ts)
npm run dev      # the site on localhost:5030/oxygen-not-included
npm run lint
./node_modules/.bin/tsc --noEmit
npm test
npm run build
npm start        # the built site on localhost:5031/oxygen-not-included
```

## Gotchas

- `lib/oni/*.json` and `public/wasm/` are the generator's output: change them by running the generator, never by hand.
- Every address names its language; an address without one answers 308 to `/en/…` (`next.config.ts`).
