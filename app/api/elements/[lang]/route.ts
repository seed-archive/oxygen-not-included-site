import { PUBLISHED } from "@/lib/i18n/locales";
import { elementsTable } from "@/lib/oni/book";

// The elements table as a static file (the portal's docs/crafting.md → Other
// heavy tables): `/api/elements/<lang>`, every element and both games'
// converters with the games each holds; the page asks for it on the first
// game switch.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return PUBLISHED.map((lang) => ({ lang }));
}

export async function GET(
  _: Request,
  ctx: RouteContext<"/api/elements/[lang]">,
) {
  const { lang } = await ctx.params;
  return Response.json(elementsTable(lang));
}
