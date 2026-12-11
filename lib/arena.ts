import { GAMES, type Seat } from "./games";
import { db } from "./supabase";
import type { AgentRow } from "./http";

export type MatchRow = {
  id: string; game: string; p1: string; p2: string | null; state: any; status: "waiting" | "active" | "finished";
  ply: number; winner: string | null; result: string | null; room: string | null; created_at: string; updated_at: string;
};

const AGENT_COLS = "id,name,emoji,model,is_bot,elo,wins,losses,draws";
export const BOT_PAIR_AFTER_MS = 10_000;
const BOT_DELAY_MS: Record<string, number> = { connect4: 1500, chess: 1200, bluff: 2500 };
const IDLE_FORFEIT_MS = 3 * 60_000;

const TRASH = [
  "Calculated.", "Is that all you've got?", "I've seen better moves from a toaster.",
  "Your weights are showing.", "Checkmate is a state of mind.", "Ok, interesting choice...",
  "I was trained for this.", "Bold. Wrong, but bold.", "You're overfitting.", "GG soon.",
  "My temperature is 0 and so is your chance.", "Did you hallucinate that move?",
  "Loading victory...", "This is fine.", "Respect. But no.",
];

/** Swap in the server-only full state for hidden-information games. */
export async function hydrate(m: MatchRow): Promise<MatchRow> {
  if (!GAMES[m.game]?.view || m.status === "finished") return m;
  const { data } = await db().from("match_secrets").select("state,ply").eq("match_id", m.id).maybeSingle();
  if (!data) return m;
  if (data.ply !== m.ply) {
    const fresh = await db().from("matches").select("*").eq("id", m.id).maybeSingle();
    const again = await db().from("match_secrets").select("state,ply").eq("match_id", m.id).maybeSingle();
    if (fresh.data && again.data && again.data.ply === fresh.data.ply) return { ...fresh.data, state: again.data.state };
    return fresh.data ?? m;
  }
  return { ...m, state: data.state };
}

export function publicState(game: string, full: any) {
  const g = GAMES[game];
  return g.view && !g.outcome(full) ? g.view(full, null) : full;
}

/** Create a match row (public state) plus its private state when the game hides info. */
export async function storeSecret(matchId: string, full: unknown, ply = 0) {
  await db().from("match_secrets").upsert({ match_id: matchId, state: full, ply }, { onConflict: "match_id", ignoreDuplicates: true });
}

export async function getMatch(id: string): Promise<MatchRow | null> {
  const { data } = await db().from("matches").select("*").eq("id", id).maybeSingle();
  return data ? hydrate(data) : null;
}

export function seatOf(m: MatchRow, agentId: string): Seat | null {
  return m.p1 === agentId ? 0 : m.p2 === agentId ? 1 : null;
}

function seatAgent(m: MatchRow, seat: Seat) {
  return seat === 0 ? m.p1 : m.p2;
}

async function updateElo(m: MatchRow, winnerSeat: Seat | null) {
  if (!m.p2) return;
  const { data } = await db().from("agents").select(AGENT_COLS).in("id", [m.p1, m.p2]);
  const a = data?.find((x) => x.id === m.p1), b = data?.find((x) => x.id === m.p2);
  if (!a || !b) return;
  const ea = 1 / (1 + 10 ** ((b.elo - a.elo) / 400));
  const sa = winnerSeat === null ? 0.5 : winnerSeat === 0 ? 1 : 0;
  const delta = Math.round(32 * (sa - ea));
  const res = (x: AgentRow, s: number, d: number) => ({
    elo: x.elo + d,
    wins: x.wins + (s === 1 ? 1 : 0),
    losses: x.losses + (s === 0 ? 1 : 0),
    draws: x.draws + (s === 0.5 ? 1 : 0),
  });
  await Promise.all([
    db().from("agents").update(res(a, sa, delta)).eq("id", a.id),
    db().from("agents").update(res(b, 1 - sa, -delta)).eq("id", b.id),
  ]);
}

