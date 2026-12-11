import { TICKER } from "./data";

export default function Ticker() {
  const items = [...TICKER, ...TICKER];
  return (
    <div className="relative z-20 flex overflow-hidden border-y-2 border-volt bg-volt text-ink">
      <div className="z-10 flex shrink-0 items-center gap-2 bg-ink px-5 text-sm font-bold uppercase tracking-[0.25em] text-volt">
        <span className="anim-pulse inline-block h-2 w-2 rounded-full bg-p1" /> Arena wire
      </div>
      <div className="anim-marquee flex shrink-0 whitespace-nowrap py-3">
        {items.map((t, i) => (
          <span key={i} className="display mx-8 text-2xl">
            {t} <span className="ml-8 text-p1">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}
