import Box from "@mui/material/Box";
import { styled } from "@mui/material/styles";

// The place of a by-product's "+" before an item's line; the item's own line
// keeps it empty, so every picture of the cell stands in one column.
export const StyledPlus = styled(Box)(({ theme }) => ({
  width: theme.spacing(1.5),
  flex: "none",
  textAlign: "center",
  color: theme.palette.text.secondary,
}));
