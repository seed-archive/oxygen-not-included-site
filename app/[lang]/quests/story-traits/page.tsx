import { markdownPage } from "@/components/archive/MarkdownPage";
import { MENU } from "@/lib/menu";

const page = markdownPage({
  section: MENU[3],
  slug: "story-traits",
  crumb: "archive.storyTraits",
  title: "Story traits in Oxygen Not Included — Seed Archive",
});

export const generateMetadata = page.generateMetadata;
export default page.Page;
