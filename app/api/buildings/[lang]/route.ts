import { isPublished, PUBLISHED } from "@/lib/i18n/locales";
import { buildingsTable } from "@/lib/oni/book";

// The buildings table as a static file (the portal's docs/crafting.md →
// Other heavy tables): `/api/buildings/<lang>`, both games' recipes with the
// games each holds; the page asks for it on the first game switch. Another
// language reaches the handler (the kit's site-code → Every endpoint of a
// site), which answers 404.
export const dynamic = "force-static";
export const dynamicParams = true;

export function generateStaticParams() {
  return PUBLISHED.map((lang) => ({ lang }));
}

export async function GET(
  _: Request,
  ctx: RouteContext<"/api/buildings/[lang]">,
) {
  const { lang } = await ctx.params;
  if (!isPublished(lang)) {
    return new Response(null, { status: 404 });
  }
  return Response.json(buildingsTable(lang));
}
