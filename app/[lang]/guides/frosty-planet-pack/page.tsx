import { markdownPage } from "@/components/archive/MarkdownPage";
import { PackContents } from "@/components/oni/PackContents";
import { MENU } from "@/lib/menu";

const page = markdownPage({
  section: MENU[1],
  slug: "frosty-planet-pack",
  crumb: "archive.frostyPlanetPack",
  title: "The Frosty Planet Pack in Oxygen Not Included — Seed Archive",
  after: (lang) => <PackContents lang={lang} pack="DLC2_ID" />,
});

export const generateMetadata = page.generateMetadata;
export default page.Page;
