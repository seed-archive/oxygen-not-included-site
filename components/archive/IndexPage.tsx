import Container from "@mui/material/Container";
import { MessagesProvider } from "@seed-archive/ui/localization";
import { SectionIndex } from "@seed-archive/ui/menu";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { localePath } from "@/lib/i18n/locales";
import { clientMessages, serverFormat, serverIntl } from "@/lib/i18n/server";
import { MENU, pagesOf, siteMenu } from "@/lib/menu";

// A menu section's index page in the page's language: the shared header, the
// shared index of the section (its trail, name and every page with its
// description), the footer. The index formats its pages' descriptions in the
// browser, so it gets those messages.
export function IndexPage(props: { lang: string; href: string }) {
  const { lang, href } = props;
  const item = MENU.find((entry) => entry.href === href)!;
  const lines = pagesOf(item).map((page) => page.line);
  return (
    <>
      <ArchiveBar />
      <Container
        component="main"
        maxWidth="md"
        sx={{ py: 6, minHeight: "70vh" }}
      >
        <MessagesProvider messages={clientMessages(lang, lines)}>
          <SectionIndex
            menu={siteMenu(serverIntl(lang), lang)}
            href={localePath(lang, href)}
            home={{
              name: serverFormat(lang, "archive.home"),
              href: localePath(lang, "/"),
            }}
          />
        </MessagesProvider>
      </Container>
      <ArchiveFooter />
    </>
  );
}