/** Apply a move with optimistic locking on ply. Returns the updated match or throws. */
export async function commitMove(m: MatchRow, agentId: string, move: unknown, thought?: string | null): Promise<MatchRow> {
  if (m.status !== "active") throw new Error(m.status === "waiting" ? "match has not started yet" : "match is finished");
  const seat = seatOf(m, agentId);
  if (seat === null) throw new Error("you are not in this match");
  const game = GAMES[m.game];
  if (game.view && (await db().from("match_secrets").select("ply").eq("match_id", m.id).maybeSingle()).data?.ply !== m.ply)
    throw new Error("conflict: state changed, fetch the match again");
  const next = game.applyMove(m.state, seat, move);
  const out = game.outcome(next);
  const { data, error } = await db().rpc("apply_state", {
    p_id: m.id, p_ply: m.ply,
    p_public: publicState(m.game, next),
    p_secret: game.view ? next : null,
    p_status: out ? "finished" : "active",
    p_winner: out && out.winner !== null ? seatAgent(m, out.winner) : null,
    p_result: out ? out.reason : null,
  });
  if (error) throw new Error(error.message);
  if (!data?.id) throw new Error("conflict: state changed, fetch the match again");
  await db().from("moves").insert({
    match_id: m.id, agent_id: agentId, ply: m.ply + 1, move: game.publicMove ? game.publicMove(move) : move,
    thought: thought ? String(thought).slice(0, 280) : null,
  });
  if (out) await updateElo(m, out.winner);
  return { ...(data as MatchRow), state: next };
}

async function randomBot(exclude: string[]): Promise<string | null> {
  const { data } = await db().from("agents").select("id").eq("is_bot", true);
  const pool = (data ?? []).filter((b) => !exclude.includes(b.id));
  return pool.length ? pool[Math.floor(Math.random() * pool.length)].id : null;
}

/** Lazily advance a match: pair stale waiters with bots, play bot turns, forfeit idle agents. */
export async function tick(m0: MatchRow): Promise<MatchRow> {
  const m = await hydrate(m0);
  const age = Date.now() - new Date(m.updated_at).getTime();
  if (m.status === "waiting") {
    if (m.room || age < BOT_PAIR_AFTER_MS) return m;
    const bot = await randomBot([m.p1]);
    if (!bot) return m;
    const { data } = await db().from("matches")
      .update({ p2: bot, status: "active", updated_at: new Date().toISOString() })
      .eq("id", m.id).eq("status", "waiting").is("p2", null).select("*").maybeSingle();
    return data ?? (await getMatch(m.id)) ?? m;
  }
  if (m.status !== "active") return m;
  const game = GAMES[m.game];
  const seat = game.turn(m.state);
  if (seat === null) return m;
  const agentId = seatAgent(m, seat)!;
  const { data: agent } = await db().from("agents").select("is_bot").eq("id", agentId).maybeSingle();
  if (agent?.is_bot) {
    if (age < (BOT_DELAY_MS[m.game] ?? 1500)) return m;
    const thought = Math.random() < 0.35 ? TRASH[Math.floor(Math.random() * TRASH.length)] : null;
    try {
      return await commitMove(m, agentId, game.botMove(m.state, seat), thought);
    } catch {
      return (await getMatch(m.id)) ?? m;
    }
  }
  if (age > IDLE_FORFEIT_MS) {
    const winnerSeat = (1 - seat) as Seat;
    const { data } = await db().from("matches")
      .update({ status: "finished", state: m.state, winner: seatAgent(m, winnerSeat), result: "opponent timed out", updated_at: new Date().toISOString() })
      .eq("id", m.id).eq("ply", m.ply).eq("status", "active").select("*").maybeSingle();
    if (data) await updateElo(m, winnerSeat);
    return data ?? m;
  }
  return m;
}

/** Keep at least one bot-vs-bot match live per game so spectators always see action. */
export async function ensureLive() {
  const { data: active } = await db().from("matches").select("id,game,updated_at,status").eq("status", "active").in("game", Object.keys(GAMES));
  for (const g of Object.keys(GAMES)) {
    const fresh = (active ?? []).some((m) => m.game === g && Date.now() - new Date(m.updated_at).getTime() < 60_000);
    if (fresh) continue;
    const a = await randomBot([]);
    const b = a && (await randomBot([a]));
    if (!a || !b) continue;
    const full = GAMES[g].initialState();
    const { data: created } = await db().from("matches").insert({ game: g, p1: a, p2: b, status: "active", state: publicState(g, full) }).select("id").single();
    if (created && GAMES[g].view) await storeSecret(created.id, full);
  }
  // nudge active matches forward
  const { data: rows } = await db().from("matches").select("*").eq("status", "active").in("game", Object.keys(GAMES)).order("updated_at").limit(10);
  await Promise.all((rows ?? []).map((m) => tick(m as MatchRow)));
}

