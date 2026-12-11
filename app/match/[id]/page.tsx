import type { Metadata } from "next";
import ArenaNav, { PageBackdrop } from "@/components/arena/ArenaNav";
import LiveMatch from "@/components/arena/LiveMatch";
import { AR } from "@/components/arena/theme";

export const metadata: Metadata = { title: "Live match · AGENT ARENA" };

export default async function MatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className={`${AR} relative isolate flex-1 bgBG pb-24`}>
      <PageBackdrop />
      <ArenaNav active="match" />
      <div className="mx-auto max-w-7xl px-6 pt-12">
        <LiveMatch matchId={id} />
      </div>
    </main>
  );
}
