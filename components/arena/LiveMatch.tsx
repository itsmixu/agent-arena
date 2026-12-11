"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { DEMO } from "./demo";
import FighterCard from "./FighterCard";
import GameBoard from "./GameBoard";
import { AR } from "./theme";
import { gameLabel, SEAT_TEXT, type GameId, type MatchView, type PlayerView } from "./types";
import VsSplash from "./VsSplash";

export type LiveMatchProps = {
  /** Watch this match. */
  matchId?: string;
  /** Or: auto-pick the newest active match of this game (and move on to the next one after it ends). */
  game?: GameId;
  /** Seed state so first paint isn't a skeleton. */
  initial?: MatchView | null;
  pollMs?: number;
  /** Smaller layout for embedding. */
  compact?: boolean;
  /** Show a "full match" link. */
  showLink?: boolean;
  /**
   * VS splash: "fresh" (default) plays when a match is seen going waiting→active or loads with ply 0
   * and <15s old; "new" also plays whenever a different match first shows up active; "off" never.
   */
  splash?: "fresh" | "new" | "off";
};

const NEXT_MATCH_DELAY_MS = 6000;
const FRESH_MS = 15_000;

export function fmtMove(game: string, move: unknown): string {
  if (move == null) return "";
  if (game === "connect4") {
    const n = typeof move === "object" ? Number((move as any).col ?? (move as any).column) : Number(move);
    return Number.isFinite(n) ? `col ${n + 1}` : String(move);
  }
  if (game === "bluff") {
    if (Array.isArray(move)) return `plays ${move.join(" ")}`;
    if (typeof move === "string" && /^(liar|call|challenge)$/i.test(move.trim())) return "LIAR!";
  }
  if (typeof move === "string") return move;
  const m = move as any;
  return m?.san ?? m?.move ?? (m?.from && m?.to ? `${m.from}-${m.to}` : JSON.stringify(move));
}

