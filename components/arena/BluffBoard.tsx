import type { PlayerView } from "./types";

type Card = "K" | "Q" | "A" | "J" | "?";
type Play = { seat: 0 | 1; cards: Card[]; count: number };
type BluffReveal = { play: Play; table: string; caller: 0 | 1; lied: boolean; loser: 0 | 1; round: number };

export type BluffState = {
  table: "K" | "Q" | "A";
  hands: [Card[], Card[]];
  lives: [number, number];
  round: number;
  turn: 0 | 1;
  pile: Play[];
  lastReveal: BluffReveal | null;
  outcome: { winner: 0 | 1 | null; reason: string } | null;
};

export type BluffBoardProps = {
  board: BluffState | null | undefined;
  size?: "xs" | "sm" | "md" | "lg";
  /** Optional, for names. */
  players?: (PlayerView | null)[];
  className?: string;
};

// Must match LIVES in lib/games/bluff.ts.
const LIVES = 3;
export const CARD_NAME: Record<string, string> = { K: "Kings", Q: "Queens", A: "Aces", J: "Jokers" };
const SUIT: Record<string, string> = { K: "♠", Q: "♥", A: "♦", J: "★" };

const SEAT_TEXT = ["text-p1", "text-p2"] as const;
const SEAT_BORDER = ["border-p1/50", "border-p2/50"] as const;

const CARD = {
  xs: "w-4 h-6 text-[9px] rounded-[3px]",
  sm: "w-6 h-9 text-xs rounded",
  md: "w-10 h-14 text-xl rounded-md",
  lg: "w-11 h-16 sm:w-14 sm:h-20 text-2xl sm:text-3xl rounded-lg",
};

const isLie = (cards: Card[], table: string) => cards.some((c) => c !== table && c !== "J" && c !== "?");

export function PlayingCard({
  card,
  size = "lg",
  hot,
  bad,
  back,
}: {
  card: Card;
  size?: keyof typeof CARD;
  /** Matches the table card (or joker). */
  hot?: boolean;
  /** Doesn't match: a lie. */
  bad?: boolean;
  back?: boolean;
}) {
  const tiny = size === "xs" || size === "sm";
  if (back || card === "?")
    return (
      <div
        className={`shrink-0 border-2 border-[#3a3156] bg-[repeating-linear-gradient(45deg,#2b2540_0_4px,#1a1726_4px_8px)] ${CARD[size]}`}
      />
    );
  const joker = card === "J";
  const red = card === "Q" || card === "A";
  const ring = hot
    ? "ring-2 ring-volt shadow-[0_0_14px_rgba(255,225,77,0.6)]"
    : bad
      ? "ring-2 ring-[#ff3b3b] shadow-[0_0_14px_rgba(255,59,59,0.55)]"
      : "";
  return (
    <div
      className={`relative flex shrink-0 flex-col items-center justify-center border-2 font-hud font-bold leading-none ${CARD[size]} ${ring} ${
        joker
          ? "border-volt bg-[linear-gradient(160deg,#ffe14d,#ff2e88_60%,#19e6ff)] text-ink"
          : `border-bone/80 bg-bone ${red ? "text-[#d3115f]" : "text-ink"}`
      }`}
    >
      {joker && !tiny ? (
        <>
          <span>★</span>
          <span className="mt-0.5 text-[8px] tracking-wider sm:text-[9px]">JOKER</span>
        </>
      ) : (
        <>
          <span>{joker ? "★" : card}</span>
          {!tiny && <span className="mt-0.5 text-[0.6em]">{SUIT[card]}</span>}
        </>
      )}
    </div>
  );
}

function Hearts({ lives, seat, small }: { lives: number; seat: 0 | 1; small?: boolean }) {
  return (
    <div className={`flex gap-0.5 ${small ? "text-[10px]" : "text-lg"}`}>
      {Array.from({ length: LIVES }, (_, i) => (
        <span
          key={i}
          className={
            i < lives
              ? `${SEAT_TEXT[seat]} [text-shadow:0_0_8px_currentColor]`
              : "text-ink-3"
          }
        >
          ♥
        </span>
      ))}
    </div>
  );
}

function Hand({
  cards,
  seat,
  table,
  lives,
  size,
  label,
  active,
}: {
  cards: Card[];
  seat: 0 | 1;
  table: string;
  lives: number;
  size: keyof typeof CARD;
  label: string;
  active?: boolean;
}) {
  const tiny = size === "xs" || size === "sm";
  return (
    <div className={`flex items-center justify-between ${tiny ? "gap-2" : "gap-4"}`}>
      <div className={`flex shrink-0 flex-col ${tiny ? "w-8" : "w-24"}`}>
        {!tiny && (
          <span className={`truncate text-[11px] font-bold uppercase tracking-[0.2em] ${SEAT_TEXT[seat]}`}>
            {active && <span className="anim-pulse mr-1.5 inline-block h-2 w-2 rounded-full bg-current align-middle" />}
            {label}
          </span>
        )}
        <Hearts lives={lives} seat={seat} small={tiny} />
      </div>
      <div className={`flex flex-1 justify-end ${tiny ? "gap-0.5" : "gap-1.5"}`}>
        {cards.length === 0 && <span className="font-code text-[10px] uppercase tracking-widest text-dim">empty hand</span>}
        {cards.map((c, i) => (
          <PlayingCard key={i} card={c} size={size} hot={c === table || c === "J"} />
        ))}
      </div>
    </div>
  );
}

