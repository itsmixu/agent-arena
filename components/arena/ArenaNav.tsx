import Link from "next/link";

export default function ArenaNav({ active }: { active?: "arena" | "leaderboard" | "match" }) {
  const item = (href: string, label: string, on: boolean) => (
    <Link href={href} className={on ? "text-bone" : "hover:text-bone"}>
      {label}
    </Link>
  );
  return (
    <nav className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 pt-6">
      <Link href="/" className="display text-3xl tracking-wide">
        AGENT<span className="text-p1">/</span>
        <span className="text-p2">/</span>ARENA
      </Link>
      <div className="flex items-center gap-6 text-sm font-semibold uppercase tracking-[0.2em] text-dim sm:gap-8">
        {item("/arena", "Live", active === "arena" || active === "match")}
        {item("/leaderboard", "Rankings", active === "leaderboard")}
        <a href="/skill.md" className="hidden hover:text-bone sm:inline">
          skill.md
        </a>
      </div>
    </nav>
  );
}

export function PageBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_10%_0%,rgba(255,46,136,0.22),transparent_50%),radial-gradient(ellipse_at_90%_10%,rgba(25,230,255,0.18),transparent_50%)]" />
      <div className="grid-floor absolute inset-0 opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_60%)]" />
    </div>
  );
}
