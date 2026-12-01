import type { ReactNode } from "react";
import type { Metadata } from "next";
import Typography from "@mui/material/Typography";

import { PageFrame } from "@/components/archive/PageFrame";
import { alternates } from "@/lib/alternates";
import { serverIntl } from "@/lib/i18n/server";
import { MENU } from "@/lib/menu";
import { TRAITS, type WorldTrait } from "@/lib/oni/traits";

const DATABASE = MENU[0];
const PATH = "/database/world-traits";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/world-traits">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "World traits in Oxygen Not Included — Seed Archive",
    description:
      "Every world trait an asteroid can draw: the biomes it adds, the ores it makes richer or poorer, the finds it places, and the traits it rules out.",
    alternates: alternates(lang, PATH),
  };
}

// Every world trait in one table, from the Oxygen Not Included generator's
// trait table, in the page's language.
export default async function WorldTraitsPage(
  props: PageProps<"/[lang]/database/world-traits">,
) {
  const { lang } = await props.params;
  const intl = serverIntl(lang);
  const t = (id: string, values?: Record<string, string>) =>
    intl.formatMessage({ id: `pages.database.traitTable.${id}` }, values);
  const n = (v: number) => intl.formatNumber(v, { maximumFractionDigits: 2 });
  const list = (items: string[]) => intl.formatList(items);
  const changes = (trait: WorldTrait) =>
    [
      trait.biomes.length > 0 ? t("biomes", { list: list(trait.biomes) }) : "",
      ...trait.elements.map((e) =>
        t("element", { element: e.element, band: n(e.band), mass: n(e.mass) }),
      ),
      trait.finds.length > 0 ? t("finds", { list: list(trait.finds) }) : "",
    ].filter((line) => line.length > 0);
  return (
    <PageFrame
      lang={lang}
      section={DATABASE}
      crumb="archive.worldTraits"
      title={intl.formatMessage({ id: "archive.worldTraits" })}
    >
      <Typography gutterBottom>
        {intl.formatMessage(
          { id: "pages.database.traitTable.lead" },
          { b: (chunks: ReactNode[]) => <b>{chunks}</b> },
        )}
      </Typography>
      <table>
        <thead>
          <tr>
            {["name", "description", "content", "changes", "excludes"].map(
              (h) => (
                <th key={h}>{t(h)}</th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {TRAITS.map((trait) => (
            <tr key={trait.id}>
              <td>{trait.name}</td>
              <td>{trait.description}</td>
              <td>
                {t("contentCell", {
                  content: trait.content,
                  forbidden:
                    trait.forbidden.length > 0 ? list(trait.forbidden) : "none",
                })}
              </td>
              <td>
                {changes(trait).map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </td>
              <td>{list(trait.excludes)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </PageFrame>
  );
}
