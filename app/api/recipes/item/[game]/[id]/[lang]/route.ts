import { PUBLISHED } from "@/lib/i18n/locales";
import { Game } from "@/lib/crafting";
import { cardParams, cardSliceFor } from "@/lib/oni/book";

// An item's card as a static file (the portal's docs/crafting.md → The data):
// `/api/recipes/item/<game>/<id>/<lang>`, the item's whole tree, its first
// `CARD_ROWS` makers and users and the counts left. The game is a segment, as
// on the station's address: the base game and Spaced Out! are two books.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return cardParams().flatMap(({ game, id }) =>
    PUBLISHED.map((lang) => ({ game, id, lang })),
  );
}

export async function GET(
  _: Request,
  ctx: RouteContext<"/api/recipes/item/[game]/[id]/[lang]">,
) {
  const { game, id, lang } = await ctx.params;
  const slice = cardSliceFor(game as Game, id, lang);
  if (!slice) {
    return new Response(null, { status: 404 });
  }
  return Response.json(slice);
}
