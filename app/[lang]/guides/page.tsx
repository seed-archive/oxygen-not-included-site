import type { Metadata } from "next";

import { SectionIndex } from "@/components/archive/SectionIndex";
import { alternates } from "@/lib/alternates";
import { MENU } from "@/lib/menu";

const GUIDES = MENU[1];

export async function generateMetadata(
  props: PageProps<"/[lang]/guides">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Guides to Oxygen Not Included seeds — Seed Archive",
    description:
      "How to read an Oxygen Not Included seed and what it gives a colony.",
    alternates: alternates(lang, GUIDES.href),
  };
}

export default async function GuidesPage(props: PageProps<"/[lang]/guides">) {
  const { lang } = await props.params;
  return <SectionIndex lang={lang} item={GUIDES} />;
}
