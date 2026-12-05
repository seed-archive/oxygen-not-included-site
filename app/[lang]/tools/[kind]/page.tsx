import type { Metadata } from "next";
import { MessagesProvider } from "@seed-archive/ui/localization";
import { notFound } from "next/navigation";

import { LeadPage } from "@/components/archive/LeadPage";
import { RecipeBook } from "@/components/oni/crafting/RecipeBook";
import { alternates } from "@/lib/alternates";
import { clientMessages, CRAFTING_MESSAGES } from "@/lib/i18n/server";
import { Game, recipePagePath, RecipePage } from "@/lib/crafting";
import { MENU, pagesOf } from "@/lib/menu";
import { stationSliceFor, stationsFor } from "@/lib/oni/book";

const TOOLS = MENU.find((item) => item.href === "/tools")!;

// Each page's menu entry, its `<title>`, description and lead.
const PAGES: Record<
  RecipePage,
  { title: string; description: string; lead: string }
> = {
  [RecipePage.CRAFTING]: {
    title: "Crafting recipes in Oxygen Not Included — Seed Archive",
    description:
      "What every fabricator makes, from what, how long it takes and what else comes out.",
    lead: "pages.tools.craftingRecipesLead",
  },
  [RecipePage.COOKING]: {
    title: "Cooking recipes in Oxygen Not Included — Seed Archive",
    description:
      "What every kitchen station cooks, from what, and how long it takes.",
    lead: "pages.tools.cookingRecipesLead",
  },
};

const pageOf = (kind: string) =>
  Object.values(RecipePage).includes(kind as RecipePage)
    ? (kind as RecipePage)
    : null;

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.values(RecipePage).map((kind) => ({ kind }));
}

export async function generateMetadata(
  props: PageProps<"/[lang]/tools/[kind]">,
): Promise<Metadata> {
  const { lang, kind } = await props.params;
  const page = pageOf(kind);
  if (!page) {
    notFound();
  }
  return {
    title: PAGES[page].title,
    description: PAGES[page].description,
    alternates: alternates(lang, recipePagePath(page)),
  };
}

export default async function RecipeToolPage(
  props: PageProps<"/[lang]/tools/[kind]">,
) {
  const { lang, kind } = await props.params;
  const page = pageOf(kind);
  if (!page) {
    notFound();
  }
  const entry = pagesOf(TOOLS).find((p) => p.href === recipePagePath(page))!;
  // Each game's stations, and the base game's first station's recipes as the
  // first view (the portal's docs/crafting.md → The data).
  const stations = {
    [Game.BASE]: stationsFor(page, Game.BASE),
    [Game.SPACED_OUT]: stationsFor(page, Game.SPACED_OUT),
  };
  const first = stationSliceFor(
    page,
    Game.BASE,
    stations[Game.BASE][0].slug,
    lang,
  )!;
  return (
    <LeadPage lang={lang} section={TOOLS} page={entry} lead={PAGES[page].lead}>
      <MessagesProvider messages={clientMessages(lang, CRAFTING_MESSAGES)}>
        <RecipeBook page={page} lang={lang} stations={stations} first={first} />
      </MessagesProvider>
    </LeadPage>
  );
}
