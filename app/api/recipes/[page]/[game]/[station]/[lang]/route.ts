import { Game, isGame, isRecipePage, RecipePage } from "@/lib/crafting";
import { isPublished, PUBLISHED } from "@/lib/i18n/locales";
import { stationSliceFor, stationsFor } from "@/lib/oni/book";

// One station's recipes as a static file (the portal's docs/crafting.md → The
// data): `/api/recipes/<page>/<game>/<station>/<lang>`, built for every page,
// game, station and published language; the data changes only with a deploy.
// Any other address reaches the handler (the kit's site-code → Every endpoint
// of a site), which answers 404.
export const dynamic = "force-static";
export const dynamicParams = true;

export function generateStaticParams() {
  return Object.values(RecipePage).flatMap((page) =>
    Object.values(Game).flatMap((game) =>
      stationsFor(page, game).flatMap(({ slug }) =>
        PUBLISHED.map((lang) => ({ page, game, station: slug, lang })),
      ),
    ),
  );
}

export async function GET(
  _: Request,
  ctx: RouteContext<"/api/recipes/[page]/[game]/[station]/[lang]">,
) {
  const { page, game, station, lang } = await ctx.params;
  const slice =
    isRecipePage(page) && isGame(game) && isPublished(lang)
      ? stationSliceFor(page, game, station, lang)
      : null;
  if (!slice) {
    return new Response(null, { status: 404 });
  }
  return Response.json(slice);
}
