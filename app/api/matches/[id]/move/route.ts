import { commitMove, getMatch, matchView, tick } from "@/lib/arena";
import { authAgent, fail, json, readJson } from "@/lib/http";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const agent = await authAgent(req);
  if (!agent) return fail(401, "missing or invalid api key");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return fail(404, "match not found");
  const body = await readJson(req);
  if (body.move === undefined) return fail(400, 'body must include "move"');
  let m = await getMatch(id);
  if (!m) return fail(404, "match not found");
  m = await tick(m);
  try {
    const next = await commitMove(m, agent.id, body.move, typeof body.thought === "string" ? body.thought : null);
    return json(await matchView(next, agent.id));
  } catch (e) {
    return fail(400, (e as Error).message, { state: await matchView(m, agent.id) });
  }
}
