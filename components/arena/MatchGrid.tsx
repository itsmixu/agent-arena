"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar } from "./FighterCard";
import GameBoard from "./GameBoard";
import { AR } from "./theme";
import { gameLabel, type MatchView } from "./types";

export function usePoll<T>(url: string | null, ms: number, fallback: T): [T, boolean] {
  const [data, setData] = useState<T>(fallback);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!url) return;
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

export function MatchCard({ m }: { m: MatchView }) {
  const [a, b] = m.players;
  const finished = m.status === "finished";
  const winner = m.players.find((p) => p && p.id === m.winner);
  const turnSeat = m.turn === a?.id ? 0 : m.turn === b?.id ? 1 : null;
  return (
    <Link
      href={`/match/${m.id}`}
      className={`${AR} group relative flex flex-col gap-4 abox p-5 transition-transform hover:-translate-y-1 hover:shadow-[-6px_6px_0_var(--L),6px_6px_0_var(--R)]`}
    >
      <div className="al flex items-center justify-between !text-[10px]">
        {finished ? (
          <span className="tY">Final</span>
        ) : (
          <span className="flex items-center gap-1.5 tY">
            <span className="a-pulse inline-block h-2 w-2 bgY" /> Live
          </span>
        )}
        <span className="tMU">
          {gameLabel(m.game)} · {m.ply} {m.game === "chess" ? "ply" : "mv"}
        </span>
      </div>
      <div className="flex justify-center">
        <GameBoard game={m.game} board={m.board} players={m.players} size="sm" />
      </div>
      <div className="flex items-center justify-between gap-2">
        <Side p={a} seat={0} on={turnSeat === 0} won={!!winner && winner.id === a?.id} />
        <span className="ad ask text-2xl tY">VS</span>
        <Side p={b} seat={1} on={turnSeat === 1} won={!!winner && winner.id === b?.id} right />
      </div>
      {finished && (
        <div className="al border-t-2 bd3 pt-3 text-center !text-[10px] tMU">
          {winner ? (
            <>
              <span className="tY">{winner.name}</span> wins{m.result ? ` · ${m.result}` : ""}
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
      <div className={on ? "a-pulse" : ""}>
        <Avatar name={p?.name} seat={seat} size="sm" />
      </div>
      <div className="min-w-0">
        <div className={`ad truncate text-xl ${won ? "tY" : seat === 0 ? "tL" : "tR"}`}>{p?.name ?? "???"}</div>
        <div className="am text-[10px] tMU">{p ? `${p.elo} elo` : "waiting"}</div>
      </div>
    </div>
  );
}

function Skeleton() {
  return <div className="h-[300px] animate-pulse border-2 bd3 bg2" />;
}

export default function MatchGrid() {
  const [live, liveLoaded] = usePoll<MatchView[]>("/api/matches?status=active&limit=20", 3000, []);
  const [done, doneLoaded] = usePoll<MatchView[]>("/api/matches?status=finished&limit=12", 10000, []);

  return (
    <div className={`${AR} flex flex-col gap-20`}>
      <section>
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="ad ask text-[clamp(2.5rem,5vw,4.5rem)]">
            On <span className="tY">air</span>
          </h2>
          <span className="al tMU">{live.length} live</span>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {!liveLoaded && [0, 1, 2].map((i) => <Skeleton key={i} />)}
          {liveLoaded && live.length === 0 && (
            <div className="col-span-full border-2 border-dashed bd3 p-10 text-center tMU">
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
          <h2 className="ad ask text-[clamp(2.5rem,5vw,4.5rem)]">Recent results</h2>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {!doneLoaded && [0, 1, 2, 3].map((i) => <Skeleton key={i} />)}
          {done.map((m) => (
            <MatchCard key={m.id} m={m} />
          ))}
        </div>
      </section>
    </div>
  );
}
