"use client";

import { type FC, useMemo } from "react";
import { Check } from "@mui/icons-material";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import { FormattedMessage } from "react-intl";
import { madeBy } from "@seed-archive/ui/crafting/book";

import { useOniCrafting } from "@/components/oni/crafting/context";
import { ItemPart } from "@/components/oni/crafting/ItemPart";
import { Fact } from "@/lib/crafting";
import { sitePath } from "@/lib/site";

export interface IElementRowsProps {
  lang: string;
}

// A row an element, by name: its name (a click opens its card), its state,
// whether an asteroid holds it, and what makes it: a link to the
// fabricators' recipes that make it on the recipe tool (its `maker` fact),
// and each building that converts something into it in the page's game (a
// click opens its card).
export const ElementRows: FC<IElementRowsProps> = ({ lang }) => {
  const { book } = useOniCrafting();
  const elements = useMemo(
    () =>
      Object.entries(book.items)
        .filter(([, item]) => item.facts?.[Fact.STATE])
        .sort(([, a], [, b]) => a.name.localeCompare(b.name, lang)),
    [book, lang],
  );
  return (
    <TableBody>
      {elements.map(([id, item]) => {
        const facts = item.facts ?? {};
        const maker = facts[Fact.MAKER];
        const converters = [...new Set(madeBy(book, id).flatMap((r) => r.at))];
        return (
          <TableRow key={id} id={id} sx={{ verticalAlign: "top" }}>
            <TableCell>
              <ItemPart item={id} />
            </TableCell>
            <TableCell>
              <FormattedMessage
                id={`pages.database.crafting.${facts[Fact.STATE]}`}
              />
            </TableCell>
            <TableCell>
              {item.raw ? <Check fontSize="small" color="success" /> : null}
            </TableCell>
            <TableCell>
              <Stack spacing={0.5} sx={{ alignItems: "flex-start" }}>
                {maker ? (
                  <Link href={sitePath(lang, String(maker))}>
                    <FormattedMessage id="pages.database.crafting.recipesLink" />
                  </Link>
                ) : null}
                {converters.map((building) => (
                  <ItemPart key={building} item={building} />
                ))}
              </Stack>
            </TableCell>
          </TableRow>
        );
      })}
    </TableBody>
  );
};
