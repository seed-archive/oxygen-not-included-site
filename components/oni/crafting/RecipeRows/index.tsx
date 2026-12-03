"use client";

import type { FC } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { FormattedMessage } from "react-intl";
import type { Ingredient, Recipe } from "@seed-archive/ui/crafting";

import { ItemPart } from "@/components/oni/crafting/ItemPart";

export interface IRecipeRowsProps {
  recipes: Recipe[];
}

// One ingredient: its item, or, where any of several will do, each of them
// under "one of"; one the craft does not use up says so.
export const IngredientPart: FC<{ ingredient: Ingredient }> = ({
  ingredient,
}) => {
  const note = ingredient.kept ? (
    <Typography variant="caption" color="text.secondary" sx={{ pl: 0.5 }}>
      <FormattedMessage id="archive.crafting.kept" />
    </Typography>
  ) : null;
  if (ingredient.any.length === 1) {
    const [one] = ingredient.any;
    return (
      <Box>
        <ItemPart item={one.item} amount={one} />
        {note}
      </Box>
    );
  }
  return (
    <Box sx={{ borderLeft: 2, borderColor: "divider", pl: 1 }}>
      <Typography variant="caption" color="text.secondary">
        <FormattedMessage id="archive.crafting.oneOf" />
      </Typography>
      {ingredient.any.map((one) => (
        <Box key={one.item}>
          <ItemPart item={one.item} amount={one} />
        </Box>
      ))}
      {note}
    </Box>
  );
};

// Recipes as a table: the result first, its ingredients under one another in
// a column of their own. Every list of recipes on the site draws it, so their
// columns line up the same way.
export const RecipeRows: FC<IRecipeRowsProps> = ({ recipes }) => (
  <TableContainer component={Card} variant="outlined">
    <Table size="small" sx={{ tableLayout: "fixed" }}>
      <TableHead>
        <TableRow>
          <TableCell>
            <FormattedMessage id="archive.crafting.result" />
          </TableCell>
          <TableCell>
            <FormattedMessage id="archive.crafting.ingredients" />
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {recipes.map((recipe, index) => (
          <TableRow key={index} sx={{ verticalAlign: "top" }}>
            <TableCell>
              <Stack spacing={0.5} sx={{ alignItems: "flex-start" }}>
                {recipe.out.map((one) => (
                  <ItemPart key={one.item} item={one.item} amount={one} />
                ))}
              </Stack>
            </TableCell>
            <TableCell>
              <Stack spacing={0.5} sx={{ alignItems: "flex-start" }}>
                {recipe.in.map((ingredient, at) => (
                  <IngredientPart key={at} ingredient={ingredient} />
                ))}
              </Stack>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>
);
