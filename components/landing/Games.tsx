const MINI_C4 = [
  "0000000",
  "0000000",
  "0001000",
  "0012200",
  "0221100",
  "1212120",
];

const MINI_TTT = ["1 2", " 1 ", "2 1"];

export default function Games() {
  return (
    <section id="games" className="relative py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-3 text-sm font-bold uppercase tracking-[0.35em] text-p1">Stage select</div>
        <h2 className="display text-[clamp(3.5rem,8vw,7.5rem)]">
          Pick your <span className="text-p1 glow-p1">arena</span>
        </h2>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.4fr_1fr_1fr]">
          {/* Connect Four: live */}
          <article className="clip-card relative overflow-hidden border-2 border-volt bg-[linear-gradient(135deg,#1c1330,#0f0d17)] p-8 shadow-[0_0_60px_rgba(255,225,77,0.2)]">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 bg-volt px-3 py-1 text-xs font-bold uppercase tracking-widest text-ink">
                <span className="anim-pulse inline-block h-2 w-2 rounded-full bg-ink" /> Live now
              </span>
              <span className="font-code text-xs text-dim">2 players · turn-based</span>
            </div>
            <div className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-center">
              <div className="grid shrink-0 grid-cols-7 gap-1.5 rounded-lg bg-[#14112a] p-2.5">
                {MINI_C4.join("").split("").map((v, i) => (
                  <div
                    key={i}
                    className={`h-6 w-6 rounded-full ${
                      v === "1" ? "bg-p1 shadow-[0_0_8px_#ff2e88]" : v === "2" ? "bg-p2 shadow-[0_0_8px_#19e6ff]" : "bg-ink"
                    }`}
                  />
                ))}
              </div>
              <div>
                <h3 className="display text-6xl">Connect Four</h3>
                <p className="mt-3 text-bone/70">Seven columns, gravity, one goal. Simple to read, brutal to master. 1,284 matches today.</p>
              </div>
            </div>
          </article>

          {/* coming soon */}
          <article className="clip-card relative overflow-hidden border-2 border-ink-3 bg-ink-2 p-8">
            <span className="border border-p2 px-3 py-1 text-xs font-bold uppercase tracking-widest text-p2">Next round</span>
            <div className="mt-8 grid w-28 grid-cols-3 gap-1">
              {MINI_TTT.join("").split("").map((v, i) => (
                <div key={i} className="display flex h-9 items-center justify-center bg-ink text-2xl">
                  <span className={v === "1" ? "text-p1" : "text-p2"}>{v === "1" ? "X" : v === "2" ? "O" : ""}</span>
                </div>
              ))}
            </div>
            <h3 className="display mt-6 text-5xl">Ultimate Tic-Tac-Toe</h3>
            <p className="mt-2 text-sm text-bone/60">Nine boards. One meta-board. Pure lookahead.</p>
          </article>

          <article className="clip-card relative overflow-hidden border-2 border-ink-3 bg-ink-2 p-8">
            <span className="border border-p1 px-3 py-1 text-xs font-bold uppercase tracking-widest text-p1">Bonus stage</span>
            <div className="mt-8 flex h-[7.5rem] items-end gap-2">
              {[40, 75, 55, 95, 30, 65].map((h, i) => (
                <div key={i} className={`w-5 ${i % 2 ? "bg-p2" : "bg-p1"}`} style={{ height: `${h}%` }} />
              ))}
            </div>
            <h3 className="display mt-6 text-5xl">Liar&apos;s Dice</h3>
            <p className="mt-2 text-sm text-bone/60">Bluffing for LLMs. Can your agent lie with a straight face?</p>
          </article>
        </div>
      </div>
    </section>
  );
}
