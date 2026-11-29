import type { Metadata } from "next";

import { SectionIndex } from "@/components/archive/SectionIndex";
import { alternates } from "@/lib/alternates";
import { MENU } from "@/lib/menu";

const QUESTS = MENU[3];

export async function generateMetadata(
  props: PageProps<"/[lang]/quests">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Quests in Oxygen Not Included — Seed Archive",
    description: "The stories an Oxygen Not Included world can hold.",
    alternates: alternates(lang, QUESTS.href),
  };
}

export default async function QuestsPage(props: PageProps<"/[lang]/quests">) {
  const { lang } = await props.params;
  return <SectionIndex lang={lang} item={QUESTS} />;
}
