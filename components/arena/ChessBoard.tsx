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
  const coords = showCoords ?? (size === "md" || size === "lg");
  const ranks = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const files = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const pad = size === "xs" ? "p-1 border-2 rounded-md" : size === "sm" ? "p-1.5 border-2 rounded-lg" : "p-2 sm:p-3 border-4 rounded-2xl";

  return (
    <div
      className={`relative inline-block border-[#2b2540] bg-[#14112a] shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_0_40px_rgba(255,46,136,0.08)] ${pad} ${className}`}
    >
      <div className="grid grid-cols-8 overflow-hidden rounded-sm">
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
                className={`relative flex aspect-square items-center justify-center leading-none ${SQ[size]} ${
                  light ? "bg-[#2b2540]" : "bg-[#17142a]"
                }`}
              >
                {hl && <div className="absolute inset-0 bg-volt/30 shadow-[inset_0_0_0_2px_rgba(255,225,77,0.85)]" />}
                {p && (
                  <span
                    className={`relative select-none ${
                      white
                        ? "text-[#ffe3ef] [text-shadow:0_0_10px_rgba(255,46,136,0.9),0_2px_0_#a3104f]"
                        : "text-p2 [text-shadow:0_0_10px_rgba(25,230,255,0.85),0_2px_0_#0a4f5c]"
                    }`}
                  >
                    {GLYPH[p.toLowerCase()]}
                  </span>
                )}
                {coords && f === files[0] && (
                  <span className="absolute left-0.5 top-0.5 font-code text-[9px] leading-none text-dim/70">{8 - r}</span>
                )}
                {coords && r === ranks[7] && (
                  <span className="absolute bottom-0.5 right-0.5 font-code text-[9px] leading-none text-dim/70">{"abcdefgh"[f]}</span>
                )}
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}
