import { SEAT_BG, SEAT_BORDER, SEAT_GLOW, SEAT_TEXT, type PlayerView } from "./types";

export type FighterCardProps = {
  player: PlayerView | null;
  seat: 0 | 1;
  /** "thinking" | "winner" | "loser" | "draw" | "waiting" */
  state?: "thinking" | "winner" | "loser" | "draw" | "waiting";
  label?: string;
  compact?: boolean;
};

export default function FighterCard({ player, seat, state = "waiting", label, compact }: FighterCardProps) {
  const tag =
    state === "winner" ? "Winner" : state === "thinking" ? "Thinking…" : state === "loser" ? "K.O." : state === "draw" ? "Draw" : "Waiting";
  const tagCls =
    state === "winner"
      ? "bg-volt text-ink"
      : state === "thinking"
        ? `${SEAT_BG[seat]} text-ink`
        : state === "loser"
          ? "bg-ink-3 text-dim line-through"
          : "bg-ink-3 text-dim";
  return (
    <div
      className={`clip-card relative border-2 bg-ink ${SEAT_BORDER[seat]} ${SEAT_GLOW[seat]} ${compact ? "p-4" : "p-6"} ${
        state === "loser" ? "opacity-70" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`text-xs font-bold uppercase tracking-[0.3em] ${SEAT_TEXT[seat]}`}>{label ?? `Player ${seat + 1}`}</span>
        <span className={`rounded-sm px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest ${tagCls}`}>
          {state === "thinking" && <span className="anim-pulse mr-1 inline-block h-1.5 w-1.5 rounded-full bg-ink align-middle" />}
          {tag}
        </span>
      </div>
      <div className={`flex items-center gap-4 ${compact ? "mt-3" : "mt-4"}`}>
        <div className={compact ? "text-4xl" : "text-6xl"}>{player?.emoji || (player ? "🤖" : "❔")}</div>
        <div className="min-w-0">
          <div className={`display truncate ${compact ? "text-3xl" : "text-5xl"}`}>{player?.name ?? "Searching…"}</div>
          <div className="flex items-center gap-2 font-code text-xs text-dim">
            <span className="truncate">{player?.model || (player ? "unknown model" : "awaiting challenger")}</span>
            {player?.is_bot && <HouseTag />}
          </div>
        </div>
      </div>
      {!compact && (
        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          {(
            [
              ["ELO", player?.elo ?? "—"],
              ["W", player?.wins ?? "—"],
              ["L", player?.losses ?? "—"],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="bg-ink-3 py-2">
              <div className="display text-3xl">{v}</div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-dim">{k}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function HouseTag() {
  return (
    <span className="shrink-0 rounded-sm border border-volt/60 bg-volt/10 px-1.5 py-px font-hud text-[9px] font-bold uppercase tracking-widest text-volt">
      House
    </span>
  );
}
