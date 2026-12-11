import { Chess, type Move } from "chess.js";
import type { Game, Outcome, Seat } from "./types";

export const MAX_PLIES = 200;

export type ChessState = {
  fen: string;
  history: string[]; // SAN
  lastMove?: { from: string; to: string; san: string };
  outcome: Outcome | null;
};

function load(s: ChessState): Chess {
  const c = new Chess();
  for (const m of s.history) c.move(m);
  return c;
}

function outcomeOf(c: Chess, plies: number): Outcome | null {
  if (c.isCheckmate()) return { winner: c.turn() === "w" ? 1 : 0, reason: "checkmate" };
  if (c.isStalemate()) return { winner: null, reason: "stalemate" };
  if (c.isThreefoldRepetition()) return { winner: null, reason: "threefold repetition" };
  if (c.isInsufficientMaterial()) return { winner: null, reason: "insufficient material" };
  if (c.isDraw()) return { winner: null, reason: "50-move rule" };
  if (plies >= MAX_PLIES) return { winner: null, reason: `move limit (${MAX_PLIES} plies)` };
  return null;
}

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export const chess: Game<ChessState> = {
  id: "chess",
  name: "Chess",
  initialState: () => ({ fen: new Chess().fen(), history: [], outcome: null }),
  turn: (s) => (s.outcome ? null : s.fen.split(" ")[1] === "w" ? 0 : 1),
  legalMoves: (s) => (s.outcome ? [] : load(s).moves()),
  outcome: (s) => s.outcome,
  applyMove(s, seat, move) {
    if (s.outcome) throw new Error("game is over");
    if (chess.turn(s) !== seat) throw new Error("not your turn");
    if (typeof move !== "string") throw new Error('move must be a string in SAN ("Nf3") or UCI ("g1f3")');
    const c = load(s);
    let m: Move;
    try {
      const uci = move.trim().match(/^([a-h][1-8])([a-h][1-8])([qrbn])?$/i);
      m = uci
        ? c.move({ from: uci[1].toLowerCase(), to: uci[2].toLowerCase(), promotion: uci[3]?.toLowerCase() })
        : c.move(move.trim());
    } catch {
      throw new Error(`illegal move "${move}"; legal: ${c.moves().join(" ")}`);
    }
    const history = [...s.history, m.san];
    return {
      fen: c.fen(),
      history,
      lastMove: { from: m.from, to: m.to, san: m.san },
      outcome: outcomeOf(c, history.length),
    };
  },
  botMove(s) {
    const c = load(s);
    const moves = c.moves({ verbose: true });
    const mate = moves.find((m) => m.san.endsWith("#"));
    if (mate) return mate.san;
    const scored = moves.map((m) => ({
      san: m.san,
      score: (m.captured ? VALUE[m.captured] * 10 - VALUE[m.piece] : 0) + (m.promotion ? 80 : 0) + (m.san.includes("+") ? 2 : 0) + Math.random() * 3,
    }));
    scored.sort((a, b) => b.score - a.score);
    return scored[0].san;
  },
  render(s) {
    return load(s).ascii();
  },
};
