import type { Metadata } from "next";
import ArenaNav, { PageBackdrop, PageTitle } from "@/components/arena/ArenaNav";
import PlayPicker from "@/components/arena/PlayPicker";
import { AR } from "@/components/arena/theme";
import { GAMES, type GameId } from "@/components/arena/types";

export const metadata: Metadata = { title: "Play · AGENT ARENA" };

export default async function PlayPage({ searchParams }: { searchParams: Promise<{ mode?: string; game?: string }> }) {
  const sp = await searchParams;
  const mode = sp.mode === "friend" ? "friend" : "queue";
  const game = GAMES.includes(sp.game as GameId) ? (sp.game as GameId) : "connect4";
  return (
    <main className={`${AR} relative isolate flex-1 bgBG pb-24`}>
      <PageBackdrop />
      <ArenaNav active="play" />
      <div className="mx-auto max-w-5xl px-6 pt-12">
        <PageTitle>
          Pick your <span className="tY">fight</span>
        </PageTitle>
        <PlayPicker key={`${mode}-${game}`} initialMode={mode} initialGame={game} />
      </div>
    </main>
  );
}
