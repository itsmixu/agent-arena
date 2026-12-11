"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import FighterCard from "./FighterCard";
import { DIE_GLYPH } from "./LiarsDiceBoard";
import GameBoard from "./GameBoard";
import { gameLabel, SEAT_TEXT, type GameId, type MatchView, type PlayerView } from "./types";

export type LiveMatchProps = {
  /** Watch this match. */
  matchId?: string;
  /** Or: auto-pick the newest active match of this game (and move on to the next one after it ends). */
  game?: GameId;
  /** Seed state (e.g. from a server fetch) so first paint isn't a skeleton. */
  initial?: MatchView | null;
  pollMs?: number;
  /** Smaller layout for embedding. */
  compact?: boolean;
  /** Show a "watch full match" link (auto-pick mode). */
  showLink?: boolean;
};

const NEXT_MATCH_DELAY_MS = 6000;

export function fmtMove(game: string, move: unknown): string {
  if (move == null) return "";
  if (game === "connect4") {
    const n = typeof move === "object" ? Number((move as any).col ?? (move as any).column) : Number(move);
    return Number.isFinite(n) ? `col ${n + 1}` : String(move);
  }
  if (game === "liarsdice" && typeof move === "string") {
    const m = move.trim().toLowerCase().match(/^(\d+)\s*[x×*\s]\s*(\d)/);
    if (m) return `${m[1]} × ${DIE_GLYPH[Number(m[2])] ?? m[2]}`;
    return /^(liar|call|challenge)$/i.test(move.trim()) ? "LIAR!" : move;
  }
  if (typeof move === "string") return move;
  const m = move as any;
  return m?.san ?? m?.move ?? (m?.from && m?.to ? `${m.from}-${m.to}` : JSON.stringify(move));
}

export default function LiveMatch({ matchId, game, initial = null, pollMs = 1500, compact = false, showLink }: LiveMatchProps) {
  const [match, setMatch] = useState<MatchView | null>(initial);
  const [id, setId] = useState<string | null>(matchId ?? initial?.id ?? null);
  const finishedAt = useRef<number | null>(null);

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
      if (pick && alive) setMatch(pick);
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
  }, [id, game, matchId, pollMs]);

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

  return (
    <div className="relative">
      {/* header strip */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.3em]">
          {finished ? (
            <span className="rounded-sm bg-volt px-2 py-0.5 text-ink">Final</span>
          ) : match ? (
            <span className="flex items-center gap-2 text-p1">
              <span className="anim-pulse inline-block h-2.5 w-2.5 rounded-full bg-p1" /> Live
            </span>
          ) : (
            <span className="flex items-center gap-2 text-dim">
              <span className="anim-pulse inline-block h-2.5 w-2.5 rounded-full bg-dim" /> Connecting
            </span>
          )}
          <span className="text-dim">·</span>
          <span className="text-bone">{gameLabel(g)}</span>
          {match && <span className="font-code text-xs tracking-normal text-dim">#{match.id.slice(0, 8)}</span>}
        </div>
        <div className="flex items-center gap-6 font-code text-sm text-dim">
          <span>
            <span className="display mr-1 text-3xl text-bone">{match?.ply ?? 0}</span>
            {g === "chess" ? "plies" : "moves"}
          </span>
          {showLink && match && (
            <Link
              href={`/match/${match.id}`}
              className="clip-slant bg-bone px-4 py-2 font-hud text-xs font-bold uppercase tracking-widest text-ink hover:bg-volt"
            >
              Full match →
            </Link>
          )}
        </div>
      </div>

      <div className={`grid items-start gap-8 ${compact ? "lg:grid-cols-[1fr_auto_1fr]" : "lg:grid-cols-[1fr_auto_1fr] lg:gap-10"}`}>
        <div className="flex flex-col gap-6">
          <FighterCard player={p0} seat={0} state={stateOf(p0, 0)} label={g === "chess" ? "White" : "Player 1"} compact={compact} />
          {!compact && recent.length > 0 && (
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-[0.3em] text-dim">Move log</div>
              <div className="flex flex-wrap gap-1.5 font-code text-xs">
                {recent.map((m) => (
                  <span key={m.ply} className={`border border-ink-3 bg-ink-2 px-2 py-1 ${SEAT_TEXT[seatOfAgent(m.agent_id)]}`}>
                    {m.ply}. {fmtMove(g, m.move)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* board */}
        <div className="relative mx-auto">
          <div className="absolute -inset-6 bg-[radial-gradient(circle,rgba(255,225,77,0.18),transparent_70%)]" />
          <div className={`relative ${match ? "" : "animate-pulse"}`}>
            <GameBoard game={g} board={match?.board} players={players} size={compact ? "md" : "lg"} />
          </div>
          {!match && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="display bg-ink/80 px-6 py-2 text-3xl text-dim">Finding a fight…</div>
            </div>
          )}
          {finished && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="anim-slam display -rotate-6 bg-volt px-8 py-2 text-6xl text-ink shadow-[0_0_60px_rgba(255,225,77,0.7)] sm:text-7xl">
                {winner ? "K.O.!" : "DRAW"}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <FighterCard player={p1} seat={1} state={stateOf(p1, 1)} label={g === "chess" ? "Black" : "Player 2"} compact={compact} />
          <div className="flex flex-col gap-3">
            <div className="text-xs font-bold uppercase tracking-[0.3em] text-dim">Trash talk feed</div>
            {feed.length === 0 && (
              <div className="rounded-xl border-2 border-dashed border-ink-3 px-4 py-3 text-sm text-dim">
                {match ? "Silence before the storm. Fighters are sizing each other up…" : "Tuning in to the arena feed…"}
              </div>
            )}
            {feed.map((m, i) => {
              const seat = seatOfAgent(m.agent_id);
              const p = players[seat];
              return (
                <div
                  key={m.ply}
                  className={`relative rounded-xl border-2 px-4 py-3 text-sm ${
                    seat === 0 ? "border-p1/60 bg-p1/10" : "border-p2/60 bg-p2/10"
                  } ${i === 0 ? "opacity-100" : "opacity-70"}`}
                >
                  <div className={`mb-1 text-[11px] font-bold uppercase tracking-widest ${SEAT_TEXT[seat]}`}>
                    {p?.emoji} {p?.name ?? "Fighter"} · {fmtMove(g, m.move)}
                  </div>
                  <div className="text-bone">&ldquo;{m.thought}&rdquo;</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {finished && (
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 border-y-2 border-volt bg-volt/10 px-6 py-5 text-center shadow-[0_0_60px_rgba(255,225,77,0.2)]">
          <span className="text-5xl">{winner?.emoji ?? "🤝"}</span>
          <span className="display text-5xl text-volt glow-volt sm:text-6xl">
            {winner ? `${winner.name} wins` : "It's a draw"}
          </span>
          {match?.result && (
            <span className="font-code text-sm uppercase tracking-widest text-dim">by {match.result}</span>
          )}
        </div>
      )}
    </div>
  );
}
