import type { ReactNode } from "react";
import type { Metadata } from "next";
import Typography from "@mui/material/Typography";

import { PageFrame } from "@/components/archive/PageFrame";
import { alternates } from "@/lib/alternates";
import { serverIntl } from "@/lib/i18n/server";
import { MENU } from "@/lib/menu";
import { type Plant, PLANTS } from "@/lib/oni/plants";

const DATABASE = MENU[0];
const PATH = "/database/plants";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/plants">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Plants in Oxygen Not Included — Seed Archive",
    description:
      "Every plant: where it grows wild, the temperatures and air it grows in, what it needs a cycle, and what it yields.",
    alternates: alternates(lang, PATH),
  };
}

// Every plant in one table, from the Oxygen Not Included generator's plant
// table, in the page's language.
export default async function PlantsPage(
  props: PageProps<"/[lang]/database/plants">,
) {
  const { lang } = await props.params;
  const intl = serverIntl(lang);
  const t = (id: string, values?: Record<string, string>) =>
    intl.formatMessage({ id: `pages.database.plantTable.${id}` }, values);
  const n = (v: number) => intl.formatNumber(v, { maximumFractionDigits: 2 });
  const list = (items: string[]) => intl.formatList(items);
  const needs = (p: Plant) =>
    [...p.irrigation, ...p.fertilizer].map((a) =>
      t("needsItem", { item: a.item, kg: n(a.kg) }),
    );
  const crop = (p: Plant) =>
    p.crop
      ? t("cropValue", {
          products: list(
            p.crop.products.map((c) =>
              t("cropItem", { item: c.item, count: n(c.count) }),
            ),
          ),
          cycles: n(p.crop.cycles),
        })
      : "";
  return (
    <PageFrame
      lang={lang}
      section={DATABASE}
      crumb="archive.plants"
      title={intl.formatMessage({ id: "archive.plants" })}
    >
      <Typography gutterBottom>
        {intl.formatMessage(
          { id: "pages.database.plantTable.lead" },
          { b: (chunks: ReactNode[]) => <b>{chunks}</b> },
        )}
      </Typography>
      <table>
        <thead>
          <tr>
            {["name", "lives", "temperature", "air", "needs", "crop"].map(
              (h) => (
                <th key={h}>{t(h)}</th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {PLANTS.map((p) => (
            <tr key={p.id}>
              <td>
                {p.name}
                <br />
                <small>{p.content}</small>
              </td>
              <td>
                {p.worlds.length > 0
                  ? t("livesValue", {
                      biomes: list(p.biomes),
                      worlds: list(p.worlds),
                    })
                  : ""}
              </td>
              <td>
                {t("temperatureValue", {
                  low: n(p.celsius.warningLow),
                  high: n(p.celsius.warningHigh),
                  lethalLow: n(p.celsius.lethalLow),
                  lethalHigh: n(p.celsius.lethalHigh),
                })}
              </td>
              <td>
                {list(p.atmospheres)}
                {p.light && <div>{t(p.light)}</div>}
              </td>
              <td>
                {needs(p).map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </td>
              <td>
                {crop(p)}
                {p.seed && <div>{t("seed", { seed: p.seed })}</div>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </PageFrame>
  );
}
