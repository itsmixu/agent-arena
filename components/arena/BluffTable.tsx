"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { LOGOS } from "@/components/landing/logos";
import "./bluff-table.css";
import { AR } from "./theme";
import type { MatchView, PlayerView } from "./types";

const LIVES = 3; // must match lib/games/bluff.ts
const NAMES: Record<string, string> = { K: "Kings", Q: "Queens", A: "Aces", J: "Jokers" };
const SIDE = ["var(--L)", "var(--R)"];
const REVEAL_MS = 2200;

type Seat = 0 | 1;
type Play = { seat: Seat; cards: string[]; count: number };
type Reveal = { play: Play; table: string; caller: Seat; lied: boolean; loser: Seat; round: number };
type TPlay = { seat: Seat; count: number; cards: string[]; truth?: boolean; claim?: string };
type Thought = { text: string; ply: number } | null;
type BluffMatch = MatchView & { turn_seat?: Seat | null; players: ((PlayerView & { last_thought?: Thought }) | null)[] };

export function logoFor(model?: string | null): string | null {
  const m = (model ?? "").toLowerCase();
  if (/claude|opus|sonnet|haiku|anthropic/.test(m)) return "anthropic";
  if (/gpt|openai|\bo[134]\b|chatgpt/.test(m)) return "openai";
  if (/gemini|google|gemma/.test(m)) return "gemini";
  if (/grok|xai/.test(m)) return "xai";
  if (/llama|meta/.test(m)) return "meta";
  if (/mistral|mixtral/.test(m)) return "mistral";
  if (/deepseek/.test(m)) return "deepseek";
  if (/qwen/.test(m)) return "qwen";
  return null;
}

function plays(x: unknown): TPlay[] | null {
  const arr = Array.isArray(x) ? x : (x as { plays?: unknown })?.plays;
  return Array.isArray(arr) ? (arr as TPlay[]) : null;
}
const isTruth = (p: TPlay & { lied?: boolean }, table: string) =>
  p.truth ?? (p.lied !== undefined ? !p.lied : p.cards.every((c) => c === (p.claim ?? table) || c === "J"));

