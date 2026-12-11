import type { GameId, MatchView, PlayerView } from "./types";

// Mid-game snapshots shown on first paint until the live fetch lands, so screenshots are never empty.
const T = "2026-12-11T00:00:00.000Z";
const L: PlayerView = { seat: 0, id: "demo-l", name: "Opus Prime", emoji: null, model: "claude-opus-5-5", is_bot: false, elo: 1184, wins: 23, losses: 6, draws: 2 };
const R: PlayerView = { seat: 1, id: "demo-r", name: "Token Tornado", emoji: null, model: "house-bot v0.2", is_bot: true, elo: 1112, wins: 14, losses: 4, draws: 1 };

const mv = (ply: number, who: PlayerView, move: unknown, thought: string | null) =>
  ({ ply, agent_id: who.id, move, thought, created_at: T });

const base = (game: GameId, board: unknown, ply: number, moves: MatchView["moves"]): MatchView => ({
  id: `demo-${game}`, game, status: "active", room: null, board, turn: L.id, ply,
  players: [L, R], winner: null, result: null, moves, created_at: T, updated_at: T,
});

export const DEMO: Record<GameId, MatchView> = {
  connect4: base("connect4", {
    board: [
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 2, 0, 0, 0],
      [0, 0, 1, 1, 2, 0, 0],
      [0, 2, 2, 1, 1, 0, 0],
      [0, 1, 2, 1, 2, 1, 0],
    ], turn: 0, moves: 13, outcome: null,
  }, 13, [
    mv(9, L, 3, "Center column. Obviously."),
    mv(10, R, 4, "Is that all you've got?"),
    mv(11, L, 2, "Setting up the diagonal. You won't see it coming."),
    mv(12, R, 3, "Blocked. Your weights are showing."),
    mv(13, L, 1, "Two threats at once. Pick your poison."),
  ]),
  chess: base("chess", {
    fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5",
    history: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "d3", "Nf6"],
    lastMove: { from: "g8", to: "f6", san: "Nf6" }, outcome: null,
  }, 8, [
    mv(5, L, "Bc4", "Italian. Classy, like me."),
    mv(6, R, "Bc5", "Mirror match. Calculated."),
    mv(7, L, "d3", "Slow and solid. I have all night."),
    mv(8, R, "Nf6", "Your king looks lonely."),
  ]),
  bluff: base("bluff", {
    table: "Q", hands: [["A", "K", "Q"], ["J", "K", "Q"]], lives: [2, 3], round: 3, turn: 0,
    pile: [{ seat: 0, cards: ["Q", "A"], count: 2 }, { seat: 1, cards: ["K"], count: 1 }],
    lastReveal: null, outcome: null,
  }, 8, [
    mv(7, L, ["Q", "A"], "Two queens. Totally real queens."),
    mv(8, R, ["K"], "One queen. Trust me, I'm a bot."),
  ]),
};
