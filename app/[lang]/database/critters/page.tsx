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
      "Every critter and its morphs: where it lives wild, what it eats and makes a cycle, how long it lives, the eggs it lays and how much each condition favours a morph.",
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
  const kg = (n: number) =>
    intl.formatNumber(n, { maximumSignificantDigits: 3 });
  // Each line of a diet: what it makes, and the kilograms a cycle where the
  // game counts them, or the share of the mass where only that is known.
  const eats = (c: Critter) =>
    c.diet.map(({ eats, makes, conversion, eatsPerCycle, makesPerCycle }) => {
      const food = list(eats);
      if (makes === null) {
        return eatsPerCycle === null
          ? t("eatsOnly", { eats: food })
          : t("eatsOnlyRate", { eats: food, eaten: kg(eatsPerCycle) });
      }
      if (eatsPerCycle !== null && makesPerCycle !== null) {
        return t("eatsMakesRate", {
          eats: food,
          makes,
          eaten: kg(eatsPerCycle),
          made: kg(makesPerCycle),
        });
      }
      return conversion === null
        ? t("eatsMakes", { eats: food, makes })
        : t("eatsMakesShare", { eats: food, makes, share: share(conversion) });
    });
  // How long it lives, how much it burns and how often it lays, each known.
  const life = (c: Critter) =>
    [
      c.lifespan === null
        ? null
        : intl.formatMessage(
            { id: "pages.database.critterTable.lifespan" },
            { cycles: c.lifespan },
          ),
      c.caloriesPerCycle === null
        ? null
        : t("burns", { kcal: kg(c.caloriesPerCycle) }),
      c.eggCycles === null
        ? null
        : intl.formatMessage(
            { id: "pages.database.critterTable.laysEvery" },
            { cycles: c.eggCycles },
          ),
    ].filter((line) => line !== null);
  // Each condition with the share it adds to the egg's chance.
  const favoured = (c: Critter) =>
    c.favoured.map(({ text, shift, tended, invert }) => {
      if (shift === null) {
        return text;
      }
      const added = intl.formatNumber(shift, {
        style: "percent",
        signDisplay: "always",
        maximumFractionDigits: 1,
      });
      if (tended) {
        return t("favouredTend", { text, shift: added });
      }
      return t(invert ? "favouredCycleBoth" : "favouredCycle", {
        text,
        shift: added,
      });
    });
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
                {["name", "lives", "eats", "life", "lays", "favoured"].map(
                  (h) => (
                    <th key={h}>{t(h)}</th>
                  ),
                )}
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
                    {life(c).map((line) => (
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
                  <td>
                    {favoured(c).map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </PageFrame>
  );
}
