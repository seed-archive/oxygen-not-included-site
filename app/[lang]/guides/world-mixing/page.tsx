import { markdownPage } from "@/components/archive/MarkdownPage";
import { MixingTables } from "@/components/oni/MixingTables";
import { MENU } from "@/lib/menu";

const page = markdownPage({
  section: MENU[1],
  slug: "world-mixing",
  crumb: "archive.worldMixing",
  title: "World mixing in Oxygen Not Included — Seed Archive",
  after: (lang) => <MixingTables lang={lang} />,
});

export const generateMetadata = page.generateMetadata;
export default page.Page;
