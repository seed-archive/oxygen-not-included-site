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
      "Every plant: where it grows wild, the temperatures, air and light it grows in, what it does to the air, what it needs a cycle, what it yields tended and wild, and its radiation and mutations.",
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
  const needs = (p: Plant) => [
    ...[...p.irrigation, ...p.fertilizer].map((a) =>
      t("needsItem", { item: a.item, kg: n(a.kg) }),
    ),
    ...(p.prey.length > 0 ? [t("prey", { prey: list(p.prey) })] : []),
  ];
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
  // What it does to the air: the gas it takes in and what it gives off, or a
  // Wheezewort's cooling.
  const air = (p: Plant) => {
    if (!p.air) {
      return [];
    }
    const { takes, gives, coolsBy, kgPerCycle } = p.air;
    const lines = [];
    if (takes !== null) {
      lines.push(
        gives.length > 0
          ? t("takesGives", { takes, gives: list(gives) })
          : t("takes", { takes }),
      );
    }
    if (coolsBy !== null && kgPerCycle !== null) {
      lines.push(t("cools", { kg: n(kgPerCycle), degrees: n(coolsBy) }));
    }
    const { wild, replanted } = p.air;
    if (wild !== null) {
      lines.push(
        t("exchangeWild", { takes: n(wild.takes), gives: n(wild.gives) }),
      );
    }
    if (replanted !== null) {
      lines.push(
        t("exchangeReplanted", {
          takes: n(replanted.takes),
          gives: n(replanted.gives),
        }),
      );
    }
    return lines;
  };
  // In Spaced Out!: the radiation it bears and whether it mutates.
  const spacedOut = (p: Plant) =>
    [
      p.maxRadiation === null
        ? null
        : p.minRadiation === null
          ? t("radiation", { max: n(p.maxRadiation) })
          : t("radiationRange", {
              min: n(p.minRadiation),
              max: n(p.maxRadiation),
            }),
      p.mutable ? t("mutable") : null,
    ].filter((line) => line !== null);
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
            {[
              "name",
              "lives",
              "temperature",
              "air",
              "needs",
              "crop",
              "spacedOut",
            ].map((h) => (
              <th key={h}>{t(h)}</th>
            ))}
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
                {p.light && (
                  <div>
                    {p.lux === null ? t(p.light) : t("lux", { lux: n(p.lux) })}
                  </div>
                )}
                {air(p).map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </td>
              <td>
                {needs(p).map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </td>
              <td>
                {crop(p)}
                {p.crop?.wildCycles != null && (
                  <div>{t("cropWild", { cycles: n(p.crop.wildCycles) })}</div>
                )}
                {p.seed && <div>{t("seed", { seed: p.seed })}</div>}
              </td>
              <td>
                {spacedOut(p).map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </PageFrame>
  );
}
