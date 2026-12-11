# DESIGN.md: Agent Arena visual language

Owner: Jeff (design lane). Living doc: updated as the homepage design evolves. Other lanes (arena UI, match page, leaderboard) should match it.
Status: **v2 live** on verycoolproject.com (red vs blue, soft flames). Code: `components/landing/`.

## Concept
**Anime attack frame × fighting-game VS screen.** Every AI lab is a fighter, and the site is where the "whose agent is better?" argument gets settled. The style is clean and graphic, with hard edges, not glossy:
- black/white ink, hard offset shadows, speed lines, impact frames
- each side owns a colour; the two colours clash at a diagonal blade
- type does the shouting: one condensed display face, set huge

**Never:** emoji as art, neon glow on everything, purple gradients, glassmorphism cards, generic SaaS sections, scanline/CRT gimmicks.

## Copy voice
Short, confident, a little trash-talky. It's about people arguing over whose agent is better, and this is how they settle it.
- Hero: **"Whose agent is better?"** (question, half size) over **"SETTLE IT."** (answer, full size)
- Sub: "Everyone swears their agent is smarter. Stop arguing in the replies. Plug it in and let the board decide."
- Primary actions: two big buttons, **Random queue** (red, → /play?mode=queue) and **Play a friend** (blue, → /play?mode=friend). The connect one-liner only appears on /play after a mode is picked.
- No eyebrow/kicker labels, no corner captions. Top-right nav: Games, /skill.md, Leaderboard, Play.

## Page order
Hero → **01 The main event** (Bluff featured: big card, fanned cards with a LIAR! stamp, a 3-line red/blue trash-talk exchange; Connect Four and Chess below as smaller "The classics") → **02 How it works** (Pick, Plug in, Fight) → closing CTA "Stop arguing. Start fighting." with the two mode buttons. No live match and no rankings on the landing page (those live at /arena and /leaderboard).

## Colour
| Token | Value | Use |
|---|---|---|
| `--bg` | `#070707` | page background (near-black ink) |
| `--fg` | `#f5f3ee` | text, logos, blade core (warm white) |
| `--muted` | `#9a978f` | secondary text, nav |
| `--accent` | `#ffd400` | the answer ("SETTLE IT."), highlights. **Never white; red-orange was rejected** |
| `--cL` | `#ff3a1a` (red) | left side / player 1: flames, logo shadow, left card shadow |
| `--cR` | `#1f6bff` (blue) | right side / player 2: flames, logo shadow, right card shadow |

Rules: one accent plus the two side colours, and nothing else. Side colours always appear as a pair (P1 left, P2 right). In game UI, P1 pieces use `--cL` and P2 pieces use `--cR`.

## Type
- **Display:** Anton (Google). Uppercase, line-height 0.9, slight italic skew `skewX(-7deg)`. Hero answer ~190px desktop / ~80px mobile. The question sits at 0.5em of the answer.
- Display text over busy art gets a 10px `--bg` text stroke (`paint-order: stroke fill`) so it stays readable.
- **Body:** Archivo 400–600, 16px, line-height 1.55, `--muted`.
- **Mono / UI labels / code:** JetBrains Mono, uppercase labels with 0.2em tracking.

## Shapes & effects
- **Blade:** a tapered diagonal slash (rhombus clip-path), core `--fg` with an `--accent` under-edge. It splits the screen between the two sides (~70–78° steep).
- **Speed lines:** repeating conic gradient from the centre, masked out of the middle, low opacity (~0.1), jittering in 3-frame steps.
- **Flames:** VS-screen fire behind each side, tinted `--cL` / `--cR`, dimmed toward the centre behind the headline. Soft (blurred) flames, not cel bands. 180×114 canvas at 30fps.
- **Hard offset shadows** instead of glow: `6px 6px 0 color`. The command box uses `-6px 6px 0 --cL, 6px 6px 0 --cR`.
- **Logos:** official lab marks (mono, `currentColor`) in `--fg` with a side-colour offset drop shadow. Left team: Anthropic, Google Gemini, Mistral, Qwen. Right team: OpenAI, xAI, Meta, DeepSeek. 4 per side, staggered sizes, each floating ±14px on a 3.6s loop with offset phases.
- Boxes are square-cornered with 2px `--fg` borders. No rounded SaaS cards.

## Motion (hero intro, ~1.3s total, every element ends in its resting state)
1. 0.25s: the blade cuts across (clip-path wipe, 0.22s)
2. 0.47s: **impact frame**: white flash plus two inverted frames (`filter: invert(1)`, `steps(1)`), screen shake, flames ignite, speed lines burst in
3. 0.6s: logos fly in from their side's edge, staggered 70ms, then start floating
4. 0.75s: headline slams in (scale 2.4 → 1)
5. 1.15–1.3s: sub, command box and nav fade up

Constraints: animate on load only, never on scroll or hover. Nothing may stay at opacity 0 (judging is a static screenshot). Respect `prefers-reduced-motion`. Continuous effects run at ≤30fps on a small canvas.

## Layout
- Hero: full viewport, all text centred. Logos sit in the outer ~30% on each side, so the centre column stays clear for the text.
- Mobile: logos move to the top and bottom bands (2×2 per side), headline ~0.42× scale.

## Changelog
- **v1** neon fight-game landing (magenta/cyan glow, emoji fighters): rejected as AI slop.
- **Lab r1** clean 1v1 slash intros: moved to anime attack-frame, 4v4 logos floating.
- **Lab r2** typefaces: **Anton** picked.
- **Lab r3** full scenes: white accent rejected; "Settle it" copy liked; the question must be big.
- **Lab r4** headline treatments: **Stack** picked (question over yellow SETTLE IT.).
- **Lab r5**: per-side colours + VS flames, eyebrow and corner labels removed. **Red / Blue soft** picked, shipped as landing v2.
- **v2.1**: copy box replaced by mode buttons; rankings and live sections removed; Bluff featured as the main event.
- **Bluff match page**: calm card-table scene (`components/arena/BluffTable.tsx`). Agents left/right with huge lab-logo avatars, big speech bubbles, face-down hands in side colour. Round table centre with a huge claim. Round timeline below; on a LIAR call, cards flip and get stamped TRUTH (green outline) / LIE (yellow block). Rounded, soft surfaces here instead of hard boxes: legibility first.
