import type { Metadata } from "next";
import { MessagesProvider } from "@seed-archive/ui/localization";

import { LeadPage } from "@/components/archive/LeadPage";
import { BuildingTable } from "@/components/oni/crafting/BuildingTable";
import { alternates } from "@/lib/alternates";
import { clientMessages, CRAFTING_MESSAGES } from "@/lib/i18n/server";
import { MENU, pagesOf } from "@/lib/menu";
import { CRAFTING_DATA } from "@/lib/oni/crafting";

const DATABASE = MENU[0];
const PAGE = pagesOf(DATABASE).find((p) => p.href === "/database/buildings")!;

export async function generateMetadata(
  props: PageProps<"/[lang]/database/buildings">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Buildings in Oxygen Not Included — Seed Archive",
    description:
      "What every building is made of, what research opens it, and what each converter turns into what every second.",
    alternates: alternates(lang, PAGE.href),
  };
}

export default async function BuildingsPage(
  props: PageProps<"/[lang]/database/buildings">,
) {
  const { lang } = await props.params;
  return (
    <LeadPage
      lang={lang}
      section={DATABASE}
      page={PAGE}
      lead="pages.database.crafting.buildingsLead"
    >
      <MessagesProvider messages={clientMessages(lang, CRAFTING_MESSAGES)}>
        <BuildingTable data={CRAFTING_DATA} />
      </MessagesProvider>
    </LeadPage>
  );
}
