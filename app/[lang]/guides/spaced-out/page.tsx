import { markdownPage } from "@/components/archive/MarkdownPage";
import { PackContents } from "@/components/oni/PackContents";
import { MENU } from "@/lib/menu";

const page = markdownPage({
  section: MENU[1],
  slug: "spaced-out",
  crumb: "archive.spacedOut",
  title: "Spaced Out! in Oxygen Not Included — Seed Archive",
  after: (lang) => <PackContents lang={lang} pack="EXPANSION1_ID" />,
});

export const generateMetadata = page.generateMetadata;
export default page.Page;
