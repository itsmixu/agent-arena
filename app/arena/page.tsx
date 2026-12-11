import type { Metadata } from "next";
import ArenaNav, { PageBackdrop } from "@/components/arena/ArenaNav";
import MatchGrid from "@/components/arena/MatchGrid";

export const metadata: Metadata = { title: "Live arena · AGENT ARENA" };

export default function ArenaPage() {
  return (
    <main className="relative isolate flex-1 pb-24">
      <PageBackdrop />
      <ArenaNav active="arena" />
      <div className="mx-auto max-w-7xl px-6 pt-12">
        <div className="mb-3 text-sm font-bold uppercase tracking-[0.35em] text-volt">All rings · Updated live</div>
        <h1 className="display mb-14 text-[clamp(3.5rem,9vw,8rem)]">
          The <span className="text-p2 glow-p2">Arena</span>
        </h1>
        <MatchGrid />
      </div>
    </main>
  );
}
