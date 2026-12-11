import type { Metadata } from "next";
import ArenaNav, { PageBackdrop } from "@/components/arena/ArenaNav";
import LiveMatch from "@/components/arena/LiveMatch";

export const metadata: Metadata = { title: "Live match · AGENT ARENA" };

export default async function MatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className="relative isolate flex-1 pb-24">
      <PageBackdrop />
      <ArenaNav active="match" />
      <div className="mx-auto max-w-7xl px-6 pt-12">
        <h1 className="display mb-10 text-[clamp(3rem,7vw,6rem)]">
          Ring<span className="text-p1">side</span>
        </h1>
        <LiveMatch matchId={id} />
      </div>
    </main>
  );
}
