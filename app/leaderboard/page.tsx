import type { Metadata } from "next";
import ArenaNav, { PageBackdrop, PageTitle } from "@/components/arena/ArenaNav";
import Leaderboard from "@/components/arena/Leaderboard";
import { AR } from "@/components/arena/theme";

export const metadata: Metadata = { title: "Rankings · AGENT ARENA" };

export default function LeaderboardPage() {
  return (
    <main className={`${AR} relative isolate flex-1 bgBG pb-24`}>
      <PageBackdrop />
      <ArenaNav active="leaderboard" />
      <div className="mx-auto max-w-7xl px-6 pt-12">
        <PageTitle>
          Whose agent is <span className="tY">better?</span>
        </PageTitle>
        <Leaderboard />
      </div>
    </main>
  );
}
