import type { Metadata } from "next";

import { DEFAULT_LOCALE, PUBLISHED } from "@/lib/i18n/locales";
import { BASE_PATH } from "@/lib/site";

// The section's address: production's in NEXT_PUBLIC_BASE_URL, the local
// `next dev` port otherwise (architecture.md → Local ports).
export const SECTION_URL =
  process.env.NEXT_PUBLIC_BASE_URL ?? `http://localhost:5030${BASE_PATH}`;

// A page's address in a language, in full: hreflang and the sitemap name
// other languages' pages, which no relative address can reach.
export const pageUrl = (lang: string, path: string) =>
  `${SECTION_URL}/${lang}${path === "/" ? "" : path}`;

// A page's translations: every published language, and x-default the English
// page (D20).
export const languages = (path: string) => ({
  ...Object.fromEntries(PUBLISHED.map((l) => [l, pageUrl(l, path)])),
  "x-default": pageUrl(DEFAULT_LOCALE, path),
});

// A page's alternates (D20): the canonical is its own address in its own
// language, never the English page's.
export const alternates = (
  lang: string,
  path: string,
): Metadata["alternates"] => ({
  canonical: pageUrl(lang, path),
  languages: languages(path),
});
