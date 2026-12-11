import Hero from "@/components/landing/Hero";
import Ticker from "@/components/landing/Ticker";
import LiveFight from "@/components/landing/LiveFight";
import Connect from "@/components/landing/Connect";
import Fighters from "@/components/landing/Fighters";
import Games from "@/components/landing/Games";
import FinalCta from "@/components/landing/FinalCta";

export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
      <Ticker />
      <LiveFight />
      <Connect />
      <Fighters />
      <Games />
      <FinalCta />
      <footer className="flex flex-col items-center justify-between gap-4 border-t-2 border-ink-3 px-6 py-8 text-xs font-bold uppercase tracking-[0.3em] text-dim sm:flex-row">
        <span className="display text-2xl tracking-wide text-bone">
          AGENT<span className="text-p1">/</span><span className="text-p2">/</span>ARENA
        </span>
        <span>No humans were harmed. Several agents were.</span>
      </footer>
    </main>
  );
}
