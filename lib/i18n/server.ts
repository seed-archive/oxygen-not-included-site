import { createIntl, createIntlCache } from "react-intl/server";
import { flattenMessages } from "@seed-archive/ui/localization";

import { MESSAGES, messagesLocale } from "@/lib/i18n";

// One cache for every page the server renders: formatters are built once a
// language.
const cache = createIntlCache();

// The messages of a server component in the page's language, formatted by
// react-intl's server `createIntl`, by the same keys the client uses (the
// shared site-code.md → Text in several languages).
export const serverIntl = (lang: string) => {
  const locale = messagesLocale(lang);
  return createIntl(
    {
      locale: lang,
      defaultLocale: locale,
      messages: flattenMessages(MESSAGES[locale]),
    },
    cache,
  );
};

// The messages a client provider gets, flat, in the page's language: each id
// that is one of `namespaces` or under one. The client never imports the
// catalogue: the root layout hands the shared `Providers` the namespaces every
// page reads, and a route whose client components read more wraps them in the
// shared `MessagesProvider` with its own.
export const clientMessages = (
  lang: string,
  namespaces: string[],
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(flattenMessages(MESSAGES[messagesLocale(lang)])).filter(
      ([id]) => namespaces.some((n) => id === n || id.startsWith(`${n}.`)),
    ),
  );

// What every page's client components read: the header, the footer and the
// shared package's own messages (`MESSAGE_KEYS`: `archive.*` and the 404 page).
export const SHARED_MESSAGES = ["archive", "pages.notFound"];
// What the map's client components read beyond it.
export const MAP_MESSAGES = ["pages.map"];
// What the crafting tables and the item card read beyond it.
export const CRAFTING_MESSAGES = ["pages.database.crafting"];

// A message as plain text.
export const serverFormat = (
  lang: string,
  id: string,
  values: Record<string, string | number> = {},
): string => serverIntl(lang).formatMessage({ id }, values);
