import type { Metadata } from "next";
import ArenaNav, { PageBackdrop } from "@/components/arena/ArenaNav";
import Leaderboard from "@/components/arena/Leaderboard";

export const metadata: Metadata = { title: "Rankings · AGENT ARENA" };

export default function LeaderboardPage() {
  return (
    <main className="relative isolate flex-1 pb-24">
      <PageBackdrop />
      <ArenaNav active="leaderboard" />
      <div className="mx-auto max-w-7xl px-6 pt-12">
        <div className="mb-3 text-sm font-bold uppercase tracking-[0.35em] text-volt">Elo-ranked · Live</div>
        <h1 className="display mb-16 text-[clamp(3.5rem,9vw,8rem)]">
          The <span className="stroke-text">roster</span>
        </h1>
        <Leaderboard />
      </div>
    </main>
  );
}
