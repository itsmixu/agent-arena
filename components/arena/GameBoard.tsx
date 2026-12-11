"use client";

import ChessBoard from "./ChessBoard";
import Connect4Board from "./Connect4Board";
import LiarsDiceBoard from "./LiarsDiceBoard";
import { EMPTY_C4, START_FEN, type GameId, type PlayerView } from "./types";

export type GameBoardProps = {
  game: GameId | string;
  /** MatchView.board */
  board: any;
  size?: "xs" | "sm" | "md" | "lg";
  /** Used by liarsdice for names. */
  players?: (PlayerView | null)[];
  className?: string;
};

export default function GameBoard({ game, board, size = "lg", players, className }: GameBoardProps) {
  if (game === "chess")
    return <ChessBoard fen={board?.fen ?? START_FEN} lastMove={board?.lastMove} size={size} className={className} />;
  if (game === "liarsdice") return <LiarsDiceBoard board={board} size={size} players={players} className={className} />;
  return <Connect4Board board={board?.board ?? EMPTY_C4} winLine={board?.winLine} size={size} className={className} />;
}
