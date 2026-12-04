import type { FC, ReactNode } from "react";
import Typography from "@mui/material/Typography";

import { PageFrame } from "@/components/archive/PageFrame";
import { serverIntl } from "@/lib/i18n/server";
import type { MenuItem, MenuPage } from "@/lib/menu";

export interface ILeadPageProps {
  lang: string;
  section: MenuItem;
  // The page that groups this one, if any.
  group?: MenuPage;
  page: MenuPage;
  // The lead's message: its bold question and the answer, one message.
  lead: string;
  // Tags of the lead's message beyond `<b>` (a link to another page).
  tags?: Record<string, (chunks: ReactNode[]) => ReactNode>;
  children?: ReactNode;
}

// A page of a menu section whose body is a tool: the frame, the page's name as
// its h1, its lead, then the tool.
export const LeadPage: FC<ILeadPageProps> = ({
  lang,
  section,
  group,
  page,
  lead,
  tags,
  children,
}) => {
  const intl = serverIntl(lang);
  return (
    <PageFrame
      lang={lang}
      section={section}
      group={group}
      crumb={page.id}
      title={intl.formatMessage({ id: page.id })}
    >
      <Typography gutterBottom>
        {intl.formatMessage(
          { id: lead },
          { b: (chunks: ReactNode[]) => <b>{chunks}</b>, ...tags },
        )}
      </Typography>
      {children}
    </PageFrame>
  );
};
