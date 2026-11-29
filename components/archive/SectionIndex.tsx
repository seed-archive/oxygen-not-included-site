import type { ReactNode } from "react";
import Link from "next/link";
import Typography from "@mui/material/Typography";

import { PageFrame } from "@/components/archive/PageFrame";
import { localePath } from "@/lib/i18n/locales";
import { serverFormat, serverIntl } from "@/lib/i18n/server";
import type { MenuItem } from "@/lib/menu";

// A menu item's index in the page's language: every page of the section, each
// in one sentence, one message, whose <link> is the page's name (the shared
// site-code.md → Text in several languages).
export function SectionIndex(props: { lang: string; item: MenuItem }) {
  const { lang, item } = props;
  const intl = serverIntl(lang);
  return (
    <PageFrame lang={lang} section={item} title={serverFormat(lang, item.id)}>
      {item.pages.map((p) => (
        <Typography key={p.href} gutterBottom>
          {intl.formatMessage(
            { id: p.line },
            {
              link: (chunks: ReactNode[]) => (
                <Link href={localePath(lang, p.href)}>{chunks}</Link>
              ),
            },
          )}
        </Typography>
      ))}
    </PageFrame>
  );
}
