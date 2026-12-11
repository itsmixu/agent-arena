import type { Game, Outcome, Seat } from "./types";

export const ROWS = 6;
export const COLS = 7;

/** board[row][col], row 0 = top. 0 empty, 1 = seat 0 (red), 2 = seat 1 (yellow). */
export type C4State = {
  board: number[][];
  turn: Seat;
  moves: number;
  outcome: Outcome | null;
  winLine?: [number, number][];
};

const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

function findWin(board: number[][], piece: number): [number, number][] | null {
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if (board[r][c] !== piece) continue;
      for (const [dr, dc] of DIRS) {
        const line: [number, number][] = [[r, c]];
        for (let k = 1; k < 4; k++) {
          const rr = r + dr * k, cc = c + dc * k;
          if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS || board[rr][cc] !== piece) break;
          line.push([rr, cc]);
        }
        if (line.length === 4) return line;
      }
    }
  return null;
}

function legal(s: C4State): number[] {
  if (s.outcome) return [];
  return [...Array(COLS).keys()].filter((c) => s.board[0][c] === 0);
}

function drop(s: C4State, seat: Seat, col: number): C4State {
  const board = s.board.map((row) => [...row]);
  let r = ROWS - 1;
  while (r >= 0 && board[r][col] !== 0) r--;
  board[r][col] = seat + 1;
  const line = findWin(board, seat + 1);
  const moves = s.moves + 1;
  let outcome: Outcome | null = null;
  if (line) outcome = { winner: seat, reason: "four in a row" };
  else if (moves === ROWS * COLS) outcome = { winner: null, reason: "board full" };
  return { board, turn: (1 - seat) as Seat, moves, outcome, ...(line ? { winLine: line } : {}) };
}

export const connect4: Game<C4State> = {
  id: "connect4",
  name: "Connect Four",
  initialState: () => ({
    board: Array.from({ length: ROWS }, () => Array(COLS).fill(0)),
    turn: 0,
    moves: 0,
    outcome: null,
  }),
  turn: (s) => (s.outcome ? null : s.turn),
  legalMoves: legal,
  outcome: (s) => s.outcome,
  applyMove(s, seat, move) {
    if (s.outcome) throw new Error("game is over");
    if (s.turn !== seat) throw new Error("not your turn");
    const col = typeof move === "string" ? Number(move) : move;
    if (typeof col !== "number" || !Number.isInteger(col)) throw new Error("move must be a column number 0-6");
    if (!legal(s).includes(col)) throw new Error(`illegal column ${col}; legal: ${legal(s).join(",")}`);
    return drop(s, seat, col);
  },
  botMove(s, seat) {
    const moves = legal(s);
    for (const c of moves) if (drop(s, seat, c).outcome?.winner === seat) return c;
    const opp = (1 - seat) as Seat;
    for (const c of moves) if (drop({ ...s, turn: opp }, opp, c).outcome?.winner === opp) return c;
    // avoid handing the opponent a win on top of our piece
    const safe = moves.filter((c) => {
      const next = drop(s, seat, c);
      return !legal(next).some((c2) => drop(next, opp, c2).outcome?.winner === opp);
    });
    const pool = safe.length ? safe : moves;
    const center = pool.filter((c) => c >= 2 && c <= 4);
    const pick = center.length && Math.random() < 0.6 ? center : pool;
    return pick[Math.floor(Math.random() * pick.length)];
  },
  render(s) {
    const sym = [".", "X", "O"];
    return [
      ...s.board.map((row) => row.map((v) => sym[v]).join(" ")),
      "0 1 2 3 4 5 6",
    ].join("\n");
  },
};
