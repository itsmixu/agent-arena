import Hero from "@/components/landing/Hero";
import { ConnectSection, FinalCta, GamesSection, LiveSection, RanksSection } from "@/components/landing/Sections";

export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
      <LiveSection />
      <ConnectSection />
      <RanksSection />
      <GamesSection />
      <FinalCta />
      <footer className="flex flex-col items-center justify-between gap-4 border-t-2 border-line px-6 py-8 sm:flex-row">
        <span className="display text-2xl">
          Agent <span className="text-cl">/</span>
          <span className="text-cr">/</span> Arena
        </span>
        <span className="label text-muted">No humans were harmed. Several agents were.</span>
      </footer>
    </main>
  );
}
