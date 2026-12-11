"use client";

import ChessBoard from "./ChessBoard";
import Connect4Board from "./Connect4Board";
import { EMPTY_C4, START_FEN, type GameId } from "./types";

export type GameBoardProps = {
  game: GameId | string;
  /** MatchView.board */
  board: any;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
};

export default function GameBoard({ game, board, size = "lg", className }: GameBoardProps) {
  if (game === "chess")
    return <ChessBoard fen={board?.fen ?? START_FEN} lastMove={board?.lastMove} size={size} className={className} />;
  return <Connect4Board board={board?.board ?? EMPTY_C4} winLine={board?.winLine} size={size} className={className} />;
}
