"use client";

import type { FC } from "react";
import { Check } from "@mui/icons-material";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import { useParams } from "next/navigation";
import { FormattedMessage } from "react-intl";
import { madeBy } from "@seed-archive/ui/crafting";

import { useOniCrafting } from "@/components/oni/crafting/context";
import { ItemPart } from "@/components/oni/crafting/ItemPart";
import type { Crafting } from "@/lib/crafting";
import { sitePath } from "@/lib/site";

// A row an element: its name (a click opens its card), its state, whether an
// asteroid holds it, and what makes it in the page's book: a link to the
// fabricators' recipes that make it, on the recipes tool, and each building
// that converts something into it (a click opens its card).
export interface IElementRowsProps {
  crafting: Crafting;
}

export const ElementRows: FC<IElementRowsProps> = ({ crafting }) => {
  const { book } = useOniCrafting();
  const { ELEMENTS, FABRICATORS, makerOf, recipesPath } = crafting;
  const { lang } = useParams<{ lang: string }>();
  return (
    <TableBody>
      {ELEMENTS.map(({ id, state, raw }) => {
        const makers = madeBy(book, id);
        const maker = makerOf(id);
        const converters = [
          ...new Set(
            makers.flatMap((r) => r.at.filter((s) => !FABRICATORS.includes(s))),
          ),
        ];
        return (
          <TableRow key={id} id={id} sx={{ verticalAlign: "top" }}>
            <TableCell>
              <ItemPart item={id} />
            </TableCell>
            <TableCell>
              <FormattedMessage id={`pages.database.crafting.${state}`} />
            </TableCell>
            <TableCell>
              {raw ? <Check fontSize="small" color="success" /> : null}
            </TableCell>
            <TableCell>
              <Stack spacing={0.5} sx={{ alignItems: "flex-start" }}>
                {maker ? (
                  <Link href={sitePath(lang, recipesPath(maker, id))}>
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
