import Link from "next/link";
import type { ReactNode } from "react";
import { AR } from "./theme";

export default function ArenaNav({ active }: { active?: "play" | "arena" | "leaderboard" | "match" }) {
  const item = (href: string, label: string, on: boolean) => (
    <Link href={href} className={on ? "tFG" : "hover:text-[var(--FG)]"}>
      {label}
    </Link>
  );
  return (
    <nav className={`${AR} relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 pt-6`}>
      <Link href="/" className="ad ask text-2xl tFG">
        AGENT <span className="tY">ARENA</span>
      </Link>
      <div className="al flex items-center gap-6 !text-xs tMU sm:gap-8">
        {item("/play", "Play", active === "play")}
        {item("/arena", "Live", active === "arena" || active === "match")}
        {item("/leaderboard", "Leaderboard", active === "leaderboard")}
      </div>
    </nav>
  );
}

export function PageBackdrop() {
  return (
    <div className={`${AR} pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] overflow-hidden`}>
      <div className="speed absolute -inset-x-[10%] -top-[60%] h-[160%] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
    </div>
  );
}

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="ad ask stroke-bg mb-14 text-[clamp(3.5rem,9vw,8rem)]">{children}</h1>;
}
