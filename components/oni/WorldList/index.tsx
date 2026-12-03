import type { FC } from "react";

import { serverIntl } from "@/lib/i18n/server";
import { type World, worldsByKind } from "@/lib/oni/worlds";

export interface IWorldListProps {
  lang: string;
}

// The worlds by kind: a section per kind of the game's name tables, a block
// per world with what it is made of and what it holds, from the game's data
// the Oxygen Not Included generator writes. A list with nothing in it is left
// out.
export const WorldList: FC<IWorldListProps> = ({ lang }) => {
  const intl = serverIntl(lang);
  const t = (id: string, values?: Record<string, string | number>) =>
    intl.formatMessage({ id: `pages.worlds.${id}` }, values);
  const n = (v: number) => intl.formatNumber(v);
  const list = (items: string[]) => intl.formatList(items);
  const biome = (b: World["biomes"][number]) =>
    b.max === null
      ? t("biomeAtLeast", { name: b.name, min: n(b.min) })
      : t("biomeRange", { name: b.name, min: n(b.min), max: n(b.max) });
  const facts = (w: World): [string, string][] => [
    ["size", t("sizeValue", { width: n(w.size[0]), height: n(w.size[1]) })],
    ["content", w.content],
    ["start", t(w.start ? "startYes" : "startNo")],
    ["clusters", list([...new Set(w.clusters)])],
    [
      "traits",
      w.traits[0] === w.traits[1]
        ? n(w.traits[0])
        : t("range", { from: n(w.traits[0]), to: n(w.traits[1]) }),
    ],
    ["sunlight", t("lux", { value: n(w.sunlight) })],
    ["cosmicRadiation", t("rads", { value: n(w.cosmicRadiation) })],
    ["biomes", list(w.biomes.map(biome))],
    ["elements", list(w.elements)],
    ["onlyHere", list(w.onlyHere)],
    ["guaranteed", list(w.guaranteed)],
    ["possible", list(w.possible)],
    [
      "geysers",
      w.geysers[0] === w.geysers[1]
        ? n(w.geysers[0])
        : t("range", { from: n(w.geysers[0]), to: n(w.geysers[1]) }),
    ],
  ];
  return (
    <>
      {worldsByKind().map(([kind, worlds]) => (
        <section key={kind}>
          <h2>{t(`kinds.${kind}`)}</h2>
          {worlds.map((w) => (
            <article key={w.id}>
              <h3>{w.name}</h3>
              {w.description && <p>{w.description}</p>}
              <ul>
                {facts(w)
                  .filter(([, value]) => value.length > 0)
                  .map(([key, value]) => (
                    <li key={key}>
                      <b>{t(key)}:</b> {value}
                    </li>
                  ))}
              </ul>
            </article>
          ))}
        </section>
      ))}
    </>
  );
};
