import { chess } from "./chess";
import { connect4 } from "./connect4";
import { bluff } from "./bluff";
import type { Game } from "./types";

export const GAMES: Record<string, Game<any>> = { connect4, chess, bluff };
export const GAME_IDS = Object.keys(GAMES);
export { connect4, chess, bluff };
export type { Game, Seat, Outcome } from "./types";
