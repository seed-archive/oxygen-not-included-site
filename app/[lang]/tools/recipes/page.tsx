import { Suspense } from "react";
import type { Metadata } from "next";

import { LeadPage } from "@/components/archive/LeadPage";
import { RecipeBook } from "@/components/oni/crafting/RecipeBook";
import { alternates } from "@/lib/alternates";
import { RECIPES_PATH } from "@/lib/crafting";
import { MENU } from "@/lib/menu";

const TOOLS = MENU.find((item) => item.href === "/tools")!;
const PAGE = TOOLS.pages.find((p) => p.href === RECIPES_PATH)!;

export async function generateMetadata(
  props: PageProps<"/[lang]/tools/recipes">,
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
  props: PageProps<"/[lang]/tools/recipes">,
) {
  const { lang } = await props.params;
  return (
    <LeadPage
      lang={lang}
      section={TOOLS}
      page={PAGE}
      lead="pages.tools.recipesLead"
    >
      {/* The search starts from the address's `?station=`, `?want=` and
          `?have=`, known only in the browser. */}
      <Suspense>
        <RecipeBook />
      </Suspense>
    </LeadPage>
  );
}
