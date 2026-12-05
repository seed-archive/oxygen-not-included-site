import type { MetadataRoute } from "next";

import { languages, pageUrl } from "@/lib/alternates";
import { PUBLISHED } from "@/lib/i18n/locales";
import { MENU, pagesOf } from "@/lib/menu";

// Every page in every language it is translated into, each with its
// alternates (D20). The pages are the home and the header's menu: each item's
// index and its pages (a group has no page of its own).
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    ...MENU.flatMap((item) => [item.href, ...pagesOf(item).map((p) => p.href)]),
  ];
  return paths.flatMap((path) =>
    PUBLISHED.map((lang) => ({
      url: pageUrl(lang, path),
      alternates: { languages: languages(path) },
    })),
  );
}
