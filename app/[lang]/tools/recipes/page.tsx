import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";

import { LeadPage } from "@/components/archive/LeadPage";
import { alternates } from "@/lib/alternates";
import { RECIPES_PATH } from "@/lib/crafting";
import { localePath } from "@/lib/i18n/locales";
import { MENU } from "@/lib/menu";

const TOOLS = MENU.find((item) => item.href === "/tools")!;
const PAGE = TOOLS.pages.find((p) => p.href === RECIPES_PATH)!;
const [CRAFTING, COOKING] = PAGE.pages!;

export async function generateMetadata(
  props: PageProps<"/[lang]/tools/recipes">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Recipes in Oxygen Not Included — Seed Archive",
    description:
      "Every fabricator's recipe and every kitchen's, with what each takes from your asteroid down to the raw ore.",
    alternates: alternates(lang, PAGE.href),
  };
}

// The recipe tool's group page: its lead links the crafting and the cooking
// pages.
export default async function RecipesPage(
  props: PageProps<"/[lang]/tools/recipes">,
) {
  const { lang } = await props.params;
  return (
    <LeadPage
      lang={lang}
      section={TOOLS}
      page={PAGE}
      lead="pages.tools.recipesLead"
      tags={{
        crafting: (chunks: ReactNode[]) => (
          <Link href={localePath(lang, CRAFTING.href)}>{chunks}</Link>
        ),
        cooking: (chunks: ReactNode[]) => (
          <Link href={localePath(lang, COOKING.href)}>{chunks}</Link>
        ),
      }}
    />
  );
}
