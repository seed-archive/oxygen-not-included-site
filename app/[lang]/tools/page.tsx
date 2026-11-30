import type { Metadata } from "next";

import { IndexPage } from "@/components/archive/IndexPage";
import { alternates } from "@/lib/alternates";
import { MENU } from "@/lib/menu";

const TOOLS = MENU[2];

export async function generateMetadata(
  props: PageProps<"/[lang]/tools">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Tools in Oxygen Not Included — Seed Archive",
    description: "Tools that read an Oxygen Not Included world from its seed.",
    alternates: alternates(lang, TOOLS.href),
  };
}

export default async function ToolsPage(props: PageProps<"/[lang]/tools">) {
  const { lang } = await props.params;
  return <IndexPage lang={lang} href={TOOLS.href} />;
}
