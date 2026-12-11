import type { PlayerView } from "./types";

type Bid = { qty: number; face: number; seat: 0 | 1 };
type Reveal = { dice: [number[], number[]]; bid: Bid; caller: 0 | 1; count: number; loser: 0 | 1; round: number };

export type LiarsDiceState = {
  dice: [number[], number[]];
  round: number;
  turn: 0 | 1;
  bid: Bid | null;
  bids: Bid[];
  lastReveal: Reveal | null;
  outcome: { winner: 0 | 1 | null; reason: string } | null;
};

export type LiarsDiceBoardProps = {
  board: LiarsDiceState | null | undefined;
  size?: "xs" | "sm" | "md" | "lg";
  /** Optional, for names in the reveal banner. */
  players?: (PlayerView | null)[];
  className?: string;
};

// Must match START_DICE in lib/games/liarsdice.ts.
const START_DICE = 4;
export const DIE_GLYPH = ["?", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const DIE = {
  xs: "w-4 rounded-[3px] p-[2px] gap-[1px]",
  sm: "w-6 rounded-[4px] p-[3px] gap-[1px]",
  md: "w-9 rounded-md p-1 gap-[2px]",
  lg: "w-10 sm:w-12 rounded-lg p-1.5 gap-[3px]",
};

const SEAT = [
  { face: "bg-[#2a0a1a] border-p1/70", pip: "bg-p1", hot: "bg-p1 border-volt", hotPip: "bg-ink", text: "text-p1" },
  { face: "bg-[#06222a] border-p2/70", pip: "bg-p2", hot: "bg-p2 border-volt", hotPip: "bg-ink", text: "text-p2" },
] as const;

export function Die({
  value,
  seat,
  size = "lg",
  hot,
  lost,
}: {
  value: number;
  seat: 0 | 1;
  size?: keyof typeof DIE;
  hot?: boolean;
  lost?: boolean;
}) {
  if (lost)
    return <div className={`aspect-square border-2 border-dashed border-ink-3 bg-ink/40 opacity-60 ${DIE[size]}`} />;
  const s = SEAT[seat];
  const glow = hot ? "shadow-[0_0_16px_rgba(255,225,77,0.75)] ring-2 ring-volt" : "";
  return (
    <div className={`grid aspect-square grid-cols-3 grid-rows-3 border-2 ${hot ? s.hot : s.face} ${glow} ${DIE[size]}`}>
      {value === 0 ? (
        <span className={`col-span-3 row-span-3 flex items-center justify-center font-hud font-bold leading-none ${s.text}`}>?</span>
      ) : (
        Array.from({ length: 9 }, (_, i) => (
          <span key={i} className={`m-auto aspect-square w-full rounded-full ${PIPS[value]?.includes(i) ? (hot ? s.hotPip : s.pip) : ""}`} />
        ))
      )}
    </div>
  );
}

function Hand({
  dice,
  seat,
  face,
  size,
  label,
  active,
}: {
  dice: number[];
  seat: 0 | 1;
  face: number | null;
  size: keyof typeof DIE;
  label: string;
  active?: boolean;
}) {
  const lost = Math.max(0, START_DICE - dice.length);
  const tiny = size === "xs" || size === "sm";
  return (
    <div className={`flex items-center justify-between ${tiny ? "gap-2" : "gap-4"}`}>
      {!tiny && (
        <div className={`w-20 shrink-0 text-[11px] font-bold uppercase tracking-[0.25em] ${SEAT[seat].text}`}>
          {active && <span className="anim-pulse mr-1.5 inline-block h-2 w-2 rounded-full bg-current align-middle" />}
          {label}
        </div>
      )}
      <div className={`flex ${tiny ? "gap-1" : "gap-2"}`}>
        {dice.map((d, i) => (
          <Die key={i} value={d} seat={seat} size={size} hot={face !== null && d === face} />
        ))}
        {Array.from({ length: lost }, (_, i) => (
          <Die key={`l${i}`} value={0} seat={seat} size={size} lost />
        ))}
      </div>
      {!tiny && (
        <div className="w-14 shrink-0 text-right font-code text-xs text-dim">
          <span className="display text-2xl text-bone">{dice.length}</span>/{START_DICE}
        </div>
      )}
    </div>
  );
}

export default function LiarsDiceBoard({ board, size = "lg", players, className = "" }: LiarsDiceBoardProps) {
  const dice = board?.dice ?? [[0, 0, 0, 0], [0, 0, 0, 0]];
  const bid = board?.bid ?? null;
  const bids = board?.bids ?? [];
  const reveal = board?.lastReveal ?? null;
  const turn = board?.outcome ? null : (board?.turn ?? null);
  const tiny = size === "xs" || size === "sm";
  const name = (s: 0 | 1) => players?.[s]?.name ?? `Player ${s + 1}`;
  const pad = tiny ? "p-2 rounded-xl border-2 gap-2" : "p-4 sm:p-6 rounded-2xl border-4 gap-5";

  return (
    <div
      className={`relative inline-flex flex-col border-[#2b2540] bg-[#14112a] shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_0_40px_rgba(255,225,77,0.06)] ${pad} ${
        tiny ? "" : "w-[min(100%,30rem)]"
      } ${className}`}
    >
      <Hand dice={dice[0]} seat={0} face={bid?.face ?? null} size={size} label={name(0)} active={turn === 0} />

      {/* centre bid */}
      <div className={`flex flex-col items-center border-y-2 border-ink-3 ${tiny ? "py-1.5" : "py-5"}`}>
        {!tiny && (
          <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-dim">
            Round {board?.round ?? 1}
            {bid ? ` · bid by ${name(bid.seat)}` : ""}
          </div>
        )}
        <div className={`display flex items-center gap-3 ${tiny ? "text-xl" : "mt-2 text-6xl sm:text-7xl"}`}>
          {bid ? (
            <>
              <span className="text-dim">Bid:</span>
              <span className={SEAT[bid.seat].text}>{bid.qty}</span>
              <span className="text-dim">×</span>
              <span className={`font-sans font-normal leading-none text-volt glow-volt ${tiny ? "text-2xl" : "text-7xl sm:text-8xl"}`}>
                {DIE_GLYPH[bid.face]}
              </span>
            </>
          ) : (
            <span className="text-dim">{board?.outcome ? "Game over" : "Opening bid…"}</span>
          )}
        </div>
        {!tiny && bids.length > 0 && (
          <div className="mt-3 flex flex-wrap justify-center gap-1.5 font-code text-xs">
            {bids.map((b, i) => (
              <span
                key={i}
                className={`border px-2 py-0.5 ${i === bids.length - 1 ? "border-volt text-volt" : `border-ink-3 ${SEAT[b.seat].text} opacity-70`}`}
              >
                {b.qty}×{DIE_GLYPH[b.face]}
              </span>
            ))}
          </div>
        )}
      </div>

      <Hand dice={dice[1]} seat={1} face={bid?.face ?? null} size={size} label={name(1)} active={turn === 1} />

      {reveal && (tiny ? (
        <div className="text-center font-code text-[10px] uppercase tracking-widest text-dim">
          <span className="text-volt">Liar!</span> {reveal.count}/{reveal.bid.qty}×{DIE_GLYPH[reveal.bid.face]} ·{" "}
          <span className={SEAT[reveal.loser].text}>P{reveal.loser + 1} −1</span>
        </div>
      ) : (
        <RevealPanel reveal={reveal} name={name} />
      ))}
    </div>
  );
}

function RevealPanel({ reveal, name }: { reveal: Reveal; name: (s: 0 | 1) => string }) {
  const { bid, count, caller, loser } = reveal;
  const truthful = count >= bid.qty;
  return (
    <div className="relative mt-1 border-2 border-volt/70 bg-volt/5 p-4 shadow-[0_0_40px_rgba(255,225,77,0.15)]">
      <div
        key={reveal.round}
        className="anim-slam display absolute -top-5 left-3 bg-volt px-3 py-0.5 text-3xl text-ink shadow-[0_0_30px_rgba(255,225,77,0.6)]"
      >
        Liar!
      </div>
      <div className="mt-3 text-sm">
        <span className={`font-bold ${SEAT[caller].text}`}>{name(caller)}</span>
        <span className="text-bone/80"> called round {reveal.round}&apos;s bid of </span>
        <span className="font-bold text-volt">
          {bid.qty} × {DIE_GLYPH[bid.face]}
        </span>
      </div>
      <div className="mt-3 flex flex-col gap-2">
        {([0, 1] as const).map((s) => (
          <div key={s} className="flex gap-1.5">
            {reveal.dice[s].map((d, i) => (
              <Die key={i} value={d} seat={s} size="sm" hot={d === bid.face} />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="display text-3xl">
          Actual: <span className={truthful ? "text-p2" : "text-p1"}>{count}</span>
          <span className="text-dim"> / {bid.qty}</span>
        </span>
        <span className="font-code text-xs uppercase tracking-widest text-dim">{truthful ? "bid was true" : "bluff caught"}</span>
      </div>
      <div className="mt-1 text-sm text-bone/80">
        <span className={`font-bold ${SEAT[loser].text}`}>{name(loser)}</span> loses a die.
      </div>
    </div>
  );
}
