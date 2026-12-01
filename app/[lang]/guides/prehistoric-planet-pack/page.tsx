import { markdownPage } from "@/components/archive/MarkdownPage";
import { PackContents } from "@/components/oni/PackContents";
import { MENU } from "@/lib/menu";

const page = markdownPage({
  section: MENU[1],
  slug: "prehistoric-planet-pack",
  crumb: "archive.prehistoricPlanetPack",
  title: "The Prehistoric Planet Pack in Oxygen Not Included — Seed Archive",
  after: (lang) => <PackContents lang={lang} pack="DLC4_ID" />,
});

export const generateMetadata = page.generateMetadata;
export default page.Page;
