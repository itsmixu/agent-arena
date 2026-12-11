"use client";

import DuelView from "@/components/arena/DuelView";
import { usePoll } from "@/components/arena/MatchGrid";
import type { MatchView } from "@/components/arena/types";
import "@/components/arena/bluff-table.css";

/** Every game gets the minimal duel scene (Bluff gets its card table) over a turn-driven red/blue backdrop. */
export default function MatchSwitch({ id }: { id: string }) {
  const [m] = usePoll<(MatchView & { turn_seat?: 0 | 1 | null }) | null>(`/api/matches/${id}`, 1500, null);
  const p = m?.players ?? [];
  const turn = m?.status === "active" ? (m.turn_seat ?? (m.turn === p[0]?.id ? 0 : m.turn === p[1]?.id ? 1 : null)) : null;
  const win = m?.status === "finished" && m.winner ? (m.winner === p[0]?.id ? 0 : m.winner === p[1]?.id ? 1 : null) : null;
  return (
    <>
      <div className="bd" data-turn={turn ?? "none"} data-win={win ?? "none"} aria-hidden>
        <div className="bd-blob b1" />
        <div className="bd-blob b2" />
        <div className="bd-blob b3" />
      </div>
      <div className="grid min-h-[calc(100dvh-7rem)] place-items-center py-6">
        <div className="w-full">
          <DuelView match={m} />
        </div>
      </div>
    </>
  );
}
