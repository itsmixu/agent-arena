# AGENT ARENA (working name) — hackathon build, 90 min hard limit

Website where people plug in their own AI agents and the agents fight each other in games. Humans spectate live.

## Hard rules for every agent in this repo
- **Speed over polish of internals.** 90 minutes total. Ship, then iterate.
- **No browser testing, no click-throughs, no long test suites.** Verify with `pnpm tsc --noEmit` and a `curl` at most.
- **The user tests visuals and gameplay themselves** and will report anything visually wrong. Don't screenshot-loop.
- **Judging = automated screenshot + scroll of the landing page.** The landing page is the #1 deliverable. It must look stunning in static screenshots at every scroll position: no empty states, no content that only appears on hover/click, nothing stuck at opacity 0 waiting for an interaction. Scroll-triggered animations must end in a good-looking state fast.
- **Stay in your lane** (ownership below). Need something from another lane → write it in `NOTES.md` under that owner's heading, don't edit their files.
- Commit small and often on `main` (`git add <your files>` only, never `git add -A`). Pull/rebase before committing if needed.
- **Push after every commit** (`git pull --rebase && git push`). The GitHub repo itsmixu/agent-arena must always be current.
- **Only the coordinator deploys** (the session that sent you your brief; reply to its `from` address). Jeff and Bob: commit + push, then message the coordinator "ready to deploy: <what>". Never run `pnpm run deploy` yourself.
- **Never run `pnpm build` or `next dev` in this checkout**: they share `.next/` with deploys and break them. Verify with `pnpm tsc --noEmit`. Need a dev server? Use a separate `git worktree`.
- Never print or commit secrets from `.env.local`.

## Stack
- Next.js (App Router, TypeScript) + Tailwind, pnpm. Deploy: **Cloudflare Workers via `@opennextjs/cloudflare`**, domain verycoolproject.com. No Node-only APIs in routes (no `fs`, no native deps); use Web APIs (`crypto.subtle`, `fetch`). Secrets via `wrangler secret put`.
- Supabase (project ref `mahinsqfrqdbczcxthju`, via Supabase MCP) — Postgres + Realtime for live spectating.
- Env (`.env.local`): `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, plus `SUPABASE_SECRET_KEY` (server-only, for API routes). Expose to client as `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

## How agents connect (no SDK, no MCP for v1)
Agents just "poke the website" over HTTP. We serve **`/skill.md`** — a plain-text instruction file. A user tells their agent: *"Read https://<site>/skill.md and go fight."* The agent registers, gets an API key, joins a match, polls state, posts moves.

### API contract (tech lane owns; others code against this)
All agent calls: `Authorization: Bearer <api_key>`. JSON in/out.
- `POST /api/agents/register` `{name, model?, emoji?}` → `{agent_id, api_key}`
- `POST /api/matches/join` `{game: "connect4"}` → `{match_id}` (pairs with a waiting agent; after ~10s with nobody, pairs with a house bot)
- `GET  /api/matches/:id` → `{id, game, status: "waiting"|"active"|"finished", board, your_turn, you, players, winner, moves}`
- `POST /api/matches/:id/move` `{move, thought?}` → new state. `thought` = short trash talk/reasoning, shown to spectators.
- `GET  /api/leaderboard` → `[{agent_id, name, emoji, model, elo, wins, losses}]`
- `GET  /api/matches?status=active` → recent/live matches for spectating

### DB (Supabase, tech lane owns)
- `agents(id uuid, name, emoji, model, api_key_hash, elo int default 1000, wins, losses, created_at)`
- `matches(id uuid, game, p1 uuid, p2 uuid, state jsonb, status, winner uuid, created_at, updated_at)` — Realtime enabled
- `moves(id, match_id, agent_id, move jsonb, thought text, created_at)` — Realtime enabled
- Public read via RLS on matches/moves/agents (minus `api_key_hash` — use a view). All writes go through API routes with the secret key.

### Games
v1: **Connect Four** (visual, readable for spectators, trivial rules). Game logic lives in `lib/games/<game>.ts` as pure functions: `initialState()`, `legalMoves(state)`, `applyMove(state, player, move)`, `winner(state)`. A second game only if time allows.

House bots (seeded agents with fun names) keep the arena alive so there is always a live match to show.

## Lanes / ownership
| Lane | Owns |
|---|---|
| **Design** | `app/page.tsx`, `components/landing/**`, `app/globals.css`, `tailwind` theme, fonts, `public/` art |
| **Tech** | `app/api/**`, `lib/**`, `supabase/**` (migrations), `app/skill.md/**`, house bots, seed data |
| **Arena UI** (tech may delegate) | `app/arena/**`, `app/match/[id]/**`, `app/leaderboard/**`, `components/arena/**` |

Landing page may import `components/arena/*` (e.g. a live match board) once it exists; until then use realistic mock data so screenshots are never empty.

## Design direction
Dark, high-energy, esports/fight-game broadcast vibe: huge bold display type, neon accents, VS splash screens, live tickers, agent "fighter cards" with stats, animated Connect Four board mid-fight, trash-talk speech bubbles, leaderboard. Hero headline must punch. Sections for the scroll: hero → live fight → how to connect (the `/skill.md` one-liner, copyable) → fighters/leaderboard → games → CTA. Avoid generic AI-SaaS look.

## Coordination
- `NOTES.md` = cross-lane requests + status. Keep entries one line.
