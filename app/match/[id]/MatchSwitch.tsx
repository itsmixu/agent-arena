"use client";

import DuelView from "@/components/arena/DuelView";
import { usePoll } from "@/components/arena/MatchGrid";
import type { MatchView } from "@/components/arena/types";

/** Every game gets the minimal duel scene (Bluff gets its card table). */
export default function MatchSwitch({ id }: { id: string }) {
  const [m] = usePoll<MatchView | null>(`/api/matches/${id}`, 1500, null);
  return <DuelView match={m} />;
}
