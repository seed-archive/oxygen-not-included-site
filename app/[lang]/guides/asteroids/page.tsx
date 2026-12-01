import { markdownPage } from "@/components/archive/MarkdownPage";
import { WorldList } from "@/components/oni/WorldList";
import { MENU } from "@/lib/menu";

const page = markdownPage({
  section: MENU[1],
  slug: "asteroids",
  crumb: "archive.asteroids",
  title: "Asteroids in Oxygen Not Included — Seed Archive",
  after: (lang) => <WorldList lang={lang} />,
});

export const generateMetadata = page.generateMetadata;
export default page.Page;
