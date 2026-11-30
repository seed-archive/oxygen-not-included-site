"use client";

import { useParams, usePathname } from "next/navigation";
import { useIntl } from "react-intl";
import { LanguageSwitcher } from "@seed-archive/ui/language-switcher";
import { SiteHeader } from "@seed-archive/ui/menu";

import {
  DEFAULT_LOCALE,
  isLocale,
  localePath,
  PUBLISHED,
  withoutLocale,
} from "@/lib/i18n/locales";
import { siteMenu } from "@/lib/menu";
import { BASE_PATH } from "@/lib/site";

// The archive's one header (D15), the shared package's: the portal's home in
// the page's language (another zone), this section's home and menu, the
// languages this page is in (D20), then the archive's account (D13).
export function ArchiveBar() {
  const intl = useIntl();
  const params = useParams<{ lang?: string }>();
  const lang = isLocale(params.lang) ? params.lang : DEFAULT_LOCALE;
  // The same page in each published language: every page of the section is
  // in all of them.
  const path = withoutLocale(usePathname());
  const translations = PUBLISHED.map((l) => ({
    lang: l,
    href: `${BASE_PATH}/${l}${path === "/" ? "" : path}`,
  }));

  return (
    <SiteHeader
      name={intl.formatMessage({ id: "archive.game" })}
      home={localePath(lang, "/")}
      portal={`/${lang}`}
      menu={siteMenu(intl, lang)}
      actions={<LanguageSwitcher current={lang} translations={translations} />}
    />
  );
}
