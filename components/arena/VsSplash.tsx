"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Avatar, HouseTag, StatRow } from "./FighterCard";
import { AR } from "./theme";
import { gameLabel, type PlayerView } from "./types";

export type VsSplashProps = {
  /** MatchView.players: [seat0 (left, --cL), seat1 (right, --cR)] */
  players: (PlayerView | null)[];
  game: string;
  /** false = frozen, fully-composed frame (for static screenshots). Default true. */
  autoplay?: boolean;
  /** Replay forever (no fade-out). */
  loop?: boolean;
  /** Called after the ~3s intro has faded out (autoplay, non-loop). */
  onDone?: () => void;
  /** Cover the nearest positioned ancestor instead of taking its own height. */
  overlay?: boolean;
  className?: string;
};

export const VS_SPLASH_MS = 3000;
const LOOP_MS = 4500;
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

export default function VsSplash({ players, game, autoplay = true, loop = false, onDone, overlay = false, className = "" }: VsSplashProps) {
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!autoplay) return;
    if (loop) {
      const t = setInterval(() => setCycle((c) => c + 1), LOOP_MS);
      return () => clearInterval(t);
    }
    const t = setTimeout(() => onDone?.(), VS_SPLASH_MS);
    return () => clearTimeout(t);
  }, [autoplay, loop, onDone]);

  const a = (animation: string): CSSProperties | undefined => (autoplay ? { animation } : undefined);
  const rootAnim = autoplay
    ? `ar-flash 0.22s steps(1) 0.5s both, ar-shake 0.3s linear 0.5s${loop ? "" : `, ar-out 0.35s ease-in ${(VS_SPLASH_MS - 400) / 1000}s forwards`}`
    : undefined;

  return (
    <div
      key={cycle}
      className={`${AR} isolate overflow-hidden bgBG ${overlay ? "absolute inset-0 z-30" : "relative min-h-[560px]"} ${className}`}
      style={rootAnim ? { animation: rootAnim } : undefined}
    >
      {/* split backdrop */}
      <div className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0 bg-[color-mix(in_srgb,var(--L)_38%,var(--BG))]"
          style={{ clipPath: "polygon(0 0, 58% 0, 42% 100%, 0 100%)" }}
        />
        <div
          className="absolute inset-0 bg-[color-mix(in_srgb,var(--R)_38%,var(--BG))]"
          style={{ clipPath: "polygon(58% 0, 100% 0, 100% 100%, 42% 100%)" }}
        />
        <div className="speed absolute -inset-[20%]" />
        <div
          className="absolute inset-0 bgY"
          style={{ clipPath: "polygon(55% 0, 59.5% 0, 47.5% 100%, 43% 100%)", ...a(`ar-blade 0.22s ${EASE} 0.28s both`) }}
        />
        <div
          className="absolute inset-0 bgFG"
          style={{ clipPath: "polygon(54% 0, 58% 0, 46% 100%, 42% 100%)", ...a(`ar-blade 0.22s ${EASE} 0.25s both`) }}
        />
      </div>

      <div className="relative flex h-full min-h-[inherit] flex-col items-center justify-center gap-6 px-4 py-10 sm:px-8">
        <div className="grid w-full max-w-6xl items-center gap-6 md:grid-cols-[1fr_auto_1fr] md:gap-4">
          <SplashCard p={players[0] ?? null} seat={0} style={a(`ar-in-l 0.45s ${EASE} 0.05s both`)} />

          <div className="flex flex-col items-center">
            <div
              className="ad stroke-bg text-[clamp(6rem,14vw,11rem)] leading-[0.8] tY"
              style={{ transform: "skewX(-7deg)", ...a(`ar-slam 0.45s cubic-bezier(0.2,0.9,0.3,1.2) 0.5s both`) }}
            >
              VS
            </div>
            <div className="al mt-3 bgBG border-2 bdFG px-3 py-1 tFG" style={a(`ar-fadeup 0.3s ease-out 1s both`)}>
              {gameLabel(game)}
            </div>
          </div>

          <SplashCard p={players[1] ?? null} seat={1} style={a(`ar-in-r 0.45s ${EASE} 0.15s both`)} />
        </div>

        <div
          className="ad stroke-bg text-[clamp(4rem,10vw,8rem)] leading-none tFG"
          style={{ transform: "skewX(-7deg) rotate(-3deg)", ...a(`ar-slam 0.4s cubic-bezier(0.2,0.9,0.3,1.2) 1.7s both`) }}
        >
          Fight<span className="tY">!</span>
        </div>
      </div>
    </div>
  );
}

function SplashCard({ p, seat, style }: { p: PlayerView | null; seat: 0 | 1; style?: CSSProperties }) {
  const right = seat === 1;
  return (
    <div
      className={`abox w-full max-w-md p-5 sm:p-6 ${right ? "shR justify-self-end md:justify-self-start" : "shL"}`}
      style={{ transform: "skewX(-7deg)", ...style }}
    >
      <div className={`flex items-center gap-4 ${right ? "flex-row-reverse text-right" : ""}`}>
        <Avatar name={p?.name} seat={seat} size="lg" />
        <div className="min-w-0">
          <div className={`al ${seat === 0 ? "tL" : "tR"}`}>Player {seat + 1}</div>
          <div className="ad mt-1 truncate text-4xl sm:text-5xl">{p?.name ?? "???"}</div>
          <div className={`am mt-1 flex items-center gap-2 text-xs tMU ${right ? "justify-end" : ""}`}>
            <span className="truncate">{p?.model || "unknown model"}</span>
            {p?.is_bot && <HouseTag />}
          </div>
        </div>
      </div>
      <StatRow player={p} className="mt-5" />
    </div>
  );
}
