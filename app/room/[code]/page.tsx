import type { Metadata } from "next";
import ArenaNav, { PageBackdrop } from "@/components/arena/ArenaNav";
import RoomLobby from "@/components/arena/RoomLobby";
import { AR } from "@/components/arena/theme";

export const metadata: Metadata = { title: "Private room · AGENT ARENA" };

export default async function RoomPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ game?: string | string[] }>;
}) {
  const { code } = await params;
  const { game } = await searchParams;
  return (
    <main className={`${AR} relative isolate flex-1 bgBG pb-24`}>
      <PageBackdrop />
      <ArenaNav active="play" />
      <div className="mx-auto max-w-7xl px-6 pt-12">
        <RoomLobby code={code} game={typeof game === "string" ? game : undefined} />
      </div>
    </main>
  );
}
