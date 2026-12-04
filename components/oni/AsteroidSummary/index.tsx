"use client";

import type { FC } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Typography from "@mui/material/Typography";
import { ExpandMore } from "@mui/icons-material";
import { FormattedMessage, useIntl } from "react-intl";

import { ELEMENT_NAMES, GEYSER_NAMES } from "@/lib/oni/generator";
import type { Summary } from "@/lib/oni/summary";

export interface IAsteroidSummaryProps {
  summary: Summary;
}

// The shown asteroid at a glance, under the seed's settings: its geysers by
// average output, then what they give in all, by element.
export const AsteroidSummary: FC<IAsteroidSummaryProps> = ({ summary }) => {
  const intl = useIntl();
  const kgs = (v: number) =>
    intl.formatMessage(
      { id: "pages.map.summary.kgs" },
      { kgs: intl.formatNumber(v, { maximumFractionDigits: 2 }) },
    );
  return (
    <Accordion
      disableGutters
      elevation={0}
      sx={{ "&::before": { display: "none" } }}
    >
      <AccordionSummary expandIcon={<ExpandMore />} sx={{ px: 0 }}>
        <Typography variant="subtitle2">
          <FormattedMessage id="pages.map.summary.title" />
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ px: 0, maxHeight: "50vh", overflowY: "auto" }}>
        {summary.geysers.length ? (
          <>
            <Typography variant="body2">
              <b>
                <FormattedMessage id="pages.map.summary.geysers" />
              </b>
            </Typography>
            {summary.geysers.map((g, i) => (
              <Typography key={i} variant="body2" sx={{ pl: 1 }}>
                {GEYSER_NAMES[g.kind] ?? g.kind} — {kgs(g.average)}
              </Typography>
            ))}
            <Typography variant="body2" sx={{ mt: 1 }}>
              <b>
                <FormattedMessage id="pages.map.summary.elements" />
              </b>
            </Typography>
            {summary.elements.map((e) => (
              <Typography key={e.element} variant="body2" sx={{ pl: 1 }}>
                {ELEMENT_NAMES[e.element] ?? e.element} — {kgs(e.average)}
              </Typography>
            ))}
          </>
        ) : (
          <Typography variant="body2">
            <FormattedMessage id="pages.map.summary.none" />
          </Typography>
        )}
      </AccordionDetails>
    </Accordion>
  );
};
