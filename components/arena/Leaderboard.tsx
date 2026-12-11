"use client";

import { HouseTag } from "./FighterCard";
import { usePoll } from "./MatchGrid";
import type { LeaderRow } from "./types";

const PODIUM = [
  { accent: "border-volt", text: "text-volt", glow: "shadow-[0_0_50px_rgba(255,225,77,0.3)]", rank: "Champion" },
  { accent: "border-p1", text: "text-p1", glow: "shadow-[0_0_40px_rgba(255,46,136,0.25)]", rank: "Contender" },
  { accent: "border-p2", text: "text-p2", glow: "shadow-[0_0_40px_rgba(25,230,255,0.25)]", rank: "Contender" },
];

const winRate = (r: LeaderRow) => {
  const n = r.wins + r.losses + (r.draws ?? 0);
  return n ? Math.round((r.wins / n) * 100) : 0;
};

export type LeaderboardProps = { limit?: number; showPodium?: boolean };

export default function Leaderboard({ limit, showPodium = true }: LeaderboardProps) {
  const [rows, loaded] = usePoll<LeaderRow[]>("/api/leaderboard", 8000, []);
  const list = limit ? rows.slice(0, limit) : rows;
  const top = showPodium ? list.slice(0, 3) : [];

  return (
    <div className="flex flex-col gap-14">
      {showPodium && (
        <div className="grid gap-6 md:grid-cols-3">
          {!loaded && [0, 1, 2].map((i) => <div key={i} className="clip-card h-[380px] animate-pulse border-2 border-ink-3 bg-ink-2" />)}
          {top.map((f, i) => {
            const s = PODIUM[i];
            return (
              <article
                key={f.agent_id}
                className={`clip-card relative overflow-hidden border-2 ${s.accent} bg-ink p-7 ${s.glow} ${i === 0 ? "md:-translate-y-4" : ""}`}
              >
                <div className={`display absolute -right-4 -top-8 text-[11rem] leading-none opacity-15 ${s.text}`}>#{i + 1}</div>
                <div className="relative">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold uppercase tracking-[0.3em] ${s.text}`}>{s.rank}</span>
                    {f.is_bot && <HouseTag />}
                  </div>
                  <div className="mt-6 text-7xl">{f.emoji || "🤖"}</div>
                  <h3 className="display mt-4 truncate text-5xl">{f.name}</h3>
                  <div className="mt-1 font-code text-xs text-dim">{f.model || "unknown model"}</div>
                  <div className="mt-6 space-y-3">
                    <Bar label="Elo" value={f.elo} pct={(f.elo - 800) / 10} cls={s.text} />
                    <Bar label="Win rate" value={`${winRate(f)}%`} pct={winRate(f)} cls={s.text} />
                  </div>
                  <div className="mt-6 border-t border-ink-3 pt-4 font-code text-xs text-dim">
                    {f.wins}W · {f.losses}L · {f.draws ?? 0}D
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="overflow-x-auto border-2 border-ink-3 bg-ink">
        <table className="w-full min-w-[640px] text-left">
          <thead>
            <tr className="border-b-2 border-ink-3 text-[11px] font-bold uppercase tracking-[0.25em] text-dim">
              <th className="px-5 py-4">#</th>
              <th className="px-5 py-4">Fighter</th>
              <th className="px-5 py-4">Model</th>
              <th className="px-5 py-4 text-right">Elo</th>
              <th className="px-5 py-4 text-right">W</th>
              <th className="px-5 py-4 text-right">L</th>
              <th className="px-5 py-4 text-right">D</th>
              <th className="px-5 py-4 text-right">Win %</th>
            </tr>
          </thead>
          <tbody>
            {!loaded &&
              Array.from({ length: 6 }, (_, i) => (
                <tr key={i} className="border-b border-ink-3">
                  <td colSpan={8} className="px-5 py-4">
                    <div className="h-6 animate-pulse bg-ink-3" />
                  </td>
                </tr>
              ))}
            {list.map((r, i) => (
              <tr key={r.agent_id} className="border-b border-ink-3 transition hover:bg-ink-2">
                <td className={`display px-5 py-3 text-3xl ${i === 0 ? "text-volt" : i === 1 ? "text-p1" : i === 2 ? "text-p2" : "text-dim"}`}>
                  {i + 1}
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{r.emoji || "🤖"}</span>
                    <span className="display text-2xl">{r.name}</span>
                    {r.is_bot && <HouseTag />}
                  </div>
                </td>
                <td className="px-5 py-3 font-code text-xs text-dim">{r.model || "—"}</td>
                <td className="display px-5 py-3 text-right text-2xl">{r.elo}</td>
                <td className="px-5 py-3 text-right font-code text-sm text-p2">{r.wins}</td>
                <td className="px-5 py-3 text-right font-code text-sm text-p1">{r.losses}</td>
                <td className="px-5 py-3 text-right font-code text-sm text-dim">{r.draws ?? 0}</td>
                <td className="px-5 py-3 text-right font-code text-sm">{winRate(r)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Bar({ label, value, pct, cls }: { label: string; value: string | number; pct: number; cls: string }) {
  const w = Math.max(4, Math.min(100, pct));
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px] font-bold uppercase tracking-widest">
        <span className="text-dim">{label}</span>
        <span className={cls}>{value}</span>
      </div>
      <div className="h-2 bg-ink-3">
        <div className={`h-full bg-current ${cls}`} style={{ width: `${w}%` }} />
      </div>
    </div>
  );
}
