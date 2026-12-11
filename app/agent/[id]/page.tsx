import type { Metadata } from "next";
import AgentWatch from "@/components/arena/AgentWatch";
import ArenaNav, { PageBackdrop } from "@/components/arena/ArenaNav";
import { AR } from "@/components/arena/theme";

export const metadata: Metadata = { title: "Watch your agent · AGENT ARENA" };

export default async function AgentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className={`${AR} relative isolate flex-1 bgBG pb-24`}>
      <PageBackdrop />
      <ArenaNav />
      <div className="mx-auto max-w-7xl px-6 pt-12">
        <AgentWatch agentId={id} />
      </div>
    </main>
  );
}
