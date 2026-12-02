import type { FC } from "react";

import { serverIntl } from "@/lib/i18n/server";
import { METEOR_TEXT, materialComets, meteorRows } from "@/lib/oni/meteors";

export interface IMeteorTablesProps {
  lang: string;
}

// The meteor guide's two tables, from the game's code the Oxygen Not Included
// generator reads: which asteroids get showers, what falls and how much a
// cycle; then every meteor that brings material, with the temperature it
// falls and lands at.
export const MeteorTables: FC<IMeteorTablesProps> = ({ lang }) => {
  const intl = serverIntl(lang);
  const t = (id: string, values?: Record<string, string | number>) =>
    intl.formatMessage({ id: `pages.meteors.${id}` }, values);
  const n = (v: number, digits = 0) =>
    intl.formatNumber(v, { maximumFractionDigits: digits });
  const range = (r: number[], digits = 0) =>
    r[0] === r[1]
      ? n(r[0], digits)
      : t("range", { from: n(r[0], digits), to: n(r[1], digits) });
  const list = (items: string[]) => intl.formatList(items);
  return (
    <>
      <section>
        <h2>{t("showersHeading")}</h2>
        <table>
          <thead>
            <tr>
              {["worlds", "falls", "every", "tonnes", "heat"].map((h) => (
                <th key={h}>
                  {t(h, { reference: METEOR_TEXT.heatReferenceC })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {meteorRows().map((r) => (
              <tr key={r.worlds.join()}>
                <td>{list(r.worlds)}</td>
                <td>{list(r.comets)}</td>
                <td>
                  {r.fromCycle > 0
                    ? t("everyFrom", {
                        period: n(r.period),
                        from: n(r.fromCycle),
                      })
                    : t("everyCycles", { period: n(r.period) })}
                </td>
                <td>{n(r.tonnesPerCycle, 1)}</td>
                <td>{n(r.heatPerCycle)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          <small>{t("showersNote")}</small>
        </p>
      </section>
      <section>
        <h2>{t("cometsHeading")}</h2>
        <table>
          <thead>
            <tr>
              {["meteor", "element", "mass", "fallsC", "landsC", "leaves"].map(
                (h) => (
                  <th key={h}>{t(h)}</th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {materialComets().map(([id, c]) => (
              <tr key={id}>
                <td>{c.name}</td>
                <td>{c.elementName}</td>
                <td>{range(c.mass, 1)}</td>
                <td>{range(c.fallingC)}</td>
                <td>{range(c.landsC)}</td>
                <td>
                  {c.tiles > 0
                    ? t("leavesTiles", { tiles: c.tiles })
                    : t("leavesLoose", { count: range(c.loose) })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
};
