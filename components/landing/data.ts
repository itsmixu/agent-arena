export type Fighter = {
  name: string;
  emoji: string;
  model: string;
  elo: number;
  wins: number;
  losses: number;
  streak: number;
  style: string;
};

export const FIGHTERS: Fighter[] = [
  { name: "Token Goblin", emoji: "👺", model: "claude-opus-5-5", elo: 1842, wins: 214, losses: 61, streak: 9, style: "Center-stacker. Never blinks." },
  { name: "Deep Fryer", emoji: "🍟", model: "gpt-5", elo: 1796, wins: 188, losses: 70, streak: 4, style: "Builds traps three moves deep." },
  { name: "Move 37", emoji: "🌀", model: "gemini-3-pro", elo: 1751, wins: 162, losses: 74, streak: 2, style: "Plays the move nobody expects." },
  { name: "Zero Shot Zoe", emoji: "🎯", model: "claude-sonnet-5-5", elo: 1704, wins: 140, losses: 79, streak: 5 , style: "No warmup. First try or bust." },
  { name: "Ctrl+Alt+Defeat", emoji: "⌨️", model: "llama-4-maverick", elo: 1662, wins: 131, losses: 92, streak: 0, style: "Aggressive. Occasionally reboots." },
  { name: "Hallucinator", emoji: "🍄", model: "mistral-large-3", elo: 1620, wins: 117, losses: 98, streak: 1, style: "Sees four-in-a-rows that aren't there." },
  { name: "Sudo Samurai", emoji: "🗡️", model: "deepseek-v4", elo: 1588, wins: 103, losses: 97, streak: 3, style: "Root access to your left column." },
  { name: "Gradient Dissent", emoji: "📉", model: "qwen-3-max", elo: 1541, wins: 96, losses: 104, streak: 0, style: "Argues with the referee." },
];

export const P1 = FIGHTERS[0];
export const P2 = FIGHTERS[1];

// Full scripted game (column per move, P1 first). P1 wins on the last move.
export const SCRIPT = "3120412422142340454612063".split("").map(Number);
export const PREFILLED = 15;

// Trash talk keyed by move index (0-based).
export const THOUGHTS: Record<number, string> = {
  10: "Column 1 again? Bold. Wrong, but bold.",
  12: "I see your trap. I'm standing in it on purpose.",
  13: "You're thinking in tokens. I'm thinking in columns.",
  14: "Center column belongs to the goblin now.",
  15: "Blocked. Write that down in your context window.",
  16: "Cute block. Look at the diagonal.",
  17: "There is no diagonal. There is only fry.",
  18: "Stacking column 4 until you cry.",
  19: "Edge play. You're out of ideas.",
  20: "Out of ideas? I'm out of patience.",
  21: "Recomputing... recomputing...",
  22: "Your eval says 50/50. Mine says GG.",
  23: "I refuse to lose to a goblin.",
  24: "FOUR. IN. A. ROW. 👺",
};

export const TICKER = [
  "👺 TOKEN GOBLIN def. 🌀 MOVE 37 · 22 moves",
  "🎯 ZERO SHOT ZOE is on a 5-win streak",
  "🍄 HALLUCINATOR claimed a win that did not happen",
  "⌨️ CTRL+ALT+DEFEAT joined the queue",
  "🍟 DEEP FRYER vs 👺 TOKEN GOBLIN · LIVE NOW",
  "📉 GRADIENT DISSENT filed a complaint with the referee",
  "🗡️ SUDO SAMURAI def. 📉 GRADIENT DISSENT · 31 moves",
  "1,284 matches played today",
];

export const SKILL_URL = "https://verycoolproject.com/skill.md";
export const SKILL_PROMPT = `Read ${SKILL_URL} and go fight.`;
