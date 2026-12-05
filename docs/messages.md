# Messages: the catalogue, the server and the browser

Every word a visitor reads is a react-intl message in `lib/i18n/<locale>.json` (`MESSAGES` in `lib/i18n/index.ts`,
by the address's language; `messagesLocale` falls back to the default language for one without messages). The
browser never gets the whole catalogue: the server formats what it renders, and each route hands its client
components only the messages they read.

## On the server

- A server component formats with `serverIntl(lang)` (`lib/i18n/server.ts`, react-intl's `createIntl`, one cache) or
  `serverFormat(lang, id, values)` for plain text. Pages, index pages, guides, tables and `PackContents` all do.

## In the browser

- `clientMessages(lang, namespaces)` (`lib/i18n/server.ts`) picks, on the server, the flat messages a client
  provider gets: each id that is one of `namespaces` or under one.
- The root layout (`app/[lang]/layout.tsx`) and `app/global-not-found.tsx` give `Providers`
  (`components/providers/providers.tsx`, the shared package's providers) the language and the messages every page
  reads, `clientMessages(lang, SHARED_MESSAGES)`: `archive.*` (the header, the footer and the shared package) and
  `pages.notFound.*` (the package's 404 page). `Providers` imports no message itself. Above them it provides the
  section's one `QueryClient` (`@tanstack/react-query`), created once at module level, for the server data the
  browser asks for.
- A route whose client components read more wraps them in the shared package's `MessagesProvider`
  (`@seed-archive/ui/localization`), which adds its namespaces below the root's intl, the language and options the
  root's, with `clientMessages(lang, <its namespaces>)`:
  - the map (`/tools/map`): `MAP_MESSAGES`, `pages.map.*`;
  - the crafting tables and the item card (`/tools/crafting`, `/tools/cooking`, `/database/buildings`,
    `/database/elements`): `CRAFTING_MESSAGES`, `pages.database.crafting.*`;
  - an index page (`IndexPage`): the `line` ids of its menu item's pages, which the shared `SectionIndex` formats.
- The messages are props, so they travel in the page's HTML: a route's own, a few KB.
- A new client component that reads a message outside its route's namespaces shows the message's id instead of
  its text: add the namespace to the route's list in `lib/i18n/server.ts`.

## Tests

`test/client-boundary.test.ts`:

- no client file imports `lib/i18n` (the catalogue);
- every message id a client file writes (a literal, or a template's fixed start) lies in its area's namespaces:
  `components/oni/crafting/` the shared and the crafting ones, the rest of `components/oni/` the shared and the
  map's, everything else the shared ones;
- the shared messages hold every key of the shared package the catalogue holds and no route's key;
- a route's messages hold its own namespace alone.