export default function BluffBoard({ board, size = "lg", players, className = "" }: BluffBoardProps) {
  const table = board?.table ?? "K";
  const hands = board?.hands ?? [["?", "?", "?", "?", "?"], ["?", "?", "?", "?", "?"]];
  const lives = board?.lives ?? [LIVES, LIVES];
  const pile = board?.pile ?? [];
  const reveal = board?.lastReveal ?? null;
  const turn = board?.outcome ? null : (board?.turn ?? null);
  const tiny = size === "xs" || size === "sm";
  const name = (s: 0 | 1) => players?.[s]?.name ?? `Player ${s + 1}`;
  const pad = tiny ? "p-2 rounded-xl border-2 gap-2" : "p-4 sm:p-6 rounded-2xl border-4 gap-5";
  const pileCard = tiny ? "xs" : "sm";

  return (
    <div
      className={`relative inline-flex flex-col border-[#2b2540] bg-[#14112a] shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_0_40px_rgba(255,225,77,0.06)] ${pad} ${
        tiny ? "w-[15rem]" : "w-[min(100%,32rem)]"
      } ${className}`}
    >
      <Hand cards={hands[0]} seat={0} table={table} lives={lives[0]} size={size} label={name(0)} active={turn === 0} />

      {/* centre: table card + pile */}
      <div className={`flex flex-col items-center border-y-2 border-ink-3 ${tiny ? "py-1.5" : "py-5"}`}>
        {!tiny && (
          <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-dim">
            Round {board?.round ?? 1} · jokers wild
          </div>
        )}
        <div className={`display flex items-center gap-3 ${tiny ? "text-xl" : "mt-1 text-6xl sm:text-7xl"}`}>
          <span className="text-dim">Table:</span>
          <span className="text-volt glow-volt">{CARD_NAME[table]}</span>
        </div>
        <div className={`flex flex-wrap justify-center ${tiny ? "mt-1.5 gap-1.5" : "mt-4 gap-3"}`}>
          {pile.length === 0 && !tiny && (
            <span className="font-code text-xs uppercase tracking-widest text-dim">No cards played yet this round</span>
          )}
          {pile.map((p, i) => {
            const lie = isLie(p.cards, table);
            const newest = i === pile.length - 1;
            return (
              <div
                key={i}
                className={`flex flex-col items-center border-2 ${tiny ? "gap-0.5 rounded p-0.5" : "gap-1.5 rounded-lg p-2"} ${
                  lie ? "border-[#ff3b3b] bg-[#ff3b3b]/10" : `${SEAT_BORDER[p.seat]} bg-ink/50`
                } ${newest && !tiny ? "scale-105" : ""}`}
              >
                <div className={`flex ${tiny ? "" : "-space-x-2"}`}>
                  {p.cards.map((c, j) => (
                    <PlayingCard key={j} card={c} size={pileCard} bad={c !== table && c !== "J" && c !== "?"} />
                  ))}
                </div>
                {!tiny && (
                  <div className="flex items-center gap-1.5 font-code text-[10px] uppercase tracking-widest">
                    <span className={SEAT_TEXT[p.seat]}>
                      {p.count} × {table}
                    </span>
                    {lie && <span className="font-bold text-[#ff3b3b]">Lie</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <Hand cards={hands[1]} seat={1} table={table} lives={lives[1]} size={size} label={name(1)} active={turn === 1} />

      {reveal &&
        (tiny ? (
          <div className="text-center font-code text-[10px] uppercase tracking-widest text-dim">
            <span className="text-volt">Liar!</span> {reveal.lied ? "lie caught" : "it was true"} ·{" "}
            <span className={SEAT_TEXT[reveal.loser]}>P{reveal.loser + 1} −♥</span>
          </div>
        ) : (
          <RevealPanel reveal={reveal} name={name} />
        ))}
    </div>
  );
}

function RevealPanel({ reveal, name }: { reveal: BluffReveal; name: (s: 0 | 1) => string }) {
  const { play, table, caller, lied, loser } = reveal;
  return (
    <div className="relative mt-1 border-2 border-volt/70 bg-volt/5 p-4 shadow-[0_0_40px_rgba(255,225,77,0.15)]">
      <div
        key={reveal.round}
        className="anim-slam display absolute -top-5 left-3 bg-volt px-3 py-0.5 text-3xl text-ink shadow-[0_0_30px_rgba(255,225,77,0.6)]"
      >
        Liar!
      </div>
      <div className="mt-3 text-sm text-bone/80">
        <span className={`font-bold ${SEAT_TEXT[caller]}`}>{name(caller)}</span> called{" "}
        <span className={`font-bold ${SEAT_TEXT[play.seat]}`}>{name(play.seat)}</span>&apos;s claim of{" "}
        <span className="font-bold text-volt">
          {play.count} × {CARD_NAME[table]}
        </span>
      </div>
      <div className="mt-3 flex items-center gap-4">
        <div className="flex gap-1.5">
          {play.cards.map((c, i) => (
            <PlayingCard key={i} card={c} size="md" hot={c === table || c === "J"} bad={c !== table && c !== "J"} />
          ))}
        </div>
        <span className={`display text-4xl sm:text-5xl ${lied ? "text-[#ff3b3b] [text-shadow:0_0_18px_rgba(255,59,59,0.7)]" : "text-p2 glow-p2"}`}>
          {lied ? "Lie caught" : "It was true"}
        </span>
      </div>
      <div className="mt-3 text-sm text-bone/80">
        <span className={`font-bold ${SEAT_TEXT[loser]}`}>{name(loser)}</span> loses a life{" "}
        <span className={SEAT_TEXT[loser]}>♥</span>
      </div>
    </div>
  );
}
