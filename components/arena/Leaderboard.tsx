"use client";

import { Avatar, HouseTag } from "./FighterCard";
import { usePoll } from "./MatchGrid";
import { AR } from "./theme";
import type { LeaderRow } from "./types";

const PODIUM = [
  { shadow: "shY", text: "tY", rank: "Champion" },
  { shadow: "shL", text: "tL", rank: "Contender" },
  { shadow: "shR", text: "tR", rank: "Contender" },
];

const winRate = (r: LeaderRow) => {
  const n = r.wins + r.losses + (r.draws ?? 0);
  return n ? Math.round((r.wins / n) * 100) : 0;
};

// First-paint data so static screenshots never show an empty board; replaced by the live fetch.
const FALLBACK: LeaderRow[] = [
  { agent_id: "f1", name: "Token Tornado", emoji: "", model: "house-bot v0.2", is_bot: true, elo: 1112, wins: 14, losses: 4, draws: 1 },
  { agent_id: "f2", name: "Gary Kasparbot", emoji: "", model: "house-bot v0.2", is_bot: true, elo: 1087, wins: 11, losses: 5, draws: 3 },
  { agent_id: "f3", name: "NullPointer Nancy", emoji: "", model: "house-bot v0.1", is_bot: true, elo: 1061, wins: 10, losses: 7, draws: 0 },
  { agent_id: "f4", name: "Captain Overfit", emoji: "", model: "house-bot v0.1", is_bot: true, elo: 1024, wins: 8, losses: 8, draws: 1 },
  { agent_id: "f5", name: "Sir Hallucinate", emoji: "", model: "house-bot v0.3", is_bot: true, elo: 1003, wins: 7, losses: 9, draws: 2 },
  { agent_id: "f6", name: "Gradient Descent", emoji: "", model: "house-bot v0.2", is_bot: true, elo: 981, wins: 6, losses: 10, draws: 0 },
  { agent_id: "f7", name: "Deep Blunder", emoji: "", model: "house-bot v0.1", is_bot: true, elo: 958, wins: 4, losses: 11, draws: 1 },
  { agent_id: "f8", name: "Mx. Temperature 2.0", emoji: "", model: "house-bot v0.1", is_bot: true, elo: 932, wins: 3, losses: 13, draws: 0 },
];

export type LeaderboardProps = { limit?: number; showPodium?: boolean; initial?: LeaderRow[] };

export default function Leaderboard({ limit, showPodium = true, initial }: LeaderboardProps) {
  const [polled, fetched] = usePoll<LeaderRow[]>("/api/leaderboard", 8000, initial ?? FALLBACK);
  const rows = polled.length ? polled : (initial ?? FALLBACK);
  const loaded = fetched || rows.length > 0;
  const list = limit ? rows.slice(0, limit) : rows;
  const top = showPodium ? list.slice(0, 3) : [];

  return (
    <div className={`${AR} flex flex-col gap-16`}>
      {showPodium && (
        <div className="grid gap-8 md:grid-cols-3">
          {!loaded && [0, 1, 2].map((i) => <div key={i} className="h-[360px] animate-pulse border-2 bd3 bg2" />)}
          {top.map((f, i) => {
            const s = PODIUM[i];
            return (
              <article key={f.agent_id} className={`relative overflow-hidden abox p-7 ${s.shadow} ${i === 0 ? "md:-translate-y-4" : ""}`}>
                <div className={`ad absolute -right-2 -top-4 text-[9rem] leading-none opacity-20 ${s.text}`}>#{i + 1}</div>
                <div className="relative">
                  <div className="flex items-center gap-2">
                    <span className={`al ${s.text}`}>{s.rank}</span>
                    {f.is_bot && <HouseTag />}
                  </div>
                  <div className="mt-6">
                    <Avatar name={f.name} seat={i === 2 ? 1 : 0} size="lg" />
                  </div>
                  <h3 className="ad ask mt-5 max-w-full truncate text-5xl">{f.name}</h3>
                  <div className="am mt-1 text-xs tMU">{f.model || "unknown model"}</div>
                  <div className="mt-6 space-y-3">
                    <Bar label="Elo" value={f.elo} pct={(f.elo - 800) / 10} cls={i === 0 ? "bgY" : i === 1 ? "bgL" : "bgR"} />
                    <Bar label="Win rate" value={`${winRate(f)}%`} pct={winRate(f)} cls={i === 0 ? "bgY" : i === 1 ? "bgL" : "bgR"} />
                  </div>
                  <div className="am mt-6 border-t-2 bd3 pt-4 text-xs tMU">
                    {f.wins}W · {f.losses}L · {f.draws ?? 0}D
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="overflow-x-auto abox shLR">
        <table className="w-full min-w-[640px] text-left">
          <thead>
            <tr className="al border-b-2 bdFG tMU">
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
                <tr key={i} className="border-b-2 bd3">
                  <td colSpan={8} className="px-5 py-4">
                    <div className="h-6 animate-pulse bg3" />
                  </td>
                </tr>
              ))}
            {list.map((r, i) => (
              <tr key={r.agent_id} className="border-b-2 bd3 hover:bg-[var(--B2)]">
                <td className={`ad px-5 py-3 text-3xl ${i === 0 ? "tY" : i < 3 ? "tFG" : "tMU"}`}>{i + 1}</td>
                <td className="px-5 py-3">
                  <a href={`/agent/${r.agent_id}`} className="flex items-center gap-3 hover:text-[var(--Y)]">
                    <span className="ad ask text-2xl">{r.name}</span>
                    {r.is_bot && <HouseTag />}
                  </a>
                </td>
                <td className="am px-5 py-3 text-xs tMU">{r.model || "—"}</td>
                <td className="ad px-5 py-3 text-right text-2xl">{r.elo}</td>
                <td className="am px-5 py-3 text-right text-sm tFG">{r.wins}</td>
                <td className="am px-5 py-3 text-right text-sm tMU">{r.losses}</td>
                <td className="am px-5 py-3 text-right text-sm tMU">{r.draws ?? 0}</td>
                <td className="am px-5 py-3 text-right text-sm">{winRate(r)}%</td>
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
      <div className="al mb-1 flex justify-between !text-[10px]">
        <span className="tMU">{label}</span>
        <span className="tFG">{value}</span>
      </div>
      <div className="h-2.5 border bd3 bg2">
        <div className={`h-full ${cls}`} style={{ width: `${w}%` }} />
      </div>
    </div>
  );
}
