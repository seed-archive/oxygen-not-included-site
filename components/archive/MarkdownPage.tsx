import type { ReactNode } from "react";
import type { Metadata } from "next";

import { Html, PageFrame } from "@/components/archive/PageFrame";
import { alternates } from "@/lib/alternates";
import { readPage } from "@/lib/content";
import type { MenuItem } from "@/lib/menu";

type Params = { params: Promise<{ lang: string }> };

// A page of a menu item whose text is Markdown in content/<lang>/: its
// metadata (the title, the lead as the description, its alternates in every
// language, D20) and its body in the page frame, with what `after` renders in
// the page's language below the text (a guide's lists from the game's data).
export function markdownPage(props: {
  section: MenuItem;
  slug: string;
  crumb: string;
  title: string;
  after?: (lang: string) => ReactNode;
}) {
  const { section, slug, crumb, title, after } = props;
  const href = `${section.href}/${slug}`;
  const read = (lang: string) => readPage(section.href.slice(1), slug, lang);

  async function generateMetadata({ params }: Params): Promise<Metadata> {
    const { lang } = await params;
    const { fact } = await read(lang);
    return { title, description: fact, alternates: alternates(lang, href) };
  }

  async function Page({ params }: Params) {
    const { lang } = await params;
    const page = await read(lang);
    return (
      <PageFrame lang={lang} section={section} crumb={crumb} title={page.title}>
        <Html html={page.html} />
        {after?.(lang)}
      </PageFrame>
    );
  }

  return { generateMetadata, Page };
}