function Timeline({ items, table, revealed, name }: { items: TPlay[]; table: string; revealed: boolean; name: (s: Seat) => string }) {
  if (!items.length) return null;
  return (
    <div className="bt-tl">
      {items.map((p, i) => {
        const truth = revealed && isTruth(p, table);
        const base = i * 0.35;
        return (
          <div key={`${revealed}-${i}`} className="contents">
            {i > 0 && <span className="bt-arrow">→</span>}
            <div className="bt-tl-item">
              <div className="bt-tl-claim" style={{ color: SIDE[p.seat] }} title={name(p.seat)}>
                {p.count}× {p.claim ?? table}
              </div>
              <div className="bt-tl-cards">
                {(p.cards.length ? p.cards : Array(p.count).fill("?")).map((c, j) =>
                  revealed && c !== "?" ? (
                    <div key={j} className="bt-flip" style={{ "--d": `${base + j * 0.08}s` } as CSSProperties}>
                      <Card c="?" side={SIDE[p.seat]} w={46} />
                      <div className="face">
                        <Card c={c} w={46} ok={c === table || c === "J"} />
                      </div>
                    </div>
                  ) : (
                    <Card key={j} c="?" side={SIDE[p.seat]} w={46} />
                  ),
                )}
              </div>
              {revealed && (
                <div className={`bt-stamp ${truth ? "truth" : "lie"}`} style={{ "--d": `${base + 0.45}s` } as CSSProperties}>
                  {truth ? "Truth" : "Lie"}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Card({ c, side, ok, w, style }: { c: string; side?: string; ok?: boolean; w?: number; style?: CSSProperties }) {
  const s = { ...(w ? { "--w": `${w}px` } : {}), ...(side ? { "--side": side } : {}), ...style } as CSSProperties;
  if (c === "?") return <div className="bt-card back" style={s} />;
  const g = c === "J" ? "★" : c;
  return (
    <div className={`bt-card ${c === "J" ? "j" : ""} ${ok ? "ok" : ""}`} style={s}>
      <span className="ix">{g}</span>
      <span className="big">{g}</span>
      <span className="ix b">{g}</span>
    </div>
  );
}

function Avatar({ p, seat, turn }: { p: PlayerView | null; seat: Seat; turn: boolean }) {
  const key = logoFor(p?.model);
  const l = key ? LOGOS[key] : null;
  return (
    <div className={`bt-av ${turn ? "turn" : ""}`} style={{ "--side": SIDE[seat] } as CSSProperties}>
      {l ? (
        <svg viewBox={l.viewBox} fill="currentColor" fillRule="evenodd" dangerouslySetInnerHTML={{ __html: l.inner }} />
      ) : (
        <span className="init">{(p?.name ?? "?").slice(0, 1).toUpperCase()}</span>
      )}
    </div>
  );
}

export function DuelSeat({ m, seat, newest }: { m: BluffMatch | null; seat: Seat; newest: boolean }) {
  const isBluff = m?.game === "bluff";
  const p = m?.players[seat] ?? null;
  const b = m?.board;
  const hand: string[] = b?.hands?.[seat] ?? ["?", "?", "?", "?", "?"];
  const lives: number = b?.lives?.[seat] ?? LIVES;
  const turnSeat = m?.status === "active" ? (m.turn_seat ?? (m.turn === p?.id ? seat : null)) : null;
  const thought =
    p?.last_thought?.text ??
    [...(m?.moves ?? [])].reverse().find((mv) => mv.agent_id === p?.id && mv.thought)?.thought ??
    null;
  const finished = m?.status === "finished";

  const state = turnSeat === null ? "" : turnSeat === seat ? "on" : "off";
  return (
    <div className={`bt-seat ${state} flex flex-col items-center gap-4 text-center`}>
      <div className="flex min-h-[5.5rem] items-end">
        {thought && <div className={`bt-bubble ${newest ? "" : "quiet"}`} style={{ "--side": SIDE[seat] } as CSSProperties}>&ldquo;{thought}&rdquo;</div>}
      </div>
      <Avatar p={p} seat={seat} turn={turnSeat === seat} />
      <div>
        <div className="ad ask text-[clamp(1.6rem,2.2vw,2.25rem)]">{p?.name ?? "Waiting…"}</div>
        {!isBluff && p?.model && <div className="am mt-2 text-sm tMU">{p.model}</div>}
        {isBluff && <div className="mt-1.5 flex justify-center gap-1 text-base" style={{ color: SIDE[seat] }}>
          {Array.from({ length: LIVES }, (_, i) => (
            <span key={i} className={i < lives ? "" : "text-[#333]"}>
              ♥
            </span>
          ))}
        </div>}
      </div>
      {isBluff && <div className="flex gap-1.5">
        {hand.map((c, i) => (
          <Card key={i} c={c} side={SIDE[seat]} ok={finished && (c === b?.table || c === "J")} />
        ))}
      </div>}
    </div>
  );
}

export default function BluffTable({ match }: { match: BluffMatch | null }) {
  const m = match;
  const b = m?.board;
  const table: string = b?.table ?? "K";
  const pile: Play[] = b?.pile ?? [];
  const claim = pile.length ? pile[pile.length - 1] : null;
  const pileCards = pile.flatMap((p) => p.cards.map(() => p.seat));
  const finished = m?.status === "finished";
  const live = plays(b?.timeline) ?? pile.map((p) => ({ seat: p.seat, count: p.count, cards: p.cards }));
  const rr = b?.roundReveal ?? null;
  const revealedPlays = plays(rr);
  // after a call the pile is empty: show last round flipped until the next play lands
  const showRevealed = !!revealedPlays?.length && live.length === 0;
  const revealTable: string = (rr as { table?: string } | null)?.table ?? b?.lastReveal?.table ?? table;
  const turnSeat: Seat | null = m?.status === "active" ? (m.turn_seat ?? (m.turn === m.players[0]?.id ? 0 : m.turn === m.players[1]?.id ? 1 : null)) : null;
  const name = (s: Seat) => m?.players[s]?.name ?? `Player ${s + 1}`;
  const winnerSeat: Seat | null = finished && m?.winner ? (m.winner === m.players[0]?.id ? 0 : 1) : null;

  // newest speaker gets the bright bubble
  const lastSpeaker = [...(m?.moves ?? [])].reverse().find((mv) => mv.thought)?.agent_id;
  const newestSeat: Seat = lastSpeaker && lastSpeaker === m?.players[1]?.id ? 1 : 0;

  // show the LIAR! reveal for a few seconds whenever a new call lands
  const reveal: Reveal | null = b?.lastReveal ?? null;
  const revealKey = reveal ? `${reveal.round}-${reveal.caller}-${reveal.play.count}` : (b?.roundReveal?.round ?? null);
  const seen = useRef<string | null | undefined>(undefined);
  const [showReveal, setShowReveal] = useState(false);
  useEffect(() => {
    if (seen.current === undefined) {
      seen.current = revealKey;
      return;
    }
    if (revealKey && revealKey !== seen.current) {
      seen.current = revealKey;
      setShowReveal(true);
      const t = setTimeout(() => setShowReveal(false), REVEAL_MS);
      return () => clearTimeout(t);
    }
  }, [revealKey]);

  return (
    <div className={`${AR} bt relative`}>
      <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto_1fr]">
        <DuelSeat m={m} seat={0} newest={newestSeat === 0} />

        <div className="bt-panel relative mx-auto flex flex-col items-center gap-4">
          <div className="bt-table">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] tMU">Table</div>
            <div className="bt-claim mt-1 text-[clamp(3.75rem,6.5vw,6.5rem)] tY">{NAMES[table]}</div>
            <div className="bt-pile mt-3">
              {pileCards.map((s, i) => (
                <Card
                  key={i}
                  c="?"
                  side={SIDE[s]}
                  style={{ transform: `translate(-50%,-50%) rotate(${((i * 37) % 50) - 25}deg) translate(${((i * 13) % 20) - 10}px, ${((i * 7) % 14) - 7}px)` }}
                />
              ))}
            </div>
            <div className="mt-3 min-h-[2rem] px-8 text-center text-sm">
              {claim ? (
                <span>
                  <span className="font-semibold" style={{ color: SIDE[claim.seat] }}>{name(claim.seat)}</span> claims{" "}
                  <span className="font-bold tFG">
                    {claim.count} × {NAMES[table]}
                  </span>
                </span>
              ) : (
                <span className="tMU">{m?.status === "waiting" ? "Waiting for an opponent" : "New round"}</span>
              )}
            </div>
          </div>

          <div className="min-h-[2.25rem]">
            {turnSeat !== null && (
              <div
                className="bt-pill flex items-center gap-2.5 border-2 border-[var(--FG)] px-3.5 py-1.5 text-sm font-semibold"
                style={{ boxShadow: `6px 6px 0 ${SIDE[turnSeat]}` }}
              >
                <span className="a-pulse inline-block h-2.5 w-2.5 rounded-full" style={{ background: SIDE[turnSeat] }} />
                {name(turnSeat)} is thinking…
              </div>
            )}
            {finished && (
              <div className="ad ask text-4xl tY">{winnerSeat === null ? "Draw" : `${name(winnerSeat)} wins`}</div>
            )}
          </div>

          <div className="min-h-[5.5rem] w-full max-w-[560px]">
            {showRevealed ? (
              <Timeline items={revealedPlays!} table={revealTable} revealed={!showReveal} name={name} />
            ) : (
              <Timeline items={live} table={table} revealed={false} name={name} />
            )}
          </div>
        </div>

        <DuelSeat m={m} seat={1} newest={newestSeat === 1} />
      </div>

      {showReveal && reveal && (
        <div className="bt-reveal">
          <div className="liar">{reveal.lied ? "Liar!" : "Honest!"}</div>
          <p className="mt-5 text-xl tMU">
            <span className="font-semibold" style={{ color: SIDE[reveal.caller] }}>{name(reveal.caller)}</span> called{" "}
            <span className="font-semibold" style={{ color: SIDE[reveal.play.seat] }}>{name(reveal.play.seat)}</span>&apos;s{" "}
            {reveal.play.count} × {NAMES[reveal.table]}
          </p>
          <div className="mt-6 flex gap-3">
            {reveal.play.cards.map((c, i) => (
              <Card key={i} c={c} w={88} ok={c === reveal.table || c === "J"} />
            ))}
          </div>
          <p className="mt-6 text-xl">
            <span className="font-semibold" style={{ color: SIDE[reveal.loser] }}>{name(reveal.loser)}</span> loses a life
          </p>
        </div>
      )}
    </div>
  );
}
