"use client";

import { type FC, useEffect, useMemo, useState } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Typography from "@mui/material/Typography";
import { ExpandMore } from "@mui/icons-material";
import { FormattedMessage, useIntl } from "react-intl";

import type { MapClient, World } from "@seed-archive/map/client";

import { readCoordinate } from "@/lib/oni/coordinate";
import { TRAIT_NAMES, WORLD_NAMES } from "@/lib/oni/generator";

export interface ISeedSettingsProps {
  client: MapClient | null;
  seed: string;
  worlds: World[];
}

// Everything the game's destination screen shows for a seed: the cluster and
// its survival chance, each asteroid's world traits, the story traits, the
// packs and remixes mixed in, and the game settings that differ from the
// default. The codes are read on the page; the traits are drawn by the
// Oxygen Not Included generator in the visitor's browser.
export const SeedSettings: FC<ISeedSettingsProps> = ({
  client,
  seed,
  worlds,
}) => {
  const intl = useIntl();
  const list = (items: string[]) => intl.formatList(items);
  const read = useMemo(() => readCoordinate(seed), [seed]);
  const [traits, setTraits] = useState<{
    seed: string;
    worlds: string[][];
  } | null>(null);

  useEffect(() => {
    if (!client) {
      return;
    }
    let live = true;
    client.call<Uint16Array>("traits", [seed]).then((raw) => {
      // For each asteroid: the count, then each trait's number.
      const out: string[][] = [];
      for (let at = 0; at < raw.length; at += 1 + raw[at]) {
        out.push(
          [...raw.slice(at + 1, at + 1 + raw[at])].map((k) => TRAIT_NAMES[k]),
        );
      }
      if (live) {
        setTraits({ seed, worlds: out });
      }
    });
    return () => {
      live = false;
    };
  }, [client, seed]);

  if (!read) {
    return null;
  }
  const changed = read.settings.filter((s) => !s.isDefault);
  const none = intl.formatMessage({ id: "pages.map.settings.none" });
  const rows: [string, string][] = [
    ["cluster", read.cluster],
    ["survival", read.survival],
    ["stories", read.stories.length ? list(read.stories) : none],
    [
      "mixing",
      read.mixing.length
        ? list(read.mixing.map((m) => `${m.label}: ${m.level}`))
        : none,
    ],
    [
      "game",
      changed.length
        ? list(changed.map((s) => `${s.label}: ${s.level}`))
        : intl.formatMessage({ id: "pages.map.settings.allDefault" }),
    ],
  ];
  const asteroidTraits = traits?.seed === seed ? traits.worlds : null;
  return (
    <Accordion
      disableGutters
      elevation={0}
      sx={{ "&::before": { display: "none" } }}
    >
      <AccordionSummary expandIcon={<ExpandMore />} sx={{ px: 0 }}>
        <Typography variant="subtitle2">
          <FormattedMessage id="pages.map.settings.title" />
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ px: 0, maxHeight: "50vh", overflowY: "auto" }}>
        {rows.map(([key, value]) => (
          <Typography key={key} variant="body2" gutterBottom>
            <b>
              <FormattedMessage id={`pages.map.settings.${key}`} />:
            </b>{" "}
            {value}
          </Typography>
        ))}
        <Typography variant="body2">
          <b>
            <FormattedMessage id="pages.map.settings.asteroids" />:
          </b>
        </Typography>
        {worlds.map((w, i) => (
          <Typography key={i} variant="body2" sx={{ pl: 1 }}>
            {WORLD_NAMES[w.kind]}
            {asteroidTraits ? (
              <>
                {" — "}
                {asteroidTraits[i]?.length
                  ? list(asteroidTraits[i])
                  : intl.formatMessage({ id: "pages.map.settings.noTraits" })}
              </>
            ) : null}
          </Typography>
        ))}
      </AccordionDetails>
    </Accordion>
  );
};
