"use client";

import type { FC, ReactNode } from "react";
import { IntlProvider, useIntl } from "react-intl";

export interface IRouteMessagesProps {
  // Every message the route's client components read, flat, picked on the
  // server (`clientMessages` with the route's namespaces).
  messages: Record<string, string>;
  children: ReactNode;
}

// The messages of a route whose client components read more than every
// page's, in the shared provider's language.
export const RouteMessages: FC<IRouteMessagesProps> = ({
  messages,
  children,
}) => {
  const { locale, defaultLocale } = useIntl();
  return (
    <IntlProvider
      locale={locale}
      defaultLocale={defaultLocale}
      messages={messages}
    >
      {children}
    </IntlProvider>
  );
};
