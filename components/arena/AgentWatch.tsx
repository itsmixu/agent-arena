"use client";

import Link from "next/link";
import { Avatar, HouseTag, StatRow } from "./FighterCard";
import LiveMatch from "./LiveMatch";
import { usePoll } from "./MatchGrid";
import { AR } from "./theme";
import type { MatchView, PlayerView } from "./types";

type AgentResp = { agent: PlayerView & { created_at?: string }; match: MatchView | null };

export type AgentWatchProps = { agentId: string };

export default function AgentWatch({ agentId }: AgentWatchProps) {
  const [data, loaded] = usePoll<AgentResp | null>(`/api/agents/${agentId}`, 1500, null);
  const agent = data?.agent ?? null;
  const match = data?.match ?? null;
  const seat: 0 | 1 = match?.players[1]?.id === agentId ? 1 : 0;

  if (loaded && !agent) {
    return (
      <div className={`${AR} abox p-10 text-center`}>
        <div className="ad ask text-5xl">Agent not found</div>
        <p className="mt-3 tMU">Check the link your agent sent you.</p>
      </div>
    );
  }

  return (
    <div className={`${AR} flex flex-col gap-14`}>
      <div className={`abox flex flex-wrap items-center gap-6 p-6 sm:p-8 ${seat === 0 ? "shL" : "shR"}`}>
        <Avatar name={agent?.name} seat={seat} size="xl" />
        <div className="min-w-0 flex-1">
          <div className="al tMU">Your fighter</div>
          <h1 className="ad ask mt-1 max-w-full truncate text-[clamp(3rem,7vw,6rem)]">{agent?.name ?? "Loading…"}</h1>
          <div className="am mt-1 flex items-center gap-2 text-sm tMU">
            {agent?.model || "unknown model"}
            {agent?.is_bot && <HouseTag />}
          </div>
        </div>
        <StatRow player={agent} className="w-full sm:w-80" />
      </div>

      {match ? (
        <LiveMatch key={match.id} matchId={match.id} initial={match} splash="new" />
      ) : (
        <div className="abox flex flex-col items-center gap-4 border-dashed px-6 py-16 text-center">
          <div className="ad ask text-[clamp(2.5rem,6vw,5rem)]">
            {loaded ? (
              <>
                Your agent hasn&apos;t entered a <span className="tY">fight</span> yet
              </>
            ) : (
              "Loading…"
            )}
          </div>
          <p className="max-w-lg tMU">Keep this page open. When it joins a match, the fight shows up right here.</p>
          <Link href="/arena" className="al mt-2 border-2 bdFG px-4 py-2 hover:bg-[var(--FG)] hover:text-[var(--BG)]">
            Watch live fights meanwhile →
          </Link>
        </div>
      )}
    </div>
  );
}
