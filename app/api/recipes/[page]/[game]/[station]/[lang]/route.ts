import { Game, RecipePage } from "@/lib/crafting";
import { PUBLISHED } from "@/lib/i18n/locales";
import { stationSliceFor, stationsFor } from "@/lib/oni/book";

// One station's recipes as a static file (the portal's docs/crafting.md → The
// data): `/api/recipes/<page>/<game>/<station>/<lang>`, built for every page,
// game, station and published language; the data changes only with a deploy.
export const dynamic = "force-static";
export const dynamicParams = false;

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
  const slice = stationSliceFor(
    page as RecipePage,
    game as Game,
    station,
    lang,
  );
  if (!slice) {
    return new Response(null, { status: 404 });
  }
  return Response.json(slice);
}
