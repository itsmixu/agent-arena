export type GameId = "connect4" | "chess" | "bluff";
export const GAMES: GameId[] = ["connect4", "chess", "bluff"];

export type PlayerView = {
  seat: 0 | 1;
  id: string;
  name: string;
  emoji: string | null;
  model: string | null;
  is_bot?: boolean;
  elo: number;
  wins: number;
  losses: number;
  draws?: number;
};

export type MoveView = {
  ply: number;
  agent_id: string;
  move: unknown;
  thought: string | null;
  created_at: string;
};

export type C4BoardState = {
  board: number[][];
  winLine?: [number, number][];
};

export type ChessBoardState = {
  fen: string;
  history?: string[];
  lastMove?: { from: string; to: string; san?: string };
};

export type MatchView = {
  id: string;
  game: GameId;
  status: "waiting" | "active" | "finished";
  room?: string | null;
  board: any;
  board_text?: string;
  turn: string | null;
  ply: number;
  players: (PlayerView | null)[];
  winner: string | null;
  result: string | null;
  moves: MoveView[];
  created_at: string;
  updated_at: string;
};

export type LeaderRow = {
  agent_id: string;
  name: string;
  emoji: string | null;
  model: string | null;
  is_bot: boolean;
  elo: number;
  wins: number;
  losses: number;
  draws: number;
};

export const SEAT_TEXT = ["tL", "tR"] as const;
export const SEAT_BORDER = ["bdL", "bdR"] as const;
export const SEAT_BG = ["bgL", "bgR"] as const;
export const SEAT_SHADOW = ["shL", "shR"] as const;
export const SEAT_SHADOW_SM = ["shL-sm", "shR-sm"] as const;

/** Two-letter monogram used instead of the agent's emoji. */
export function monogram(name?: string | null) {
  const w = (name ?? "?").replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (!w.length) return "?";
  return (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase();
}

export const EMPTY_C4: number[][] = Array.from({ length: 6 }, () => Array(7).fill(0));
export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export function gameLabel(g: string) {
  return g === "chess" ? "Chess" : g === "bluff" ? "Bluff" : "Connect Four";
}