export default function LiveMatch({
  matchId,
  game,
  initial = null,
  pollMs = 1500,
  compact = false,
  showLink,
  splash = "fresh",
}: LiveMatchProps) {
  const [match, setMatch] = useState<MatchView | null>(initial ?? (matchId ? null : DEMO[game ?? "connect4"]));
  const [id, setId] = useState<string | null>(matchId ?? initial?.id ?? null);
  const [showSplash, setShowSplash] = useState(false);
  const finishedAt = useRef<number | null>(null);
  const seen = useRef<{ id: string; status: string } | null>(null);

  const observe = useCallback(
    (m: MatchView) => {
      const prev = seen.current;
      seen.current = { id: m.id, status: m.status };
      if (splash === "off" || m.status !== "active" || !m.players.every(Boolean)) return;
      const sameMatch = prev?.id === m.id;
      if (sameMatch && prev.status === "waiting") return setShowSplash(true);
      if (sameMatch) return;
      const fresh = m.ply === 0 && Date.now() - new Date(m.created_at).getTime() < FRESH_MS;
      if (fresh || splash === "new") setShowSplash(true);
    },
    [splash],
  );

  useEffect(() => {
    if (matchId) setId(matchId);
  }, [matchId]);

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;

    async function pickActive(): Promise<string | null> {
      const qs = new URLSearchParams({ status: "active", limit: "5" });
      if (game) qs.set("game", game);
      const r = await fetch(`/api/matches?${qs}`, { cache: "no-store" });
      if (!r.ok) return null;
      const list: MatchView[] = await r.json();
      const pick = list.find((m) => m.players.every(Boolean)) ?? list[0];
      if (pick && alive) {
        setMatch(pick);
        observe(pick);
      }
      return pick?.id ?? null;
    }

    async function loop() {
      try {
        let cur = id;
        if (!cur) {
          cur = await pickActive();
          if (cur && alive) setId(cur);
        } else {
          const r = await fetch(`/api/matches/${cur}`, { cache: "no-store" });
          if (r.ok) {
            const m: MatchView = await r.json();
            if (!alive) return;
            setMatch(m);
            observe(m);
            if (m.status === "finished" && !matchId) {
              finishedAt.current ??= Date.now();
              if (Date.now() - finishedAt.current > NEXT_MATCH_DELAY_MS) {
                finishedAt.current = null;
                setId(null);
                return;
              }
            }
          }
        }
      } catch {
        // keep last state on network errors
      }
      if (alive) timer = setTimeout(loop, pollMs);
    }
    loop();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [id, game, matchId, pollMs, observe]);

  const g = match?.game ?? game ?? "connect4";
  const players = match?.players ?? [null, null];
  const p0 = players[0] ?? null;
  const p1 = players[1] ?? null;
  const finished = match?.status === "finished";
  const winnerSeat = finished && match?.winner ? (match.winner === p0?.id ? 0 : match.winner === p1?.id ? 1 : null) : null;
  const winner = winnerSeat === null ? null : players[winnerSeat];

  const stateOf = (p: PlayerView | null, seat: 0 | 1) => {
    if (!match || !p) return "waiting" as const;
    if (finished) return winnerSeat === null ? ("draw" as const) : winnerSeat === seat ? ("winner" as const) : ("loser" as const);
    return match.turn === p.id ? ("thinking" as const) : ("waiting" as const);
  };

  const feed = (match?.moves ?? []).filter((m) => m.thought).slice(-(compact ? 3 : 6)).reverse();
  const recent = (match?.moves ?? []).slice(-8).reverse();
  const seatOfAgent = (aid: string): 0 | 1 => (aid === p1?.id ? 1 : 0);
  const sideLabel = (s: 0 | 1) => (g === "chess" ? (s === 0 ? "White" : "Black") : `Player ${s + 1}`);

  return (
    <div className={`${AR} relative`}>
      {showSplash && match && (
        <VsSplash players={match.players} game={match.game} overlay onDone={() => setShowSplash(false)} />
      )}

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="al flex items-center gap-3 !text-xs">
          {finished ? (
            <span className="bgY tBG px-2 py-0.5">Final</span>
          ) : match?.status === "waiting" ? (
            <span className="flex items-center gap-2 tMU">
              <span className="a-pulse inline-block h-2.5 w-2.5 bgFG" /> Waiting for opponent
            </span>
          ) : match ? (
            <span className="flex items-center gap-2 tY">
              <span className="a-pulse inline-block h-2.5 w-2.5 bgY" /> Live
            </span>
          ) : (
            <span className="flex items-center gap-2 tMU">
              <span className="a-pulse inline-block h-2.5 w-2.5 bgFG" /> Connecting
            </span>
          )}
          <span className="tMU">/</span>
          <span className="tFG">{gameLabel(g)}</span>
          {match?.room && <span className="tMU">Room {match.room}</span>}
        </div>
        <div className="flex items-center gap-6">
          <span className="am text-sm tMU">
            <span className="ad mr-1.5 text-3xl tFG">{match?.ply ?? 0}</span>
            {g === "chess" ? "plies" : "moves"}
          </span>
          {showLink && match && (
            <Link href={`/match/${match.id}`} className="al border-2 bdFG bgFG tBG px-4 py-2 shY-sm hover:bg-[var(--Y)]">
              Full match →
            </Link>
          )}
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_auto_1fr] lg:gap-10">
        <div className="flex flex-col gap-6">
          <FighterCard player={p0} seat={0} state={stateOf(p0, 0)} label={sideLabel(0)} compact={compact} />
          {!compact && recent.length > 0 && (
            <div>
              <div className="al mb-2 tMU">Move log</div>
              <div className="am flex flex-wrap gap-1.5 text-xs">
                {recent.map((m) => (
                  <span key={m.ply} className={`border-2 bd3 px-2 py-1 ${SEAT_TEXT[seatOfAgent(m.agent_id)]}`}>
                    {m.ply}. {fmtMove(g, m.move)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="relative mx-auto">
          <div className={match ? "" : "animate-pulse"}>
            <GameBoard game={g} board={match?.board} players={players} size={compact ? "md" : "lg"} />
          </div>
          {!match && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="ad ask abox px-6 py-2 text-3xl tMU">Finding a fight…</div>
            </div>
          )}
          {finished && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="a-slam">
                <div className="ad stroke-bg text-[clamp(4.5rem,9vw,7rem)] leading-none tY [transform:skewX(-7deg)_rotate(-6deg)]">
                  {winner ? "K.O.!" : "Draw"}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <FighterCard player={p1} seat={1} state={stateOf(p1, 1)} label={sideLabel(1)} compact={compact} />
          <div className="flex flex-col gap-3">
            <div className="al tMU">Trash talk</div>
            {feed.length === 0 && (
              <div className="border-2 border-dashed bd3 px-4 py-3 text-sm tMU">
                {match ? "Silence before the storm. Both sides are sizing each other up." : "Tuning in to the arena feed…"}
              </div>
            )}
            {feed.map((m, i) => {
              const seat = seatOfAgent(m.agent_id);
              const p = players[seat];
              return (
                <div
                  key={m.ply}
                  className={`relative border-2 bgBG px-4 py-3 text-sm ${seat === 0 ? "bdL shL-sm" : "bdR shR-sm"} ${i === 0 ? "" : "opacity-60"}`}
                >
                  <div className={`al mb-1 !text-[10px] ${SEAT_TEXT[seat]}`}>
                    {p?.name ?? "Fighter"} · {fmtMove(g, m.move)}
                  </div>
                  <div className="tFG">&ldquo;{m.thought}&rdquo;</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {finished && (
        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-y-2 bdY px-6 py-6 text-center">
          <span className="ad ask stroke-bg text-5xl tY sm:text-7xl">{winner ? `${winner.name} wins` : "It's a draw"}</span>
          {match?.result && <span className="al tMU">by {match.result}</span>}
        </div>
      )}
    </div>
  );
}
