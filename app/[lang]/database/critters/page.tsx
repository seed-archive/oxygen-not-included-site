import type { ReactNode } from "react";
import type { Metadata } from "next";
import Typography from "@mui/material/Typography";

import { PageFrame } from "@/components/archive/PageFrame";
import { alternates } from "@/lib/alternates";
import { serverIntl } from "@/lib/i18n/server";
import { MENU } from "@/lib/menu";
import { type Critter, crittersByFamily } from "@/lib/oni/critters";

const DATABASE = MENU[0];
const PATH = "/database/critters";

export async function generateMetadata(
  props: PageProps<"/[lang]/database/critters">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Critters in Oxygen Not Included — Seed Archive",
    description:
      "Every critter and its morphs: where it lives wild, what it eats and makes, the eggs it lays and what makes a morph hatch.",
    alternates: alternates(lang, PATH),
  };
}

// Every critter by family, from the Oxygen Not Included generator's critter
// table, in the page's language.
export default async function CrittersPage(
  props: PageProps<"/[lang]/database/critters">,
) {
  const { lang } = await props.params;
  const intl = serverIntl(lang);
  const t = (id: string, values?: Record<string, string>) =>
    intl.formatMessage({ id: `pages.database.critterTable.${id}` }, values);
  const list = (items: string[]) => intl.formatList(items);
  const share = (weight: number) =>
    intl.formatNumber(weight, { style: "percent", maximumFractionDigits: 0 });
  const lives = (c: Critter) =>
    c.worlds.length > 0
      ? t("livesValue", { biomes: list(c.biomes), worlds: list(c.worlds) })
      : "";
  const eats = (c: Critter) =>
    c.diet.map((d) =>
      d.makes === null
        ? t("eatsOnly", { eats: list(d.eats) })
        : t("eatsMakes", { eats: list(d.eats), makes: d.makes }),
    );
  return (
    <PageFrame
      lang={lang}
      section={DATABASE}
      crumb="archive.critters"
      title={intl.formatMessage({ id: "archive.critters" })}
    >
      <Typography gutterBottom>
        {intl.formatMessage(
          { id: "pages.database.critterTable.lead" },
          { b: (chunks: ReactNode[]) => <b>{chunks}</b> },
        )}
      </Typography>
      {crittersByFamily().map(([family, critters]) => (
        <section key={family}>
          <h2>{family}</h2>
          <table>
            <thead>
              <tr>
                {["name", "lives", "eats", "lays", "favoured"].map((h) => (
                  <th key={h}>{t(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {critters.map((c) => (
                <tr key={c.id}>
                  <td>
                    {c.name}
                    <br />
                    <small>{c.content}</small>
                  </td>
                  <td>{lives(c)}</td>
                  <td>
                    {eats(c).map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </td>
                  <td>
                    {list(
                      c.eggs.map((e) =>
                        t("egg", {
                          critter: e.critter,
                          share: share(e.weight),
                        }),
                      ),
                    )}
                  </td>
                  <td>{list(c.favoured)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </PageFrame>
  );
}
