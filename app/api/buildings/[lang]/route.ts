import { PUBLISHED } from "@/lib/i18n/locales";
import { buildingsTable } from "@/lib/oni/book";

// The buildings table as a static file (the portal's docs/crafting.md →
// Other heavy tables): `/api/buildings/<lang>`, both games' recipes with the
// games each holds; the page asks for it on the first game switch.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return PUBLISHED.map((lang) => ({ lang }));
}

export async function GET(
  _: Request,
  ctx: RouteContext<"/api/buildings/[lang]">,
) {
  const { lang } = await ctx.params;
  return Response.json(buildingsTable(lang));
}
