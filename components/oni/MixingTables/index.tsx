import type { FC } from "react";

import { serverIntl } from "@/lib/i18n/server";
import { clusterBiomes, mixingClusters } from "@/lib/oni/mixing";

export interface IMixingTablesProps {
  lang: string;
}

// The world-mixing guide's tables, from the game's files the Oxygen Not
// Included generator reads: for each cluster of the base game, then of Spaced
// Out!, every asteroid with the pack asteroids that may take its place and
// its biome slots, then the pack biomes the cluster's slots take.
export const MixingTables: FC<IMixingTablesProps> = ({ lang }) => {
  const intl = serverIntl(lang);
  const t = (id: string, values?: Record<string, string | number>) =>
    intl.formatMessage({ id: `pages.mixing.${id}` }, values);
  const list = (items: string[]) => intl.formatList(items);
  return (
    <>
      {[false, true].map((spacedOut) => (
        <section key={String(spacedOut)}>
          <h2>{t(spacedOut ? "spacedOutHeading" : "baseHeading")}</h2>
          {mixingClusters(spacedOut).map((c) => (
            <article key={c.prefix}>
              <h3>{c.name}</h3>
              <table>
                <thead>
                  <tr>
                    {["asteroid", "replacedBy", "biomeSlots"].map((h) => (
                      <th key={h}>{t(h)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {c.worlds.map((w) => (
                    <tr key={w.name}>
                      <td>
                        {w.start ? t("startWorld", { name: w.name }) : w.name}
                      </td>
                      <td>
                        {w.asteroids.length > 0 ? list(w.asteroids) : t("none")}
                      </td>
                      <td>{intl.formatNumber(w.biomeSlots)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>
                {clusterBiomes(c).length > 0
                  ? t("biomesFit", { biomes: list(clusterBiomes(c)) })
                  : t("noBiomes")}
              </p>
            </article>
          ))}
        </section>
      ))}
    </>
  );
};
