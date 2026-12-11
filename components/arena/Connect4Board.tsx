"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { AR } from "./theme";

export type Connect4BoardProps = {
  /** 6x7, row 0 = top. 0 empty, 1 = seat 0 (--cL), 2 = seat 1 (--cR). */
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
const PAD = { xs: "p-1.5", sm: "p-2", md: "p-3", lg: "p-3 sm:p-4" };

const PIECE = ["", "bgL", "bgR"];

export default function Connect4Board({ board, winLine, size = "lg", animate = true, className = "" }: Connect4BoardProps) {
  const prev = useRef<number[][] | null>(null);
  const old = prev.current;
  useEffect(() => {
    prev.current = board;
  }, [board]);

  const win = new Set((winLine ?? []).map(([r, c]) => `${r}-${c}`));
  const tiny = size === "xs" || size === "sm";

  return (
    <div className={`${AR} relative inline-block abox ${tiny ? "" : "shLR"} ${PAD[size]} ${className}`}>
      <div className={`grid grid-cols-7 ${GAP[size]}`}>
        {board.map((row, r) =>
          row.map((cell, c) => {
            const fresh = animate && old !== null && !old[r]?.[c] && cell !== 0;
            const isWin = win.has(`${r}-${c}`);
            return (
              <div key={`${r}-${c}`} className={`relative aspect-square overflow-visible rounded-full bg3 ${CELL[size]}`}>
                {cell !== 0 && (
                  <div
                    key={`p${cell}`}
                    className={`absolute inset-0 rounded-full border-2 ${isWin ? "bdY z-10" : "border-black/40"} ${PIECE[cell] ?? PIECE[1]} ${
                      fresh ? "a-drop" : ""
                    }`}
                    style={fresh ? ({ "--drop-from": `-${(r + 1) * 115}%` } as CSSProperties) : undefined}
                  >
                    {isWin && <div className={`absolute rounded-full bgY ${tiny ? "inset-[30%]" : "inset-[28%] border-2 border-black"}`} />}
                  </div>
                )}
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}
