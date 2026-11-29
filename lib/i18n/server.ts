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

// A message as plain text.
export const serverFormat = (
  lang: string,
  id: string,
  values: Record<string, string | number> = {},
): string => serverIntl(lang).formatMessage({ id }, values);

// Whether the messages hold a key.
export const hasMessage = (lang: string, id: string) =>
  id in serverIntl(lang).messages;
