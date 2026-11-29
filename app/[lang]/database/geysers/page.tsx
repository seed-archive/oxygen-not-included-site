import type { ReactNode } from "react";
import type { Metadata } from "next";
import Typography from "@mui/material/Typography";

import { PageFrame } from "@/components/archive/PageFrame";
import { alternates } from "@/lib/alternates";
import { hasMessage, serverIntl } from "@/lib/i18n/server";
import { MENU } from "@/lib/menu";
import { CYCLE_SECONDS } from "@/lib/oni/constants";
import generator from "@/lib/oni/generator.json";

const DATABASE = MENU[0];
const PATH = DATABASE.pages[0].href;

export async function generateMetadata(
  props: PageProps<"/[lang]/database/geysers">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Geysers in Oxygen Not Included — Seed Archive",
    description:
      "Every geyser, vent and volcano: what it emits, how hot, how much per cycle, and how often it erupts and rests.",
    alternates: alternates(lang, PATH),
  };
}

// The database's first page: every geyser type with the ranges its rolls can
// take, from the Oxygen Not Included generator's table, in the page's language.
export default async function GeysersPage(
  props: PageProps<"/[lang]/database/geysers">,
) {
  const { lang } = await props.params;
  const intl = serverIntl(lang);
  const t = (id: string, values?: Record<string, string>) =>
    intl.formatMessage({ id }, values);
  // A name from the dictionary, else the game's id split into words.
  const named = (key: string, id: string) =>
    hasMessage(lang, key)
      ? t(key)
      : id.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2");
  const n = (v: number) => intl.formatNumber(v, { maximumFractionDigits: 1 });
  const range = ([a, b]: number[], scale = 1) =>
    a === b
      ? n(a * scale)
      : t("pages.database.geyserTable.range", {
          from: n(a * scale),
          to: n(b * scale),
        });
  const head = (id: string) => t(`pages.database.geyserTable.${id}`);
  return (
    <PageFrame
      lang={lang}
      section={DATABASE}
      crumb="archive.geysers"
      title={t("archive.geysers")}
    >
      <Typography gutterBottom>
        {intl.formatMessage(
          { id: "pages.database.geyserTable.lead" },
          { b: (chunks: ReactNode[]) => <b>{chunks}</b> },
        )}
      </Typography>
      <table>
        <thead>
          <tr>
            {[
              "name",
              "element",
              "temperature",
              "rate",
              "eruption",
              "active",
              "random",
            ].map((h) => (
              <th key={h}>{head(h)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {generator.geyserTypes.map((g) => (
            <tr key={g.id}>
              <td>{named(`pages.map.places.${g.id}`, g.id)}</td>
              <td>{named(`pages.map.elements.${g.element}`, g.element)}</td>
              <td>{n(g.celsius)}</td>
              <td>{range(g.rate)}</td>
              <td>
                {t("pages.database.geyserTable.eruptionCell", {
                  share: range(g.iterationShare, 100),
                  seconds: range(g.iteration),
                })}
              </td>
              <td>
                {range(
                  g.yearShare.map((s, i) => (s * g.year[i]) / CYCLE_SECONDS),
                )}
              </td>
              <td>{g.random ? "✓" : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </PageFrame>
  );
}
