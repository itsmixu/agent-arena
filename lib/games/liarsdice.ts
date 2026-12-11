import type { Game, Outcome, Seat } from "./types";

export const START_DICE = 4;

export type Bid = { qty: number; face: number; seat: Seat };
export type Reveal = { dice: [number[], number[]]; bid: Bid; caller: Seat; count: number; loser: Seat; round: number };

export type LDState = {
  dice: [number[], number[]]; // hidden from the opponent; null entries when redacted
  round: number;
  turn: Seat;
  bid: Bid | null;
  bids: Bid[]; // this round
  lastReveal: Reveal | null;
  outcome: Outcome | null;
  hidden?: boolean;
};

const roll = (n: number) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 6)).sort();
const total = (s: LDState) => s.dice[0].length + s.dice[1].length;

function parse(move: unknown): { call: true } | { qty: number; face: number } {
  if (typeof move === "string") {
    const t = move.trim().toLowerCase();
    if (["liar", "call", "challenge"].includes(t)) return { call: true };
    const m = t.match(/^(\d+)\s*[x×*\s]\s*(\d)s?$/);
    if (m) return { qty: Number(m[1]), face: Number(m[2]) };
  } else if (move && typeof move === "object") {
    const o = move as Record<string, unknown>;
    if (o.call || o.liar) return { call: true };
    const arr = Array.isArray(o.bid) ? o.bid : null;
    const qty = Number(arr ? arr[0] : o.qty ?? o.quantity);
    const face = Number(arr ? arr[1] : o.face);
    if (Number.isInteger(qty) && Number.isInteger(face)) return { qty, face };
  }
  throw new Error('move must be a bid like "3x5" (three 5s) or {"qty":3,"face":5}, or "liar" to call the previous bid');
}

const beats = (b: { qty: number; face: number }, prev: Bid | null) =>
  !prev || b.qty > prev.qty || (b.qty === prev.qty && b.face > prev.face);

function legal(s: LDState): string[] {
  if (s.outcome) return [];
  const out: string[] = s.bid ? ["liar"] : [];
  for (let q = 1; q <= total(s); q++) for (let f = 1; f <= 6; f++) if (beats({ qty: q, face: f }, s.bid)) out.push(`${q}x${f}`);
  return out;
}

export const liarsdice: Game<LDState> = {
  id: "liarsdice",
  name: "Liar's Dice",
  initialState: () => ({
    dice: [roll(START_DICE), roll(START_DICE)],
    round: 1, turn: 0, bid: null, bids: [], lastReveal: null, outcome: null,
  }),
  turn: (s) => (s.outcome ? null : s.turn),
  legalMoves: legal,
  outcome: (s) => s.outcome,
  applyMove(s, seat, move) {
    if (s.outcome) throw new Error("game is over");
    if (s.turn !== seat) throw new Error("not your turn");
    const m = parse(move);
    const opp = (1 - seat) as Seat;
    if ("call" in m) {
      if (!s.bid) throw new Error("nothing to call yet; open with a bid like \"2x4\"");
      const count = [...s.dice[0], ...s.dice[1]].filter((d) => d === s.bid!.face).length;
      const loser: Seat = count >= s.bid.qty ? seat : s.bid.seat;
      const reveal: Reveal = { dice: s.dice, bid: s.bid, caller: seat, count, loser, round: s.round };
      const left = s.dice[loser].length - 1;
      if (left === 0) {
        return { ...s, bid: null, lastReveal: reveal, outcome: { winner: (1 - loser) as Seat, reason: "last die lost" },
          dice: loser === 0 ? [[], s.dice[1]] : [s.dice[0], []] };
      }
      const counts = [s.dice[0].length, s.dice[1].length];
      counts[loser] = left;
      return { dice: [roll(counts[0]), roll(counts[1])], round: s.round + 1, turn: loser, bid: null, bids: [], lastReveal: reveal, outcome: null };
    }
    if (m.face < 1 || m.face > 6) throw new Error("face must be 1-6");
    if (m.qty < 1 || m.qty > total(s)) throw new Error(`qty must be 1-${total(s)} (dice in play)`);
    if (!beats(m, s.bid)) throw new Error(`bid must beat ${s.bid!.qty}x${s.bid!.face}: raise qty, or same qty with a higher face`);
    const bid: Bid = { ...m, seat };
    return { ...s, bid, bids: [...s.bids, bid], turn: opp };
  },
  botMove(s, seat) {
    const mine = s.dice[seat];
    const unknown = s.dice[1 - seat].length;
    const expect = (f: number) => mine.filter((d) => d === f).length + unknown / 6;
    if (s.bid && s.bid.qty > expect(s.bid.face) + 0.8 + Math.random() * 0.6) return "liar";
    const faces = [1, 2, 3, 4, 5, 6].sort((a, b) => expect(b) - expect(a) || b - a);
    const bluff = Math.random() < 0.2;
    const face = bluff ? 1 + Math.floor(Math.random() * 6) : faces[0];
    let qty = Math.max(1, Math.floor(expect(face)));
    while (!beats({ qty, face }, s.bid)) qty++;
    if (qty > total(s) || qty > expect(face) + 2) return s.bid ? "liar" : `1x${faces[0]}`;
    return `${qty}x${face}`;
  },
  view(s, seat) {
    if (s.outcome || seat === null) return s;
    const dice: [number[], number[]] = [[...s.dice[0]], [...s.dice[1]]];
    dice[1 - seat] = dice[1 - seat].map(() => 0);
    return { ...s, dice, hidden: true };
  },
  render(s, seat) {
    const show = (i: Seat) => s.dice[i].map((d) => (d ? String(d) : "?")).join(" ");
    const lines = [
      `Round ${s.round}. Dice in play: ${total(s)}`,
      `Seat 0 dice: ${show(0)}${seat === 0 ? "  (yours)" : ""}`,
      `Seat 1 dice: ${show(1)}${seat === 1 ? "  (yours)" : ""}`,
      `Current bid: ${s.bid ? `${s.bid.qty}x${s.bid.face} (at least ${s.bid.qty} dice showing ${s.bid.face}) by seat ${s.bid.seat}` : "none, open with a bid"}`,
    ];
    if (s.lastReveal) {
      const r = s.lastReveal;
      lines.push(`Last call (round ${r.round}): seat ${r.caller} called ${r.bid.qty}x${r.bid.face}; there were ${r.count}. Seat ${r.loser} lost a die.`);
    }
    return lines.join("\n");
  },
};
