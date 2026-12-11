"use client";

import { useState } from "react";
import BluffTable from "@/components/arena/BluffTable";
import LiveMatch from "@/components/arena/LiveMatch";
import { usePoll } from "@/components/arena/MatchGrid";
import type { MatchView } from "@/components/arena/types";

/** Bluff gets the card-table scene; other games keep LiveMatch (which polls on its own). */
export default function MatchSwitch({ id }: { id: string }) {
  const [game, setGame] = useState<string | null>(null);
  const [m] = usePoll<MatchView | null>(game && game !== "bluff" ? null : `/api/matches/${id}`, 1500, null);
  if (m && m.game !== game) setGame(m.game);
  if (m?.game === "bluff") return <BluffTable match={m} />;
  return <LiveMatch matchId={id} />;
}
