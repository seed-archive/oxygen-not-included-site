import type { FC } from "react";

import {
  buildingsOfPack,
  buildingsWithoutSpacedOut,
  nameOf,
  PACK_IDS,
  recipesOfPack,
} from "@/lib/crafting";
import { serverIntl } from "@/lib/i18n/server";
import { packById } from "@/lib/oni/packs";

export interface IPackContentsProps {
  lang: string;
  pack: string;
}

const SPACED_OUT = PACK_IDS[0];

// The lists under a pack's guide, from the game's own data as the Oxygen Not
// Included generator writes it: the worlds it brings, what it lets a player
// mix in, its buildings and recipes, what Spaced Out! takes away, and its
// entries in the game's encyclopedia. A list with nothing in it is left out.
export const PackContents: FC<IPackContentsProps> = ({ lang, pack }) => {
  const intl = serverIntl(lang);
  const t = (id: string) => intl.formatMessage({ id: `pages.packs.${id}` });
  const data = packById(pack);
  const byName = (a: string, b: string) => a.localeCompare(b, lang);
  const sections: [string, string[]][] = [
    ["clusters", data.clusters.map((c) => c.name)],
    ["elements", data.elements],
    ["mixingWorlds", data.mixingWorlds],
    ["mixingBiomes", data.mixingBiomes],
    ["buildings", buildingsOfPack(pack).map(nameOf).sort(byName)],
    [
      "recipes",
      recipesOfPack(pack)
        .map(({ item, at }) =>
          intl.formatMessage(
            { id: "pages.packs.recipe" },
            { item: nameOf(item), at: nameOf(at) },
          ),
        )
        .sort(byName),
    ],
    [
      "removed",
      pack === SPACED_OUT
        ? buildingsWithoutSpacedOut().map(nameOf).sort(byName)
        : [],
    ],
    ["critters", data.critters],
    ["plants", data.plants],
    ["materials", data.materials],
  ];
  return (
    <>
      {sections
        .filter(([, items]) => items.length > 0)
        .map(([key, items]) => (
          <section key={key}>
            <h2>{t(key)}</h2>
            <ul>
              {[...new Set(items)].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
    </>
  );
};
