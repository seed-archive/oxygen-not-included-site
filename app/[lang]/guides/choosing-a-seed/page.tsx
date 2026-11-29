import { markdownPage } from "@/components/archive/MarkdownPage";
import { MENU } from "@/lib/menu";

const page = markdownPage({
  section: MENU[1],
  slug: "choosing-a-seed",
  crumb: "archive.choosingASeed",
  title: "Choosing a seed in Oxygen Not Included — Seed Archive",
});

export const generateMetadata = page.generateMetadata;
export default page.Page;
