"use client";

import type { FC } from "react";
import { Check } from "@mui/icons-material";
import Stack from "@mui/material/Stack";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import { FormattedMessage } from "react-intl";
import {
  ItemSlot,
  madeBy,
  RecipeLine,
  useCrafting,
} from "@seed-archive/ui/crafting";

import { ELEMENTS } from "@/lib/crafting";

// A row an element: its name (a click opens its card), its state, whether an
// asteroid holds it, and what makes it in the page's book.
export const ElementRows: FC = () => {
  const { book } = useCrafting();
  return (
    <TableBody>
      {ELEMENTS.map(({ id, state, raw }) => (
        <TableRow key={id} id={id}>
          <TableCell>
            <ItemSlot item={id} />
          </TableCell>
          <TableCell>
            <FormattedMessage id={`pages.database.crafting.${state}`} />
          </TableCell>
          <TableCell>
            {raw ? <Check fontSize="small" color="success" /> : null}
          </TableCell>
          <TableCell>
            <Stack spacing={1}>
              {madeBy(book, id).map((recipe, at) => (
                <RecipeLine key={at} recipe={recipe} />
              ))}
            </Stack>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
};