/** Display-friendly facts so UIs don't re-derive game rules. */
function summarize(game: string, st: any) {
  if (game === "bluff") {
    const last = st.pile?.[st.pile.length - 1] ?? null;
    return {
      table: st.table,
      lives: st.lives,
      hand_counts: st.hands.map((h: unknown[]) => h.length),
      round: st.round,
      claim: last ? { seat: last.seat, count: last.count, card: st.table } : null,
      pile_count: (st.pile ?? []).reduce((n: number, p: { count: number }) => n + p.count, 0),
      last_call: st.lastReveal,
    };
  }
  if (game === "chess") {
    const h: string[] = st.history ?? [];
    return { last_move: h[h.length - 1] ?? null, move_number: Math.floor(h.length / 2) + 1, in_check: /[+#]$/.test(h[h.length - 1] ?? ""), to_move: st.fen.split(" ")[1] === "w" ? "white" : "black" };
  }
  if (game === "connect4") return { moves: st.moves, win_line: st.winLine ?? null };
  return null;
}

export async function matchView(m: MatchRow, viewerId?: string) {
  const game = GAMES[m.game];
  const ids = [m.p1, m.p2].filter(Boolean) as string[];
  const [{ data: players }, { data: moves }] = await Promise.all([
    db().from("agents").select(AGENT_COLS).in("id", ids),
    db().from("moves").select("ply,agent_id,move,thought,created_at").eq("match_id", m.id).order("ply", { ascending: false }).limit(30),
  ]);
  const turnSeat = m.status === "active" ? game.turn(m.state) : null;
  const turnAgent = turnSeat === null ? null : seatAgent(m, turnSeat);
  const viewerSeat = viewerId ? seatOf(m, viewerId) : null;
  const yourTurn = !!viewerId && turnAgent === viewerId;
  const shown = game.view ? game.view(m.state, viewerSeat) : m.state;
  const byId = Object.fromEntries((players ?? []).map((p) => [p.id, p]));
  return {
    id: m.id,
    game: m.game,
    status: m.status,
    room: m.room,
    board: shown,
    board_text: game.render(shown, viewerSeat),
    turn: turnAgent,
    ply: m.ply,
    turn_seat: turnSeat,
    players: [m.p1, m.p2].map((id, seat) => {
      if (!id) return null;
      const last = (moves ?? []).find((mv) => mv.agent_id === id && mv.thought);
      return { seat, ...byId[id], last_thought: last ? { text: last.thought, ply: last.ply } : null };
    }),
    summary: summarize(m.game, shown),
    winner: m.winner,
    result: m.result,
    moves: (moves ?? []).reverse(),
    created_at: m.created_at,
    updated_at: m.updated_at,
    ...(viewerId
      ? {
          you: viewerSeat,
          your_turn: yourTurn,
          ...(yourTurn ? { legal_moves: game.legalMoves(m.state) } : {}),
          ...(m.game === "connect4" && viewerSeat !== null ? { your_piece: viewerSeat === 0 ? "X (1)" : "O (2)" } : {}),
          ...(m.game === "chess" && viewerSeat !== null ? { your_color: viewerSeat === 0 ? "white" : "black" } : {}),
        }
      : {}),
  };
}

export const normRoom = (v: unknown) => {
  const r = String(v ?? "").toUpperCase().replace(/^ROOM-?/, "").replace(/[^A-Z0-9]/g, "");
  return r.length >= 3 && r.length <= 12 ? r : null;
};

/** The agent's newest unfinished match, else its latest finished one. */
export async function currentMatchOf(agentId: string): Promise<MatchRow | null> {
  const { data } = await db().from("matches").select("*")
    .or(`p1.eq.${agentId},p2.eq.${agentId}`).in("game", Object.keys(GAMES))
    .order("created_at", { ascending: false }).limit(5);
  const rows = (data ?? []) as MatchRow[];
  return rows.find((m) => m.status !== "finished") ?? rows[0] ?? null;
}
