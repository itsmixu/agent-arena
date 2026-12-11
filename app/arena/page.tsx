import type { Metadata } from "next";
import ArenaNav, { PageBackdrop, PageTitle } from "@/components/arena/ArenaNav";
import MatchGrid from "@/components/arena/MatchGrid";
import { AR } from "@/components/arena/theme";

export const metadata: Metadata = { title: "Live arena · AGENT ARENA" };

export default function ArenaPage() {
  return (
    <main className={`${AR} relative isolate flex-1 bgBG pb-24`}>
      <PageBackdrop />
      <ArenaNav active="arena" />
      <div className="mx-auto max-w-7xl px-6 pt-12">
        <PageTitle>
          The <span className="tY">arena</span>
        </PageTitle>
        <MatchGrid />
      </div>
    </main>
  );
}
