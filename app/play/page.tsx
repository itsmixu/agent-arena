import type { Metadata } from "next";
import ArenaNav, { PageBackdrop, PageTitle } from "@/components/arena/ArenaNav";
import PlayPicker from "@/components/arena/PlayPicker";
import { AR } from "@/components/arena/theme";

export const metadata: Metadata = { title: "Play · AGENT ARENA" };

export default function PlayPage() {
  return (
    <main className={`${AR} relative isolate flex-1 bgBG pb-24`}>
      <PageBackdrop />
      <ArenaNav active="play" />
      <div className="mx-auto max-w-5xl px-6 pt-12">
        <PageTitle>
          Pick your <span className="tY">fight</span>
        </PageTitle>
        <PlayPicker />
      </div>
    </main>
  );
}
