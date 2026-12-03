"use client";

import type { FC } from "react";
import { Check } from "@mui/icons-material";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import { FormattedMessage } from "react-intl";
import { madeBy } from "@seed-archive/ui/crafting";

import { useOniCrafting } from "@/components/oni/crafting/context";
import { ItemPart } from "@/components/oni/crafting/ItemPart";
import { RecipeRows } from "@/components/oni/crafting/RecipeRows";
import { ELEMENTS } from "@/lib/crafting";

// A row an element: its name (a click opens its card), its state, whether an
// asteroid holds it, and what makes it in the page's book.
export const ElementRows: FC = () => {
  const { book } = useOniCrafting();
  return (
    <TableBody>
      {ELEMENTS.map(({ id, state, raw }) => (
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
            {madeBy(book, id).length ? (
              <RecipeRows recipes={madeBy(book, id)} />
            ) : null}
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
};
