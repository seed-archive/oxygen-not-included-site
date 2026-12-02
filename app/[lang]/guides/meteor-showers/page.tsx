import { markdownPage } from "@/components/archive/MarkdownPage";
import { MeteorTables } from "@/components/oni/MeteorTables";
import { MENU } from "@/lib/menu";

const page = markdownPage({
  section: MENU[1],
  slug: "meteor-showers",
  crumb: "archive.meteorShowers",
  title: "Meteor showers in Oxygen Not Included — Seed Archive",
  after: (lang) => <MeteorTables lang={lang} />,
});

export const generateMetadata = page.generateMetadata;
export default page.Page;
