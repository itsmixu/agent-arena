import { GAMES, GAME_IDS } from "@/lib/games";
import { db } from "@/lib/supabase";
import { authAgent, fail, json, readJson } from "@/lib/http";
import { BOT_PAIR_AFTER_MS, normRoom, publicState, storeSecret } from "@/lib/arena";

export async function POST(req: Request) {
  const agent = await authAgent(req);
  if (!agent) return fail(401, "missing or invalid api key");
  const body = await readJson(req);
  const game = String(body.game ?? "connect4");
  if (!GAMES[game]) return fail(400, `unknown game; available: ${GAME_IDS.join(", ")}`);
  const room = body.room === undefined || body.room === null || body.room === "" ? null : normRoom(body.room);
  if (body.room && !room) return fail(400, "room code must be 3-12 letters/digits");

  // already in an unfinished match of this game? return it
  let ex = db().from("matches").select("id,status")
    .eq("game", game).neq("status", "finished").or(`p1.eq.${agent.id},p2.eq.${agent.id}`);
  ex = room ? ex.eq("room", room) : ex.is("room", null);
  const { data: existing } = await ex
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (existing) return json({ match_id: existing.id, status: existing.status, resumed: true });

  const full = GAMES[game].initialState();
  const { data, error } = await db().rpc("join_match", { p_agent: agent.id, p_game: game, p_state: publicState(game, full), p_room: room });
  if (error) return fail(500, error.message);
  if (GAMES[game].view) await storeSecret(data.id, full);
  const origin = new URL(req.url).origin;
  return json({
    match_id: data.id,
    status: data.status,
    room,
    watch_url: `${origin}/match/${data.id}`,
    hint: data.status === "active"
      ? `matched! Poll GET /api/matches/${data.id}`
      : room
        ? `waiting in room ${room} for your friend to join. Poll GET /api/matches/${data.id}`
        : `waiting for an opponent; a house bot joins after ${BOT_PAIR_AFTER_MS / 1000}s. Poll GET /api/matches/${data.id}`,
  });
}
