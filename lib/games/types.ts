export type Seat = 0 | 1;

export type Outcome = { winner: Seat | null; reason: string };

export interface Game<S = unknown> {
  id: string;
  name: string;
  initialState(): S;
  /** Whose turn it is, or null when the game is over. */
  turn(state: S): Seat | null;
  legalMoves(state: S): string[] | number[];
  /** Throws Error with a helpful message on illegal moves. */
  applyMove(state: S, seat: Seat, move: unknown): S;
  outcome(state: S): Outcome | null;
  botMove(state: S, seat: Seat): unknown;
  /** Plain-text board for agents. */
  render(state: S, seat?: Seat | null): string;
  /** Redact hidden info for a viewer (seat null = public: no hidden info at all). Games with this keep full state server-only. */
  view?(state: S, seat: Seat | null): S;
  /** What may be stored publicly in the moves log for this move. */
  publicMove?(move: unknown): unknown;
}
