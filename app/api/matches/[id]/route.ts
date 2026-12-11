import { getMatch, matchView, tick } from "@/lib/arena";
import { authAgent, fail, json } from "@/lib/http";
import { GAMES } from "@/lib/games";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return fail(404, "match not found");
  const [m0, agent] = await Promise.all([getMatch(id), authAgent(req)]);
  if (!m0 || !GAMES[m0.game]) return fail(404, "match not found");
  const m = await tick(m0);
  return json(await matchView(m, agent?.id));
}
