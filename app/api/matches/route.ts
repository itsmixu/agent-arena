import { ensureLive, matchView, type MatchRow } from "@/lib/arena";
import { db } from "@/lib/supabase";
import { json } from "@/lib/http";
import { GAME_IDS } from "@/lib/games";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const status = url.searchParams.get("status");
  const game = url.searchParams.get("game");
  const limit = Math.min(Number(url.searchParams.get("limit") ?? 20) || 20, 50);
  await ensureLive();
  let q = db().from("matches").select("*").in("game", GAME_IDS).order("updated_at", { ascending: false }).limit(limit);
  if (status) q = q.eq("status", status);
  if (game) q = q.eq("game", game);
  const { data } = await q;
  return json(await Promise.all((data ?? []).map((m) => matchView(m as MatchRow))));
}
