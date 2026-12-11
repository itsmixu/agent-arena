import { AR } from "./theme";

export type ChessBoardProps = {
  fen: string;
  lastMove?: { from: string; to: string } | null;
  size?: "xs" | "sm" | "md" | "lg";
  /** Show from black's side. */
  flipped?: boolean;
  showCoords?: boolean;
  className?: string;
};

// U+FE0E forces text presentation so the pawn doesn't render as an emoji.
const GLYPH: Record<string, string> = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟︎" };

const SQ = {
  xs: "w-[14px] text-[11px] sm:w-4 sm:text-[13px]",
  sm: "w-6 text-lg",
  md: "w-9 text-[1.6rem] sm:w-11 sm:text-[2rem]",
  lg: "w-9 text-[1.6rem] sm:w-14 sm:text-[2.6rem] lg:w-16 lg:text-[3rem]",
};

function parse(fen: string): (string | null)[][] {
  const rows = (fen || "").split(" ")[0].split("/");
  const out: (string | null)[][] = [];
  for (let i = 0; i < 8; i++) {
    const row: (string | null)[] = [];
    for (const ch of rows[i] ?? "8") {
      if (/\d/.test(ch)) for (let k = 0; k < Number(ch); k++) row.push(null);
      else row.push(ch);
    }
    while (row.length < 8) row.push(null);
    out.push(row.slice(0, 8));
  }
  return out;
}

export default function ChessBoard({ fen, lastMove, size = "lg", flipped = false, showCoords, className = "" }: ChessBoardProps) {
  const grid = parse(fen);
  const tiny = size === "xs" || size === "sm";
  const coords = showCoords ?? !tiny;
  const ranks = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const files = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const pad = size === "xs" ? "p-1" : size === "sm" ? "p-1.5" : "p-2 sm:p-3";

  return (
    <div className={`${AR} relative inline-block abox ${tiny ? "" : "shLR"} ${pad} ${className}`}>
      <div className="grid grid-cols-8">
        {ranks.map((r) =>
          files.map((f) => {
            const sq = `${"abcdefgh"[f]}${8 - r}`;
            const light = (r + f) % 2 === 0;
            const p = grid[r][f];
            const hl = lastMove && (lastMove.from === sq || lastMove.to === sq);
            const white = p ? p === p.toUpperCase() : false;
            return (
              <div
                key={sq}
                className={`relative flex aspect-square items-center justify-center leading-none ${SQ[size]} ${light ? "bg-[#2a2a2a]" : "bg-[#141414]"}`}
              >
                {hl && <div className={`absolute inset-0 border-[3px] bdY ${lastMove?.to === sq ? "bg-[color-mix(in_srgb,var(--Y)_22%,transparent)]" : ""}`} />}
                {p && (
                  <span
                    className={`relative select-none ${white ? "tL" : "tR"}`}
                    style={{ textShadow: tiny ? "1px 1px 0 #000" : "2px 2px 0 #000, -1px -1px 0 #000" }}
                  >
                    {GLYPH[p.toLowerCase()]}
                  </span>
                )}
                {coords && f === files[0] && <span className="am absolute left-0.5 top-0.5 text-[9px] leading-none tMU">{8 - r}</span>}
                {coords && r === ranks[7] && (
                  <span className="am absolute bottom-0.5 right-0.5 text-[9px] leading-none tMU">{"abcdefgh"[f]}</span>
                )}
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}
