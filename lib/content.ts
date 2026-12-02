import { readFile } from "node:fs/promises";
import path from "node:path";

import { marked } from "marked";

import { messagesLocale } from "@/lib/i18n";
import { TEXT_VALUES } from "@/lib/oni/constants";
import { STORY_NAMES } from "@/lib/oni/generator";
import { METEOR_TEXT } from "@/lib/oni/meteors";
import { BASE_PATH } from "@/lib/site";

// Long text lives in content/<locale>/<section>/<name>.md (site-code.md: long
// texts in Markdown), in the other games' way. The first line is the page's
// h1 (`# Title`), the next its bold question with the answer.

export type Page = { title: string; html: string; fact: string };

// The archive's own pages, served by the portal at the domain's root.
const ARCHIVE_PAGES = [
  "privacy",
  "terms",
  "release-notes",
  "credits",
  "support",
];
const ARCHIVE_PAGE = new RegExp(
  `href="\\/((?:${ARCHIVE_PAGES.join("|")})(?=["#?]))`,
  "g",
);

// A path written into the text, in the page's language (D20): a page of the
// portal gets the language (`/privacy` → `/en/privacy`), a link of this
// section the section's prefix and the language (Next.js prefixes only its
// own links), a picture only the prefix.
const withBase = (html: string, lang: string) =>
  html
    .replace(ARCHIVE_PAGE, `href="/${lang}/$1`)
    .replace(
      new RegExp(
        `href="\\/(?!\\/|${lang}\\/(?:${ARCHIVE_PAGES.join("|")})(?:["#?]))`,
        "g",
      ),
      `href="${BASE_PATH}/${lang}/`,
    )
    .replace(/src="\/(?!\/)/g, `src="${BASE_PATH}/`);

// A section heading gets an id from its words, so a page can link to it.
function anchorHeadings(html: string) {
  return html.replace(
    /<h([2-4])>(.*?)<\/h\1>/g,
    (_, level: string, inner: string) => {
      const id = inner
        .replace(/<[^>]+>/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      return `<h${level} id="${id}">${inner}</h${level}>`;
    },
  );
}

// A page in a language: its title (the h1), its body as HTML, and its fact,
// the meta description (the lead after the bold question, without the
// markup). The text is the language's own once translated, else English.
export async function readPage(
  section: string,
  slug: string,
  lang: string,
): Promise<Page> {
  const file = path.join(
    process.cwd(),
    "content",
    messagesLocale(lang),
    section,
    `${slug}.md`,
  );
  // A number of the text is `{{name}}`, filled from the game's values, so no
  // number is typed, and so is a story trait's name (`{{FossilHunt}}`), the
  // game's own; a name with no value stays visible, to be caught in review.
  const text = (await readFile(file, "utf8")).replace(
    /\{\{(\w+)\}\}/g,
    (hole, name: string) =>
      TEXT_VALUES[name] ?? METEOR_TEXT[name] ?? STORY_NAMES[name] ?? hole,
  );
  const [first, ...rest] = text.split("\n");
  const body = rest.join("\n");
  const lead = body.trim().split("\n")[0] ?? "";
  const fact = lead
    .replace(/\*\*[^*]*\*\*/, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .trim();
  return {
    title: first.replace(/^#\s*/, ""),
    html: withBase(anchorHeadings(await marked.parse(body)), lang),
    fact,
  };
}
