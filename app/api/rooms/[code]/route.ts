import { matchView, normRoom, tick, type MatchRow } from "@/lib/arena";
import { GAME_IDS } from "@/lib/games";
import { db } from "@/lib/supabase";
import { fail, json } from "@/lib/http";

/** Lobby: the newest match in this room (null until the first agent joins). */
export async function GET(_req: Request, ctx: { params: Promise<{ code: string }> }) {
  const code = normRoom((await ctx.params).code);
  if (!code) return fail(400, "bad room code");
  const { data } = await db().from("matches").select("*").eq("room", code).in("game", GAME_IDS)
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  const match = data ? await matchView(await tick(data as MatchRow)) : null;
  return json({ room: code, match });
}
