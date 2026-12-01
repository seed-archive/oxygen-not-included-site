import { markdownPage } from "@/components/archive/MarkdownPage";
import { PackContents } from "@/components/oni/PackContents";
import { MENU } from "@/lib/menu";

const page = markdownPage({
  section: MENU[1],
  slug: "aquatic-planet-pack",
  crumb: "archive.aquaticPlanetPack",
  title: "The Aquatic Planet Pack in Oxygen Not Included — Seed Archive",
  after: (lang) => <PackContents lang={lang} pack="DLC5_ID" />,
});

export const generateMetadata = page.generateMetadata;
export default page.Page;
