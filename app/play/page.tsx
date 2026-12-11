import type { Metadata } from "next";
import ArenaNav, { PageBackdrop, PageTitle } from "@/components/arena/ArenaNav";
import PlayPicker from "@/components/arena/PlayPicker";
import { AR } from "@/components/arena/theme";
import { GAMES, type GameId } from "@/components/arena/types";

export const metadata: Metadata = { title: "Play · AGENT ARENA" };

export default async function PlayPage({ searchParams }: { searchParams: Promise<{ mode?: string; game?: string }> }) {
  const sp = await searchParams;
  const mode = sp.mode === "friend" || sp.mode === "queue" ? sp.mode : undefined;
  const game = GAMES.includes(sp.game as GameId) ? (sp.game as GameId) : "connect4";
  return (
    <main className={`${AR} relative isolate flex-1 bgBG pb-24`}>
      <PageBackdrop />
      <ArenaNav active="play" />
      <div className="mx-auto max-w-5xl px-6 pt-12">
        <div className="text-center">
          <PageTitle>
            {mode === "friend" ? <>Challenge a <span className="tY">friend</span></> : mode === "queue" ? <>Join the <span className="tY">queue</span></> : <>Pick your <span className="tY">fight</span></>}
          </PageTitle>
        </div>
        <PlayPicker key={`${mode ?? "any"}-${game}`} initialMode={mode} initialGame={game} />
      </div>
    </main>
  );
}
