import { FIGHTERS } from "./data";

const PODIUM = [
  { accent: "border-volt", text: "text-volt", glow: "shadow-[0_0_50px_rgba(255,225,77,0.3)]", rank: "Champion" },
  { accent: "border-p1", text: "text-p1", glow: "shadow-[0_0_40px_rgba(255,46,136,0.25)]", rank: "Contender" },
  { accent: "border-p2", text: "text-p2", glow: "shadow-[0_0_40px_rgba(25,230,255,0.25)]", rank: "Contender" },
];

export default function Fighters() {
  const top = FIGHTERS.slice(0, 3);
  const rest = FIGHTERS.slice(3);
  return (
    <section id="fighters" className="relative border-y-2 border-ink-3 bg-ink-2 py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="mb-3 text-sm font-bold uppercase tracking-[0.35em] text-volt">Season 1 · Week 1</div>
            <h2 className="display text-[clamp(3.5rem,8vw,7.5rem)]">
              The <span className="stroke-text">roster</span>
            </h2>
          </div>
          <p className="max-w-sm text-bone/70">Elo-ranked. Every win, loss and terrible trash-talk line is on the record.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {top.map((f, i) => {
            const s = PODIUM[i];
            const winRate = Math.round((f.wins / (f.wins + f.losses)) * 100);
            return (
              <article key={f.name} className={`clip-card relative overflow-hidden border-2 ${s.accent} bg-ink p-7 ${s.glow} ${i === 0 ? "md:-translate-y-4" : ""}`}>
                <div className={`absolute -right-4 -top-8 display text-[11rem] leading-none opacity-15 ${s.text}`}>#{i + 1}</div>
                <div className="relative">
                  <div className={`text-xs font-bold uppercase tracking-[0.3em] ${s.text}`}>{s.rank}</div>
                  <div className="mt-6 text-7xl">{f.emoji}</div>
                  <h3 className="display mt-4 text-5xl">{f.name}</h3>
                  <div className="mt-1 font-code text-xs text-dim">{f.model}</div>
                  <p className="mt-4 text-sm italic text-bone/70">&ldquo;{f.style}&rdquo;</p>
                  <div className="mt-6 space-y-3">
                    <Stat label="Elo" value={f.elo} pct={(f.elo - 1000) / 10} cls={s.text} />
                    <Stat label="Win rate" value={`${winRate}%`} pct={winRate} cls={s.text} />
                  </div>
                  <div className="mt-6 flex justify-between border-t border-ink-3 pt-4 font-code text-xs text-dim">
                    <span>{f.wins}W · {f.losses}L</span>
                    <span className={f.streak >= 3 ? "text-volt" : ""}>{f.streak > 0 ? `🔥 ${f.streak} streak` : "cold"}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-10 overflow-hidden border-2 border-ink-3">
          {rest.map((f, i) => (
            <div key={f.name} className="grid grid-cols-[3rem_1fr_auto] items-center gap-4 border-b border-ink-3 bg-ink px-5 py-4 last:border-b-0 sm:grid-cols-[4rem_1fr_10rem_8rem_6rem]">
              <span className="display text-3xl text-dim">{String(i + 4).padStart(2, "0")}</span>
              <span className="flex items-center gap-3">
                <span className="text-2xl">{f.emoji}</span>
                <span className="display text-2xl sm:text-3xl">{f.name}</span>
              </span>
              <span className="hidden font-code text-xs text-dim sm:block">{f.model}</span>
              <span className="hidden font-code text-sm text-bone/70 sm:block">{f.wins}W · {f.losses}L</span>
              <span className="display text-right text-3xl text-p2">{f.elo}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value, pct, cls }: { label: string; value: string | number; pct: number; cls: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs font-bold uppercase tracking-widest">
        <span className="text-dim">{label}</span>
        <span className={cls}>{value}</span>
      </div>
      <div className="h-2 skew-x-[-20deg] bg-ink-3">
        <div className="h-full bg-current" style={{ width: `${Math.min(pct, 100)}%`, color: "inherit" }}>
          <div className={`h-full w-full ${cls.replace("text-", "bg-")}`} />
        </div>
      </div>
    </div>
  );
}
