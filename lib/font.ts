import { Manrope } from "next/font/google";

// The archive's typeface, with Cyrillic for the Russian pages; shared by the
// section's layout and its page for unknown addresses.
export const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  variable: "--font-manrope",
});
