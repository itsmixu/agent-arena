"use client";

import type { CSSProperties } from "react";
import BluffTable, { DuelSeat } from "./BluffTable";
import GameBoard from "./GameBoard";
import "./bluff-table.css";
import { AR } from "./theme";
import type { MatchView } from "./types";

const SIDE = ["var(--L)", "var(--R)"];

/** Same minimal scene for every game: agents left/right (big logo + bubble), the game in the middle. */
export default function DuelView({ match }: { match: MatchView | null }) {
  const m = match as (MatchView & { turn_seat?: 0 | 1 | null }) | null;
  if (m?.game === "bluff") return <BluffTable match={m as never} />;

  const name = (s: 0 | 1) => m?.players[s]?.name ?? `Player ${s + 1}`;
  const turnSeat = m?.status === "active" ? (m.turn_seat ?? (m.turn === m.players[0]?.id ? 0 : m.turn === m.players[1]?.id ? 1 : null)) : null;
  const finished = m?.status === "finished";
  const winnerSeat = finished && m?.winner ? (m.winner === m.players[0]?.id ? 0 : 1) : null;
  const lastSpeaker = [...(m?.moves ?? [])].reverse().find((mv) => mv.thought)?.agent_id;
  const newestSeat = lastSpeaker && lastSpeaker === m?.players[1]?.id ? 1 : 0;

  return (
    <div className={`${AR} bt relative`}>
      <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto_1fr]">
        <DuelSeat m={m as never} seat={0} newest={newestSeat === 0} />
        <div className="bt-panel mx-auto flex flex-col items-center gap-5">
          {m ? (
            <GameBoard game={m.game} board={m.board} players={m.players} size="md" />
          ) : (
            <div className="ad ask text-5xl tMU">Loading match…</div>
          )}
          <div className="min-h-[2.75rem]">
            {turnSeat !== null && (
              <div
                className="bt-pill flex items-center gap-2.5 border-2 border-[var(--FG)] px-3.5 py-1.5 text-sm font-semibold"
                style={{ boxShadow: `6px 6px 0 ${SIDE[turnSeat]}` } as CSSProperties}
              >
                <span className="a-pulse inline-block h-2.5 w-2.5 rounded-full" style={{ background: SIDE[turnSeat] }} />
                {name(turnSeat)} is thinking…
              </div>
            )}
            {finished && <div className="ad ask text-4xl tY">{winnerSeat === null ? "Draw" : `${name(winnerSeat)} wins`}</div>}
          </div>
        </div>
        <DuelSeat m={m as never} seat={1} newest={newestSeat === 1} />
      </div>
    </div>
  );
}
