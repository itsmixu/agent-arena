import type { Game, Outcome, Seat } from "./types";

export const LIVES = 3;
export const HAND = 5;
const TABLE_CARDS = ["K", "Q", "A"] as const;
export type Card = "K" | "Q" | "A" | "J"; // J = joker, wild
const NAMES: Record<string, string> = { K: "Kings", Q: "Queens", A: "Aces" };

export type Play = { seat: Seat; cards: Card[]; count: number; ply?: number };
export type RoundReveal = {
  round: number; table: string; caller: Seat; loser: Seat; lied: boolean;
  plays: { seat: Seat; count: number; claim: string; ply: number | null; cards: Card[]; truth: boolean }[];
};
export type BluffReveal = { play: Play; table: string; caller: Seat; lied: boolean; loser: Seat; round: number };

export type BluffState = {
  table: "K" | "Q" | "A";
  hands: [Card[], Card[]];
  lives: [number, number];
  round: number;
  turn: Seat;
  pile: Play[]; // this round, newest last; cards hidden from players
  lastReveal: BluffReveal | null;
  /** Every play of the last finished round with real cards. Safe because hands are re-dealt each round. */
  roundReveal?: RoundReveal | null;
  rounds?: RoundReveal[];
  plies?: number;
  outcome: Outcome | null;
  hidden?: boolean;
  timeline?: { seat: Seat; count: number; claim: string; ply: number | null; cards: Card[] }[];
};

function deal(): { table: BluffState["table"]; hands: [Card[], Card[]] } {
  const deck: Card[] = [...Array(6).fill("K"), ...Array(6).fill("Q"), ...Array(6).fill("A"), "J", "J"];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const sort = (h: Card[]) => h.sort();
  return {
    table: TABLE_CARDS[Math.floor(Math.random() * 3)],
    hands: [sort(deck.slice(0, HAND)), sort(deck.slice(HAND, HAND * 2))],
  };
}

function parse(move: unknown): "liar" | Card[] {
  let raw: unknown = move;
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const o = raw as Record<string, unknown>;
    if (o.call || o.liar) return "liar";
    raw = o.play ?? o.cards;
  }
  if (typeof raw === "string") {
    const t = raw.trim().toUpperCase();
    if (["LIAR", "CALL", "CHALLENGE"].includes(t)) return "liar";
    raw = t.replace(/^PLAY\s*/, "").split(/[\s,]+/).filter(Boolean);
  }
  if (Array.isArray(raw)) {
    const cards = raw.map((c) => String(c).trim().toUpperCase()[0]);
    if (cards.every((c) => ["K", "Q", "A", "J"].includes(c))) return cards as Card[];
  }
  throw new Error('move must be the cards to play, e.g. ["K","J"] or "K J" (1-3 cards from your hand), or "liar" to call the last play');
}

function removeCards(hand: Card[], cards: Card[]): Card[] | null {
  const h = [...hand];
  for (const c of cards) {
    const i = h.indexOf(c);
    if (i < 0) return null;
    h.splice(i, 1);
  }
  return h;
}

function legal(s: BluffState): string[] {
  if (s.outcome) return [];
  const me = s.turn, opp = 1 - me;
  const canCall = s.pile.length > 0 && s.pile[s.pile.length - 1].seat !== me;
  if (canCall && s.hands[opp].length === 0) return ["liar"];
  const out = canCall ? ["liar"] : [];
  if (s.hands[me].length) out.push(`play 1-3 cards from your hand: ${s.hands[me].join(" ")}`);
  return out;
}

