"use client";

import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import { useParams } from "next/navigation";
import { FormattedMessage } from "react-intl";

import LocaleLink from "@/components/LocaleLink";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";

// The archive's pages the footer links, served by the portal at the domain's
// root, each with its message.
const PORTAL_LINKS = [
  ["privacy", "archive.privacy"],
  ["terms", "archive.terms"],
  ["release-notes", "archive.releaseNotes"],
  ["support", "archive.support"],
] as const;

// The game's footer (D12): its own sections, and the archive's pages, which
// live in the portal (plain links), in the page's language (D20).
export function ArchiveFooter() {
  const params = useParams<{ lang?: string }>();
  const lang = isLocale(params.lang) ? params.lang : DEFAULT_LOCALE;
  return (
    <Box
      component="footer"
      sx={{ borderTop: 1, borderColor: "divider", py: 3 }}
    >
      <Container>
        <Stack direction="row" spacing={3} useFlexGap sx={{ flexWrap: "wrap" }}>
          <Link component={LocaleLink} href="/tools/map" color="inherit">
            <FormattedMessage id="archive.map" />
          </Link>
          {PORTAL_LINKS.map(([page, id]) => (
            <Link key={page} href={`/${lang}/${page}`} color="inherit">
              <FormattedMessage id={id} />
            </Link>
          ))}
        </Stack>
      </Container>
    </Box>
  );
}
