import { chess } from "./chess";
import { connect4 } from "./connect4";
import { liarsdice } from "./liarsdice";
import type { Game } from "./types";

export const GAMES: Record<string, Game<any>> = { connect4, chess, liarsdice };
export const GAME_IDS = Object.keys(GAMES);
export { connect4, chess, liarsdice };
export type { Game, Seat, Outcome } from "./types";
