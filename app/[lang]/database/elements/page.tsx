import type { Metadata } from "next";
import { MessagesProvider } from "@seed-archive/ui/localization";

import { LeadPage } from "@/components/archive/LeadPage";
import { ElementTable } from "@/components/oni/crafting/ElementTable";
import { alternates } from "@/lib/alternates";
import { clientMessages, CRAFTING_MESSAGES } from "@/lib/i18n/server";
import { Game } from "@/lib/crafting";
import { MENU, pagesOf } from "@/lib/menu";
import { elementIds, elementsTable, tableInGame } from "@/lib/oni/book";

const DATABASE = MENU[0];
const PAGE = pagesOf(DATABASE).find((p) => p.href === "/database/elements")!;

export async function generateMetadata(
  props: PageProps<"/[lang]/database/elements">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Elements in Oxygen Not Included — Seed Archive",
    description:
      "Every element, whether an asteroid holds it, and the recipes and converters that make it.",
    alternates: alternates(lang, PAGE.href),
  };
}

export default async function ElementsPage(
  props: PageProps<"/[lang]/database/elements">,
) {
  const { lang } = await props.params;
  return (
    <LeadPage
      lang={lang}
      section={DATABASE}
      page={PAGE}
      lead="pages.database.crafting.elementsLead"
    >
      <MessagesProvider messages={clientMessages(lang, CRAFTING_MESSAGES)}>
        <ElementTable
          lang={lang}
          first={tableInGame(elementsTable(lang), Game.BASE, elementIds(lang))}
        />
      </MessagesProvider>
    </LeadPage>
  );
}
