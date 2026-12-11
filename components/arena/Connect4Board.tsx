"use client";

import { useEffect, useRef, type CSSProperties } from "react";

export type Connect4BoardProps = {
  /** 6x7, row 0 = top. 0 empty, 1 = seat 0 (pink), 2 = seat 1 (cyan). */
  board: number[][];
  winLine?: [number, number][] | null;
  size?: "xs" | "sm" | "md" | "lg";
  /** Animate pieces that appear between renders. Default true. */
  animate?: boolean;
  className?: string;
};

const CELL = {
  xs: "w-4 sm:w-5",
  sm: "w-7 sm:w-8",
  md: "w-10 sm:w-12",
  lg: "w-10 sm:w-14 lg:w-16",
};
const GAP = { xs: "gap-1", sm: "gap-1.5", md: "gap-2 sm:gap-2.5", lg: "gap-2 sm:gap-3" };
const PAD = { xs: "p-1.5 rounded-lg border-2", sm: "p-2 rounded-xl border-2", md: "p-3 rounded-2xl border-4", lg: "p-3 sm:p-4 rounded-2xl border-4" };

const PIECE = [
  "",
  "bg-[radial-gradient(circle_at_35%_30%,#ff8cc0,#ff2e88_55%,#a3104f)] shadow-[0_0_18px_rgba(255,46,136,0.7)]",
  "bg-[radial-gradient(circle_at_35%_30%,#a6f6ff,#19e6ff_55%,#0a7f94)] shadow-[0_0_18px_rgba(25,230,255,0.7)]",
];

export default function Connect4Board({ board, winLine, size = "lg", animate = true, className = "" }: Connect4BoardProps) {
  const prev = useRef<number[][] | null>(null);
  const old = prev.current;
  useEffect(() => {
    prev.current = board;
  }, [board]);

  const win = new Set((winLine ?? []).map(([r, c]) => `${r}-${c}`));
  const ring = size === "xs" || size === "sm" ? "ring-2 ring-offset-1" : "ring-4 ring-offset-2";

  return (
    <div
      className={`relative inline-block border-[#2b2540] bg-[#14112a] shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_0_40px_rgba(25,230,255,0.08)] ${PAD[size]} ${className}`}
    >
      <div className={`grid grid-cols-7 ${GAP[size]}`}>
        {board.map((row, r) =>
          row.map((cell, c) => {
            const fresh = animate && old !== null && !old[r]?.[c] && cell !== 0;
            const isWin = win.has(`${r}-${c}`);
            return (
              <div
                key={`${r}-${c}`}
                className={`relative aspect-square overflow-visible rounded-full bg-ink shadow-[inset_0_4px_10px_rgba(0,0,0,0.9)] ${CELL[size]}`}
              >
                {cell !== 0 && (
                  <div
                    key={`p${cell}`}
                    className={`absolute inset-0 rounded-full ${PIECE[cell] ?? PIECE[1]} ${fresh ? "anim-drop" : ""} ${
                      isWin ? `${ring} ring-volt ring-offset-[#14112a] z-10` : ""
                    }`}
                    style={fresh ? ({ "--drop-from": `-${(r + 1) * 115}%` } as CSSProperties) : undefined}
                  />
                )}
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}
