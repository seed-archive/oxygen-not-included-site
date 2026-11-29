import { markdownPage } from "@/components/archive/MarkdownPage";
import { MENU } from "@/lib/menu";

const page = markdownPage({
  section: MENU[1],
  slug: "first-cycles",
  crumb: "archive.firstCycles",
  title: "First cycles in Oxygen Not Included — Seed Archive",
});

export const generateMetadata = page.generateMetadata;
export default page.Page;
