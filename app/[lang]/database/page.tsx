import type { Metadata } from "next";

import { SectionIndex } from "@/components/archive/SectionIndex";
import { alternates } from "@/lib/alternates";
import { MENU } from "@/lib/menu";

const DATABASE = MENU[0];

export async function generateMetadata(
  props: PageProps<"/[lang]/database">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Database of Oxygen Not Included — Seed Archive",
    description: "What the worlds of Oxygen Not Included hold, type by type.",
    alternates: alternates(lang, DATABASE.href),
  };
}

export default async function DatabasePage(
  props: PageProps<"/[lang]/database">,
) {
  const { lang } = await props.params;
  return <SectionIndex lang={lang} item={DATABASE} />;
}