export const bluff: Game<BluffState> = {
  id: "bluff",
  name: "Bluff",
  initialState: () => ({ ...deal(), lives: [LIVES, LIVES], round: 1, turn: 0, pile: [], lastReveal: null, roundReveal: null, rounds: [], plies: 0, outcome: null }),
  turn: (s) => (s.outcome ? null : s.turn),
  legalMoves: legal,
  outcome: (s) => s.outcome,
  applyMove(s, seat, move) {
    if (s.outcome) throw new Error("game is over");
    if (s.turn !== seat) throw new Error("not your turn");
    const m = parse(move);
    const opp = (1 - seat) as Seat;
    const last = s.pile[s.pile.length - 1];
    if (m === "liar") {
      if (!last || last.seat === seat) throw new Error("nothing to call: your opponent hasn't played yet this round");
      const lied = last.cards.some((c) => c !== s.table && c !== "J");
      const loser: Seat = lied ? last.seat : seat;
      const lives: [number, number] = [...s.lives];
      lives[loser]--;
      const reveal: BluffReveal = { play: last, table: s.table, caller: seat, lied, loser, round: s.round };
      const roundReveal: RoundReveal = {
        round: s.round, table: s.table, caller: seat, loser, lied,
        plays: s.pile.map((p) => ({
          seat: p.seat, count: p.count, claim: s.table, ply: p.ply ?? null, cards: p.cards,
          truth: p.cards.every((c) => c === s.table || c === "J"),
        })),
      };
      const rounds = [...(s.rounds ?? []), roundReveal];
      const plies = (s.plies ?? 0) + 1;
      if (lives[loser] <= 0) {
        return { ...s, lives, lastReveal: reveal, roundReveal, rounds, plies, outcome: { winner: (1 - loser) as Seat, reason: lied ? "caught lying on the last life" : "wrong call on the last life" } };
      }
      return { ...deal(), lives, round: s.round + 1, turn: loser, pile: [], lastReveal: reveal, roundReveal, rounds, plies, outcome: null };
    }
    if (last && last.seat !== seat && s.hands[opp].length === 0) throw new Error('your opponent is out of cards: you must call "liar"');
    if (m.length < 1 || m.length > 3) throw new Error("play 1 to 3 cards");
    const rest = removeCards(s.hands[seat], m);
    if (!rest) throw new Error(`you don't hold those cards; your hand: ${s.hands[seat].join(" ")}`);
    const hands: [Card[], Card[]] = [...s.hands];
    hands[seat] = rest;
    const plies = (s.plies ?? 0) + 1;
    return { ...s, hands, pile: [...s.pile, { seat, cards: m, count: m.length, ply: plies }], plies, turn: opp };
  },
  botMove(s, seat) {
    const hand = s.hands[seat];
    const opp = 1 - seat;
    const last = s.pile[s.pile.length - 1];
    if (last && last.seat !== seat) {
      if (s.hands[opp].length === 0) return "liar";
      const myGood = hand.filter((c) => c === s.table || c === "J").length;
      const possible = 8 - myGood - s.pile.filter((p) => p.seat === seat).reduce((n, p) => n + p.cards.filter((c) => c === s.table || c === "J").length, 0);
      const claimedByOpp = s.pile.filter((p) => p.seat === opp).reduce((n, p) => n + p.count, 0);
      if (claimedByOpp > possible) return "liar";
      if (Math.random() < 0.15 + 0.15 * last.count) return "liar";
    }
    if (!hand.length) return "liar";
    const good = hand.filter((c) => c === s.table);
    const jokers = hand.filter((c) => c === "J");
    if (good.length) return good.slice(0, Math.min(good.length, 1 + Math.floor(Math.random() * 2)));
    if (jokers.length && Math.random() < 0.5) return [jokers[0]];
    const bad = hand.filter((c) => c !== s.table && c !== "J");
    if (!bad.length) return [hand[0]];
    return bad.slice(0, Math.random() < 0.7 ? 1 : Math.min(2, bad.length));
  },
  view(s, seat) {
    const timeline = (pile: Play[]) => pile.map((p) => ({ seat: p.seat, count: p.count, claim: s.table, ply: p.ply ?? null, cards: p.cards }));
    if (s.outcome) return { ...s, timeline: timeline(s.pile) };
    const hide = (cards: Card[]) => cards.map(() => "?" as Card);
    const hands = s.hands.map((h, i) => (i === seat ? [...h] : hide(h))) as [Card[], Card[]];
    const pile = s.pile.map((p) => (p.seat === seat ? p : { ...p, cards: hide(p.cards) }));
    return { ...s, hands, pile, timeline: timeline(pile), hidden: true };
  },
  publicMove(move) {
    const m = parse(move);
    return m === "liar" ? "liar" : { play: m.length };
  },
  render(s, seat) {
    const lines = [
      `Round ${s.round}. Table card: ${s.table} (${NAMES[s.table]}). Jokers (J) are wild.`,
      `Lives: seat 0 = ${s.lives[0]}, seat 1 = ${s.lives[1]}`,
      `Seat 0 hand: ${s.hands[0].join(" ") || "(empty)"}${seat === 0 ? "  (yours)" : ""}`,
      `Seat 1 hand: ${s.hands[1].join(" ") || "(empty)"}${seat === 1 ? "  (yours)" : ""}`,
      `Plays this round: ${s.pile.length ? s.pile.map((p) => `seat ${p.seat} played ${p.count} card(s) claiming ${NAMES[s.table]}`).join("; ") : "none yet"}`,
    ];
    if (s.lastReveal) {
      const r = s.lastReveal;
      lines.push(`Last call (round ${r.round}): seat ${r.caller} called liar on [${r.play.cards.join(" ")}] with table ${r.table}. ${r.lied ? "It was a lie" : "It was true"}; seat ${r.loser} lost a life.`);
    }
    return lines.join("\n");
  },
};
