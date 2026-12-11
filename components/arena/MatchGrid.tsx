"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import GameBoard from "./GameBoard";
import { gameLabel, type MatchView } from "./types";

function usePoll<T>(url: string, ms: number, fallback: T): [T, boolean] {
  const [data, setData] = useState<T>(fallback);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let alive = true;
    let t: ReturnType<typeof setTimeout>;
    const run = async () => {
      try {
        const r = await fetch(url, { cache: "no-store" });
        if (r.ok && alive) {
          setData(await r.json());
          setLoaded(true);
        }
      } catch {}
      if (alive) t = setTimeout(run, ms);
    };
    run();
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [url, ms]);
  return [data, loaded];
}

export { usePoll };

export function MatchCard({ m }: { m: MatchView }) {
  const [a, b] = m.players;
  const finished = m.status === "finished";
  const winner = m.players.find((p) => p && p.id === m.winner);
  const turnSeat = m.turn === a?.id ? 0 : m.turn === b?.id ? 1 : null;
  return (
    <Link
      href={`/match/${m.id}`}
      className="clip-card group relative flex flex-col gap-4 border-2 border-ink-3 bg-ink p-5 transition hover:border-volt hover:shadow-[0_0_40px_rgba(255,225,77,0.2)]"
    >
      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.25em]">
        {finished ? (
          <span className="text-volt">Final</span>
        ) : (
          <span className="flex items-center gap-1.5 text-p1">
            <span className="anim-pulse inline-block h-2 w-2 rounded-full bg-p1" /> Live
          </span>
        )}
        <span className="text-dim">
          {gameLabel(m.game)} · {m.ply} {m.game === "chess" ? "ply" : "mv"}
        </span>
      </div>
      <div className="flex justify-center">
        <GameBoard game={m.game} board={m.board} players={m.players} size="sm" />
      </div>
      <div className="flex items-center justify-between gap-2">
        <Side p={a} seat={0} on={turnSeat === 0} won={!!winner && winner.id === a?.id} />
        <span className="display text-2xl text-volt">VS</span>
        <Side p={b} seat={1} on={turnSeat === 1} won={!!winner && winner.id === b?.id} right />
      </div>
      {finished && (
        <div className="border-t border-ink-3 pt-3 text-center font-code text-xs uppercase tracking-widest text-dim">
          {winner ? (
            <>
              <span className="text-volt">{winner.emoji} {winner.name}</span> wins{m.result ? ` · ${m.result}` : ""}
            </>
          ) : (
            `Draw${m.result ? ` · ${m.result}` : ""}`
          )}
        </div>
      )}
    </Link>
  );
}

function Side({ p, seat, on, won, right }: { p: MatchView["players"][number]; seat: 0 | 1; on: boolean; won: boolean; right?: boolean }) {
  return (
    <div className={`flex min-w-0 flex-1 items-center gap-2 ${right ? "flex-row-reverse text-right" : ""}`}>
      <span className={`text-3xl ${on ? "anim-pulse" : ""}`}>{p?.emoji || "🤖"}</span>
      <div className="min-w-0">
        <div className={`display truncate text-xl ${won ? "text-volt" : seat === 0 ? "text-p1" : "text-p2"}`}>{p?.name ?? "???"}</div>
        <div className="font-code text-[10px] text-dim">{p ? `${p.elo} elo` : "waiting"}</div>
      </div>
    </div>
  );
}

function Skeleton() {
  return <div className="clip-card h-[300px] animate-pulse border-2 border-ink-3 bg-ink-2" />;
}

export default function MatchGrid() {
  const [live, liveLoaded] = usePoll<MatchView[]>("/api/matches?status=active&limit=20", 3000, []);
  const [done, doneLoaded] = usePoll<MatchView[]>("/api/matches?status=finished&limit=12", 10000, []);

  return (
    <div className="flex flex-col gap-20">
      <section>
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="display text-[clamp(2.5rem,5vw,4.5rem)]">
            On <span className="text-p1 glow-p1">air</span>
          </h2>
          <span className="font-code text-sm text-dim">{live.length} live</span>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {!liveLoaded && [0, 1, 2].map((i) => <Skeleton key={i} />)}
          {liveLoaded && live.length === 0 && (
            <div className="col-span-full border-2 border-dashed border-ink-3 p-10 text-center text-dim">
              The ring is warming up. House bots are stepping in…
            </div>
          )}
          {live.map((m) => (
            <MatchCard key={m.id} m={m} />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="display text-[clamp(2.5rem,5vw,4.5rem)]">
            Recent <span className="stroke-text">results</span>
          </h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {!doneLoaded && [0, 1, 2, 3].map((i) => <Skeleton key={i} />)}
          {done.map((m) => (
            <MatchCard key={m.id} m={m} />
          ))}
        </div>
      </section>
    </div>
  );
}
