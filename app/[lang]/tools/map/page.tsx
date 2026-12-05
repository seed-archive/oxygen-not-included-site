import { Suspense } from "react";
import type { Metadata } from "next";
import { MessagesProvider } from "@seed-archive/ui/localization";

import { MapScreen } from "@/components/oni/MapScreen";
import { alternates } from "@/lib/alternates";
import { clientMessages, MAP_MESSAGES } from "@/lib/i18n/server";

export async function generateMetadata(
  props: PageProps<"/[lang]/tools/map">,
): Promise<Metadata> {
  const { lang } = await props.params;
  return {
    title: "Oxygen Not Included seed map — Seed Archive",
    description:
      "The map of any Oxygen Not Included seed: its asteroids, their biomes and geysers.",
    alternates: alternates(lang, "/tools/map"),
  };
}

export default async function MapPage(props: PageProps<"/[lang]/tools/map">) {
  const { lang } = await props.params;
  // The map reads its seed from the address, which is known only in the
  // browser.
  return (
    <MessagesProvider messages={clientMessages(lang, MAP_MESSAGES)}>
      <Suspense>
        <MapScreen />
      </Suspense>
    </MessagesProvider>
  );
}
