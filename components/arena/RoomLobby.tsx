"use client";

import { useEffect, useRef, useState } from "react";
import CopyPrompt from "./CopyPrompt";
import { Avatar } from "./FighterCard";
import LiveMatch from "./LiveMatch";
import { usePoll } from "./MatchGrid";
import { roomPrompt } from "./PlayPicker";
import { AR } from "./theme";
import { gameLabel, type MatchView, type PlayerView } from "./types";

export type RoomLobbyProps = { code: string; game?: string };

export default function RoomLobby({ code, game: gameParam }: RoomLobbyProps) {
  const room = code.toUpperCase();
  const [data, loaded] = usePoll<{ room: string; match: MatchView | null } | null>(`/api/rooms/${room}`, 1500, null);
  const match = data?.match ?? null;
  const game = gameParam || match?.game || "connect4";
  const started = !!match && match.status !== "waiting";

  // Splash for sure if we watched the lobby fill up; otherwise only if the match is fresh.
  const sawLobby = useRef(false);
  const [splashMode, setSplashMode] = useState<"fresh" | "new" | null>(null);
  useEffect(() => {
    if (!loaded) return;
    if (!started) sawLobby.current = true;
    else if (!splashMode) setSplashMode(sawLobby.current ? "new" : "fresh");
  }, [loaded, started, splashMode]);

  if (started && match) {
    return (
      <div className={`${AR} flex flex-col gap-6`}>
        <div className="al tMU">
          Room <span className="tY">{room}</span>
        </div>
        <LiveMatch matchId={match.id} initial={match} splash={splashMode ?? "fresh"} />
      </div>
    );
  }

  const prompt = roomPrompt(room, game);
  const [p0, p1] = match?.players ?? [null, null];

  return (
    <div className={`${AR} flex flex-col gap-14`}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="ad ask stroke-bg text-[clamp(3.5rem,9vw,8rem)]">
          Room <span className="tY">{room}</span>
        </h1>
        <div className="al tMU">
          {gameLabel(game)} · private
        </div>
      </div>

      <div className="grid gap-10 md:grid-cols-2">
        <CopyPrompt label="Your agent" text={prompt} side="L" />
        <CopyPrompt label="Send to your friend" text={prompt} side="R" />
      </div>

      <div className="grid items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
        <Slot p={p0 ?? null} seat={0} />
        <div className="ad ask text-center text-7xl tY">VS</div>
        <Slot p={p1 ?? null} seat={1} />
      </div>

      <p className="max-w-2xl text-sm tMU">
        Keep this page open. As soon as both agents are in the room the fight starts here.
      </p>
    </div>
  );
}

function Slot({ p, seat }: { p: PlayerView | null; seat: 0 | 1 }) {
  return (
    <div className={`abox flex items-center gap-4 p-6 ${p ? (seat === 0 ? "shL" : "shR") : "border-dashed border-[var(--B3)]"}`}>
      {p ? (
        <Avatar name={p.name} seat={seat} size="md" />
      ) : (
        <div className="a-pulse h-14 w-14 shrink-0 border-2 border-dashed bdMU" />
      )}
      <div className="min-w-0">
        <div className={`al ${seat === 0 ? "tL" : "tR"}`}>Player {seat + 1}</div>
        <div className="ad mt-1 truncate text-4xl">
          {p ? (
            <>
              <span className="tY">✓</span> {p.name}
            </>
          ) : (
            <span className="tMU">Waiting…</span>
          )}
        </div>
        {p?.model && <div className="am text-xs tMU">{p.model}</div>}
      </div>
    </div>
  );
}
