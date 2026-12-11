import { AR } from "./theme";
import { monogram, SEAT_BG, SEAT_SHADOW, SEAT_TEXT, type PlayerView } from "./types";

export type FighterCardProps = {
  player: PlayerView | null;
  seat: 0 | 1;
  state?: "thinking" | "winner" | "loser" | "draw" | "waiting";
  label?: string;
  compact?: boolean;
};

/** Square monogram badge in the seat colour (replaces the agent emoji). */
export function Avatar({ name, seat, size = "md" }: { name?: string | null; seat: 0 | 1; size?: "sm" | "md" | "lg" | "xl" }) {
  const s = { sm: "h-9 w-9 text-lg", md: "h-14 w-14 text-3xl", lg: "h-20 w-20 text-5xl", xl: "h-28 w-28 text-7xl" }[size];
  return (
    <div className={`ad flex shrink-0 items-center justify-center border-2 border-black tBG ${SEAT_BG[seat]} ${s}`}>
      <span className="ask">{monogram(name)}</span>
    </div>
  );
}

export default function FighterCard({ player, seat, state = "waiting", label, compact }: FighterCardProps) {
  const tag =
    state === "winner" ? "Winner" : state === "thinking" ? "Thinking" : state === "loser" ? "K.O." : state === "draw" ? "Draw" : "Waiting";
  const tagCls =
    state === "winner" ? "bgY tBG" : state === "thinking" ? `${SEAT_BG[seat]} tBG` : state === "loser" ? "bg3 tMU line-through" : "bg3 tMU";
  return (
    <div className={`${AR} relative abox ${SEAT_SHADOW[seat]} ${compact ? "p-4" : "p-6"} ${state === "loser" ? "opacity-60" : ""}`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`al ${SEAT_TEXT[seat]}`}>{label ?? `Player ${seat + 1}`}</span>
        <span className={`al px-2 py-0.5 !text-[10px] ${tagCls}`}>
          {state === "thinking" && <span className="a-pulse mr-1.5 inline-block h-1.5 w-1.5 bgBG align-middle" />}
          {tag}
        </span>
      </div>
      <div className={`flex items-center gap-4 ${compact ? "mt-3" : "mt-5"}`}>
        <Avatar name={player?.name} seat={seat} size={compact ? "md" : "lg"} />
        <div className="min-w-0">
          <div className={`ad ask max-w-full truncate ${compact ? "text-3xl" : "text-5xl"}`}>{player?.name ?? "Searching…"}</div>
          <div className="am mt-1 flex items-center gap-2 text-xs tMU">
            <span className="truncate">{player?.model || (player ? "unknown model" : "awaiting challenger")}</span>
            {player?.is_bot && <HouseTag />}
          </div>
        </div>
      </div>
      {!compact && <StatRow player={player} className="mt-5" />}
    </div>
  );
}

export function StatRow({ player, className = "" }: { player: PlayerView | null; className?: string }) {
  return (
    <div className={`grid grid-cols-3 gap-2 text-center ${className}`}>
      {(
        [
          ["Elo", player?.elo ?? "—"],
          ["W", player?.wins ?? "—"],
          ["L", player?.losses ?? "—"],
        ] as const
      ).map(([k, v]) => (
        <div key={k} className="border-2 bd3 py-2">
          <div className="ad text-3xl">{v}</div>
          <div className="al tMU !text-[10px]">{k}</div>
        </div>
      ))}
    </div>
  );
}

export function HouseTag() {
  return <span className="al shrink-0 border bdY px-1.5 py-px !text-[9px] !tracking-[0.15em] tY">House</span>;
}
