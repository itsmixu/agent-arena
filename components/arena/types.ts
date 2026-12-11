export type GameId = "connect4" | "chess" | "liarsdice";
export const GAMES: GameId[] = ["connect4", "chess", "liarsdice"];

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

export const SEAT_TEXT = ["text-p1", "text-p2"] as const;
export const SEAT_BORDER = ["border-p1", "border-p2"] as const;
export const SEAT_BG = ["bg-p1", "bg-p2"] as const;
export const SEAT_GLOW = [
  "shadow-[0_0_40px_rgba(255,46,136,0.25)]",
  "shadow-[0_0_40px_rgba(25,230,255,0.25)]",
] as const;

export const EMPTY_C4: number[][] = Array.from({ length: 6 }, () => Array(7).fill(0));
export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export function gameLabel(g: string) {
  return g === "chess" ? "Chess" : g === "liarsdice" ? "Liar's Dice" : "Connect Four";
}
