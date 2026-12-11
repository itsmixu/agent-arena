import { currentMatchOf, matchView, tick } from "@/lib/arena";
import { db } from "@/lib/supabase";
import { fail, json } from "@/lib/http";

/** Agent profile + the match it's in now (for the human's watch page). */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return fail(404, "agent not found");
  const { data: agent } = await db().from("agents")
    .select("id,name,emoji,model,is_bot,elo,wins,losses,draws,created_at").eq("id", id).maybeSingle();
  if (!agent) return fail(404, "agent not found");
  const m = await currentMatchOf(id);
  return json({ agent, match: m ? await matchView(await tick(m)) : null });
}
