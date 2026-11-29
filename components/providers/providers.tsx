"use client";

import { PropsWithChildren } from "react";
import { Providers as ArchiveProviders } from "@seed-archive/ui/providers";

import { getBrowserSupabase } from "@/lib/db/supabase.browser";
import { MESSAGES, messagesLocale } from "@/lib/i18n";

// The archive's shared providers with this section's messages in the page's
// language (D20).
export const Providers = ({
  children,
  lang,
}: PropsWithChildren<{ lang: string }>) => {
  const locale = messagesLocale(lang);
  return (
    <ArchiveProviders
      i18n={{ [locale]: MESSAGES[locale] }}
      defaultLanguage={locale}
      getSupabase={getBrowserSupabase}
      googleClientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
    >
      {children}
    </ArchiveProviders>
  );
};
