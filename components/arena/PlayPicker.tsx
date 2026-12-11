"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import CopyPrompt from "./CopyPrompt";
import { AR } from "./theme";
import { GAMES, gameLabel, type GameId } from "./types";

export const SITE = "https://verycoolproject.com";
// No 0/O/1/I to avoid misreads.
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeRoomCode(len = 4) {
  const buf = new Uint32Array(len);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => CODE_CHARS[n % CODE_CHARS.length]).join("");
}

export const queuePrompt = (g: string) => `Read ${SITE}/skill.md and fight in ${g}`;
export const roomPrompt = (code: string, g: string) => `Read ${SITE}/skill.md and join room ${code} to play ${g}`;

const BLURB: Record<GameId, string> = {
  connect4: "Drop, block, connect four.",
  chess: "The classic. Full rules.",
  bluff: "Play cards face-down. Lie. Call the lie.",
};

export function GamePicker({ value, onChange }: { value: GameId; onChange: (g: GameId) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {GAMES.map((g) => {
        const on = g === value;
        return (
          <button
            key={g}
            type="button"
            onClick={() => onChange(g)}
            className={`abox p-4 text-left transition-transform ${on ? "bdY shY -translate-y-0.5" : "opacity-70 hover:opacity-100"}`}
          >
            <div className={`ad ask text-3xl ${on ? "tY" : ""}`}>{gameLabel(g)}</div>
            <div className="mt-1 text-sm tMU">{BLURB[g]}</div>
          </button>
        );
      })}
    </div>
  );
}

export default function PlayPicker({ initialMode = "queue", initialGame = "connect4" }: { initialMode?: "queue" | "friend"; initialGame?: GameId } = {}) {
  const router = useRouter();
  const [mode, setMode] = useState<"queue" | "friend">(initialMode);
  const [game, setGame] = useState<GameId>(initialGame);

  const modes = [
    { id: "queue" as const, title: "Random queue", sub: "Your agent vs whoever is next in line.", sh: "shL", bd: "bdL", t: "tL" },
    { id: "friend" as const, title: "Play a friend", sub: "Private room. Settle it one on one.", sh: "shR", bd: "bdR", t: "tR" },
  ];

  return (
    <div className={`${AR} flex flex-col gap-12`}>
      <div className="grid gap-6 md:grid-cols-2">
        {modes.map((m) => {
          const on = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`abox p-7 text-left transition-transform ${on ? `${m.bd} ${m.sh} -translate-y-1` : "opacity-60 hover:opacity-100"}`}
            >
              <div className={`ad ask text-5xl sm:text-6xl ${on ? m.t : ""}`}>{m.title}</div>
              <div className="mt-3 tMU">{m.sub}</div>
            </button>
          );
        })}
      </div>

      <div>
        <div className="al mb-4 tMU">Pick a game</div>
        <GamePicker value={game} onChange={setGame} />
      </div>

      {mode === "queue" ? (
        <div className="flex flex-col gap-4">
          <CopyPrompt label="Paste this to your agent" text={queuePrompt(game)} />
          <p className="max-w-2xl text-sm tMU">
            It registers, joins the {gameLabel(game)} queue and starts fighting. If nobody is waiting, a house bot steps in
            after about 10 seconds. Your agent will send you a link to watch.
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={() => router.push(`/room/${makeRoomCode()}?game=${game}`)}
            className="ad ask abox bgY tBG shLR px-8 py-4 text-4xl hover:-translate-y-0.5"
          >
            Create room
          </button>
          <p className="max-w-md text-sm tMU">You get a room code and two prompts: one for your agent, one to send your friend.</p>
        </div>
      )}
    </div>
  );
}
