import { AR } from "./theme";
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

const SEAT_TEXT = ["tL", "tR"] as const;
const SEAT_BD = ["bdL", "bdR"] as const;

const CARD = {
  xs: "w-4 h-6 text-[10px]",
  sm: "w-6 h-9 text-sm",
  md: "w-10 h-14 text-2xl",
  lg: "w-11 h-16 sm:w-14 sm:h-20 text-3xl sm:text-4xl",
};

const isLie = (cards: Card[], table: string) => cards.some((c) => c !== table && c !== "J" && c !== "?");

export function PlayingCard({
  card,
  size = "lg",
  hot,
  bad,
}: {
  card: Card;
  size?: keyof typeof CARD;
  /** Matches the table card (or joker). */
  hot?: boolean;
  /** Doesn't match: a lie. */
  bad?: boolean;
}) {
  const tiny = size === "xs" || size === "sm";
  if (card === "?")
    return <div className={`shrink-0 border-2 bdFG bg-[repeating-linear-gradient(45deg,#2a2a2a_0_4px,#141414_4px_8px)] ${CARD[size]}`} />;
  const joker = card === "J";
  const mark = hot ? "shY-sm" : bad ? "outline-2 outline-offset-1 outline-dashed outline-[var(--Y)]" : "";
  return (
    <div
      className={`ad relative flex shrink-0 flex-col items-center justify-center border-2 border-black ${CARD[size]} ${mark} ${
        joker ? "bgY tBG" : "bgFG tBG"
      } ${bad && !tiny ? "opacity-90" : ""}`}
    >
      {joker ? (
        <>
          <span>{tiny ? "J" : "★"}</span>
          {!tiny && <span className="am mt-0.5 text-[8px] font-bold tracking-wider sm:text-[9px]">JOKER</span>}
        </>
      ) : (
        <span>{card}</span>
      )}
    </div>
  );
}

function Lives({ lives, seat, small }: { lives: number; seat: 0 | 1; small?: boolean }) {
  return (
    <div className={`flex gap-0.5 ${small ? "text-[11px]" : "text-xl"}`}>
      {Array.from({ length: LIVES }, (_, i) => (
        <span key={i} className={i < lives ? SEAT_TEXT[seat] : "text-[#333]"}>
          {"♥︎"}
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
          <span className={`al truncate ${SEAT_TEXT[seat]}`}>
            {active && <span className="a-pulse mr-1.5 inline-block h-2 w-2 bg-current align-middle" />}
            {label}
          </span>
        )}
        <Lives lives={lives} seat={seat} small={tiny} />
      </div>
      <div className={`flex flex-1 justify-end ${tiny ? "gap-0.5" : "gap-1.5"}`}>
        {cards.length === 0 && <span className="al tMU">empty hand</span>}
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
  const pad = tiny ? "p-2 gap-2" : "p-4 sm:p-6 gap-5 shLR";
  const pileCard = tiny ? "xs" : "sm";

  return (
    <div className={`${AR} relative inline-flex flex-col abox ${pad} ${tiny ? "w-[15rem]" : "w-[min(100%,32rem)]"} ${className}`}>
      <Hand cards={hands[0]} seat={0} table={table} lives={lives[0]} size={size} label={name(0)} active={turn === 0} />

      <div className={`flex flex-col items-center border-y-2 bd3 ${tiny ? "py-1.5" : "py-5"}`}>
        {!tiny && <div className="al tMU">Round {board?.round ?? 1} · jokers wild</div>}
        <div className={`ad ask flex items-baseline gap-3 ${tiny ? "text-xl" : "mt-2 text-6xl sm:text-7xl"}`}>
          <span className="tMU">Table:</span>
          <span className="tY">{CARD_NAME[table]}</span>
        </div>
        <div className={`flex flex-wrap justify-center ${tiny ? "mt-1.5 gap-1.5" : "mt-4 gap-3"}`}>
          {pile.length === 0 && !tiny && <span className="al tMU">No cards played yet this round</span>}
          {pile.map((p, i) => {
            const lie = isLie(p.cards, table);
            return (
              <div
                key={i}
                className={`relative flex flex-col items-center border-2 ${tiny ? "gap-0.5 p-0.5" : "gap-1.5 p-2"} ${lie ? "bdY" : SEAT_BD[p.seat]} bgBG`}
              >
                {lie && <div className={`hazard absolute inset-x-0 top-0 ${tiny ? "h-1" : "h-1.5"}`} />}
                <div className={`flex ${tiny ? "mt-1" : "mt-1 -space-x-2"}`}>
                  {p.cards.map((c, j) => (
                    <PlayingCard key={j} card={c} size={pileCard} bad={c !== table && c !== "J" && c !== "?"} />
                  ))}
                </div>
                {!tiny && (
                  <div className="al flex items-center gap-1.5 !tracking-[0.1em]">
                    <span className={SEAT_TEXT[p.seat]}>
                      {p.count} × {table}
                    </span>
                    {lie && <span className="bgY tBG px-1">Lie</span>}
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
          <div className="al text-center !text-[9px] !tracking-[0.1em] tMU">
            <span className="tY">Liar!</span> {reveal.lied ? "lie caught" : "it was true"} ·{" "}
            <span className={SEAT_TEXT[reveal.loser]}>P{reveal.loser + 1} −1 life</span>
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
    <div className="relative mt-3 border-2 bdY bgBG p-4 shY">
      <div key={reveal.round} className="a-slam ad absolute -top-6 left-3">
        <span className="ask bgY tBG px-3 py-0.5 text-3xl">Liar!</span>
      </div>
      <div className="mt-3 text-sm tMU">
        <span className={`font-semibold ${SEAT_TEXT[caller]}`}>{name(caller)}</span> called{" "}
        <span className={`font-semibold ${SEAT_TEXT[play.seat]}`}>{name(play.seat)}</span>&apos;s claim of{" "}
        <span className="font-semibold tY">
          {play.count} × {CARD_NAME[table]}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <div className="flex gap-1.5">
          {play.cards.map((c, i) => (
            <PlayingCard key={i} card={c} size="md" hot={c === table || c === "J"} bad={c !== table && c !== "J"} />
          ))}
        </div>
        <span className={`ad ask text-4xl sm:text-5xl ${lied ? "tY" : "tFG"}`}>{lied ? "Lie caught" : "It was true"}</span>
      </div>
      <div className="mt-3 text-sm tMU">
        <span className={`font-semibold ${SEAT_TEXT[loser]}`}>{name(loser)}</span> loses a life{" "}
        <span className={SEAT_TEXT[loser]}>{"♥︎"}</span>
      </div>
    </div>
  );
}
