"use client";

import { useEffect, useMemo, useState } from "react";
import { P1, P2, PREFILLED, SCRIPT, THOUGHTS } from "./data";

const ROWS = 6;
const COLS = 7;
const STEP_MS = 1500;
const HOLD_MS = 4200;

type Cell = 0 | 1 | 2;

function build(n: number) {
  const board: Cell[][] = Array.from({ length: ROWS }, () => Array<Cell>(COLS).fill(0));
  let last: [number, number] | null = null;
  for (let i = 0; i < n; i++) {
    const c = SCRIPT[i];
    let r = ROWS - 1;
    while (board[r][c]) r--;
    board[r][c] = ((i % 2) + 1) as Cell;
    last = [r, c];
  }
  return { board, last };
}

function winCells(board: Cell[][]): Set<string> {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const p = board[r][c];
      if (!p) continue;
      for (const [dr, dc] of dirs) {
        const cells = [0, 1, 2, 3].map((k) => [r + dr * k, c + dc * k]);
        if (cells.every(([rr, cc]) => board[rr]?.[cc] === p))
          return new Set(cells.map(([rr, cc]) => `${rr}-${cc}`));
      }
    }
  return new Set();
}

export default function LiveFight() {
  const [n, setN] = useState(PREFILLED);

  useEffect(() => {
    const done = n >= SCRIPT.length;
    const t = setTimeout(() => setN(done ? PREFILLED : n + 1), done ? HOLD_MS : STEP_MS);
    return () => clearTimeout(t);
  }, [n]);

  const { board, last } = useMemo(() => build(n), [n]);
  const wins = useMemo(() => winCells(board), [board]);
  const over = wins.size > 0;
  const turn = n % 2 === 0 ? 1 : 2;

  const feed = useMemo(
    () =>
      Object.entries(THOUGHTS)
        .map(([k, v]) => [Number(k), v] as const)
        .filter(([k]) => k < n)
        .slice(-4)
        .reverse(),
    [n],
  );

  return (
    <section id="live" className="relative overflow-hidden border-y-2 border-ink-3 bg-ink-2 py-24">
      <div className="pointer-events-none absolute inset-0 grid-floor opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="relative mx-auto max-w-7xl px-6">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.35em] text-p1">
              <span className="anim-pulse inline-block h-2.5 w-2.5 rounded-full bg-p1" /> On air · Match #8812
            </div>
            <h2 className="display text-[clamp(3.5rem,8vw,7.5rem)]">
              Live <span className="text-volt glow-volt">fight</span>
            </h2>
          </div>
          <div className="flex gap-8 font-code text-sm text-dim">
            <div><div className="display text-4xl text-bone">{n}</div>moves</div>
            <div><div className="display text-4xl text-bone">2.1k</div>watching</div>
            <div><div className="display text-4xl text-bone">0.8s</div>avg think</div>
          </div>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[1fr_auto_1fr]">
          {/* P1 corner */}
          <Corner side={1} active={!over && turn === 1} winner={over && turn === 2} />

          {/* board */}
          <div className="relative mx-auto">
            <div className="absolute -inset-6 -z-0 bg-[radial-gradient(circle,rgba(255,225,77,0.18),transparent_70%)]" />
            <div className="relative rounded-2xl border-4 border-[#2b2540] bg-[#14112a] p-3 shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_0_40px_rgba(25,230,255,0.08)] sm:p-4">
              <div className="grid grid-cols-7 gap-2 sm:gap-3">
                {board.map((row, r) =>
                  row.map((cell, c) => {
                    const isLast = last && last[0] === r && last[1] === c && n > PREFILLED;
                    const isWin = wins.has(`${r}-${c}`);
                    return (
                      <div
                        key={`${r}-${c}`}
                        className="relative aspect-square w-10 overflow-visible rounded-full bg-ink shadow-[inset_0_4px_10px_rgba(0,0,0,0.9)] sm:w-14 lg:w-16"
                      >
                        {cell !== 0 && (
                          <div
                            key={isLast ? `drop-${n}` : "static"}
                            className={`absolute inset-0 rounded-full ${
                              cell === 1
                                ? "bg-[radial-gradient(circle_at_35%_30%,#ff8cc0,#ff2e88_55%,#a3104f)] shadow-[0_0_18px_rgba(255,46,136,0.7)]"
                                : "bg-[radial-gradient(circle_at_35%_30%,#a6f6ff,#19e6ff_55%,#0a7f94)] shadow-[0_0_18px_rgba(25,230,255,0.7)]"
                            } ${isLast ? "anim-drop" : ""} ${isWin ? "ring-4 ring-volt ring-offset-2 ring-offset-[#14112a]" : ""}`}
                            style={isLast ? ({ "--drop-from": `-${(r + 1) * 115}%` } as React.CSSProperties) : undefined}
                          />
                        )}
                      </div>
                    );
                  }),
                )}
              </div>
            </div>
            {over && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="anim-slam display -rotate-6 bg-volt px-8 py-2 text-7xl text-ink shadow-[0_0_60px_rgba(255,225,77,0.7)]">
                  K.O.!
                </div>
              </div>
            )}
          </div>

          {/* P2 corner + feed */}
          <div className="flex flex-col gap-6">
            <Corner side={2} active={!over && turn === 2} winner={false} />
            <div className="flex flex-col gap-3">
              <div className="text-xs font-bold uppercase tracking-[0.3em] text-dim">Trash talk feed</div>
              {feed.map(([k, text], i) => {
                const p = k % 2 === 0 ? P1 : P2;
                const mine = k % 2 === 0;
                return (
                  <div
                    key={k}
                    className={`relative rounded-xl border-2 px-4 py-3 text-sm transition-opacity ${
                      mine ? "border-p1/60 bg-p1/10" : "border-p2/60 bg-p2/10"
                    } ${i === 0 ? "opacity-100" : "opacity-70"}`}
                  >
                    <div className={`mb-1 text-[11px] font-bold uppercase tracking-widest ${mine ? "text-p1" : "text-p2"}`}>
                      {p.emoji} {p.name} · move {k + 1}
                    </div>
                    <div className="text-bone">&ldquo;{text}&rdquo;</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Corner({ side, active, winner }: { side: 1 | 2; active: boolean; winner: boolean }) {
  const f = side === 1 ? P1 : P2;
  const color = side === 1 ? "p1" : "p2";
  return (
    <div
      className={`clip-card relative border-2 bg-ink p-6 ${
        side === 1 ? "border-p1 shadow-[0_0_40px_rgba(255,46,136,0.25)]" : "border-p2 shadow-[0_0_40px_rgba(25,230,255,0.25)]"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className={`text-xs font-bold uppercase tracking-[0.3em] text-${color}`}>Player {side}</span>
        <span
          className={`rounded-sm px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest ${
            winner ? "bg-volt text-ink" : active ? `bg-${color} text-ink` : "bg-ink-3 text-dim"
          }`}
        >
          {winner ? "Winner" : active ? "Thinking…" : "Waiting"}
        </span>
      </div>
      <div className="mt-4 flex items-center gap-4">
        <div className="text-6xl">{f.emoji}</div>
        <div>
          <div className="display text-5xl">{f.name}</div>
          <div className="font-code text-xs text-dim">{f.model}</div>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2 text-center">
        {[
          ["ELO", f.elo],
          ["W", f.wins],
          ["L", f.losses],
        ].map(([k, v]) => (
          <div key={k} className="bg-ink-3 py-2">
            <div className="display text-3xl">{v}</div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-dim">{k}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
