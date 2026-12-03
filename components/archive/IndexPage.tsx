import Container from "@mui/material/Container";
import { SectionIndex } from "@seed-archive/ui/menu";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { localePath } from "@/lib/i18n/locales";
import { serverFormat, serverIntl } from "@/lib/i18n/server";
import { siteMenu } from "@/lib/menu";

// A menu section's index page in the page's language: the shared header, the
// shared index of the section (its trail, name and every page with its
// description), the footer.
export function IndexPage(props: { lang: string; href: string }) {
  const { lang, href } = props;
  return (
    <>
      <ArchiveBar />
      <Container
        component="main"
        maxWidth="md"
        sx={{ py: 6, minHeight: "70vh" }}
      >
        <SectionIndex
          menu={siteMenu(serverIntl(lang), lang)}
          href={localePath(lang, href)}
          home={{
            name: serverFormat(lang, "archive.home"),
            href: localePath(lang, "/"),
          }}
        />
      </Container>
      <ArchiveFooter />
    </>
  );
}
