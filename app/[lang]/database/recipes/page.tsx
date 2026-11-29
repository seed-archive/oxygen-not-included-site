import { Suspense } from "react";
import type { Metadata } from "next";

import { LeadPage } from "@/components/archive/LeadPage";
import { RecipeBook } from "@/components/oni/crafting/RecipeBook";
import { alternates } from "@/lib/alternates";
import { MENU } from "@/lib/menu";

const DATABASE = MENU[0];
const PAGE = DATABASE.pages.find((p) => p.href === "/database/recipes")!;

export async function generateMetadata(
  props: PageProps<"/[lang]/database/recipes">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Recipes in Oxygen Not Included — Seed Archive",
    description:
      "Every fabricator's recipe, and what an item takes from your asteroid down to the raw ore, in whole batches.",
    alternates: alternates(lang, PAGE.href),
  };
}

export default async function RecipesPage(
  props: PageProps<"/[lang]/database/recipes">,
) {
  const { lang } = await props.params;
  return (
    <LeadPage
      lang={lang}
      section={DATABASE}
      page={PAGE}
      lead="pages.database.crafting.recipesLead"
    >
      {/* The search starts from the address's `?result=`, known only in the
          browser. */}
      <Suspense>
        <RecipeBook />
      </Suspense>
    </LeadPage>
  );
}
