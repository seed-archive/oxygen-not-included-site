import { markdownPage } from "@/components/archive/MarkdownPage";
import { PackContents } from "@/components/oni/PackContents";
import { MENU } from "@/lib/menu";

const page = markdownPage({
  section: MENU[1],
  slug: "bionic-booster-pack",
  crumb: "archive.bionicBoosterPack",
  title: "The Bionic Booster Pack in Oxygen Not Included — Seed Archive",
  after: (lang) => <PackContents lang={lang} pack="DLC3_ID" />,
});

export const generateMetadata = page.generateMetadata;
export default page.Page;
