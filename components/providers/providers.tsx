"use client";

import { PropsWithChildren } from "react";
import { Providers as ArchiveProviders } from "@seed-archive/ui/providers";

import { getBrowserSupabase } from "@/lib/db/supabase.browser";

// The archive's shared providers in the page's language (D20), with the
// messages every page's client components read (`SHARED_MESSAGES`, picked on
// the server by the layout): a route whose client components read more wraps
// them in the shared `MessagesProvider` with its own.
export const Providers = ({
  children,
  locale,
  messages,
}: PropsWithChildren<{ locale: string; messages: Record<string, string> }>) => (
  <ArchiveProviders
    i18n={{ [locale]: messages }}
    defaultLanguage={locale}
    getSupabase={getBrowserSupabase}
    googleClientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
  >
    {children}
  </ArchiveProviders>
);
