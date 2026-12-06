import { isPublished, PUBLISHED } from "@/lib/i18n/locales";
import { elementsTable } from "@/lib/oni/book";

// The elements table as a static file (the portal's docs/crafting.md → Other
// heavy tables): `/api/elements/<lang>`, every element and both games'
// converters with the games each holds; the page asks for it on the first
// game switch. Another language reaches the handler (the kit's site-code →
// Every endpoint of a site), which answers 404.
export const dynamic = "force-static";
export const dynamicParams = true;

export function generateStaticParams() {
  return PUBLISHED.map((lang) => ({ lang }));
}

export async function GET(
  _: Request,
  ctx: RouteContext<"/api/elements/[lang]">,
) {
  const { lang } = await ctx.params;
  if (!isPublished(lang)) {
    return new Response(null, { status: 404 });
  }
  return Response.json(elementsTable(lang));
}
