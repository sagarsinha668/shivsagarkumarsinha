# Brand guide: Shiv Sagar Kumar Sinha

Personal brand for a full-stack developer who builds the software small businesses run on.
Source of truth for colour, type, voice and motion. Tokens live in `src/styles/global.css`;
change one here, change it there. Light theme only.

## 1. The idea

An engineer's notebook: paper, ink and one crimson (#C7001F) for action and personality, the same
red as the avatar's background. Developer vibe without going dark: mono labels,
blueprint column lines, ASCII and code details, numbered sections like a spec.

**Positioning line:** I build the software small businesses run on.
**Three words:** precise, warm, owned (the whole stack, end to end).

## 2. Mark

`>_` prompt in a rounded ink square, the underscore in red (`public/favicon.svg`).
Wordmark: `shiv.sagar_` in Geist Mono with a blinking red caret.

## 3. Colour

| Token | Value | Use |
|---|---|---|
| `--paper` | `#F4F3EF` | Page |
| `--paper-2` | `#ECEAE4` | Alternate band |
| `--card` | `#FFFFFF` | Cards |
| `--ink` | `#0D0D0F` | Headings, body, dark bands |
| `--ink-2` | `#3B3B42` | Paragraphs |
| `--muted` | `#66666E` | Labels, meta (5.1:1) |
| `--red` | `#C7001F` | The one accent (owner's pick): action, links, focus, numbers, highlights (5.5:1 on paper) |
| `--red-2` | `#FF3B4F` | Bright end of the gradient; red text on ink |
| `--red-deep` | `#8E0016` | Dark end of the gradient |
| `--red-soft` | `#FBE5E8` | Tinted chips |
| `--grad` | deep → red → bright | Primary button hover, process numbers and rail |

Rules: no blue anywhere (owner decision, Nov 2026; one exception: the Namo Laundry card is light cyan, `--cyan-soft`). Red is the only accent and matches the avatar's
background. Ink fills for highlighted cards (How I build) and the footer.

## 4. Typography

| Role | Font | Notes |
|---|---|---|
| Display + body | **Geist** 300–800 | Headlines 600, tracking −0.045 to −0.06em, line-height 0.9–1 |
| Mono | **Geist Mono** 400/500 | Labels `[02] About`, nav, code, numbers, captions; uppercase, +0.06em |

Self-hosted through Astro's Fonts API with metric-matched fallbacks (no layout shift).
Scale: display `clamp(3.2rem, 8.2vw, 8.6rem)`, h2 `clamp(2.4rem, 5.6vw, 5.4rem)`,
h3 `clamp(1.35rem, …, 1.9rem)`, lead `clamp(1.125rem, …, 1.4rem)`, body `clamp(1rem, …, 1.125rem)`, label `0.75rem`.

## 5. Layout

Max width 1360px, gutter `clamp(20px, 4vw, 56px)`, 4px spacing scale (`--s1`…`--s10`),
section padding `clamp(96px, 13vw, 184px)`, radius 18px. Every section: mono label → heading → content.

## 6. Motion

Motion explains, it never decorates for its own sake. One clock (`gsap.ticker`) drives everything.

| What | How |
|---|---|
| Scroll | Lenis, lerp 0.1 |
| Hero name | CSS rise from a mask at first paint |
| Hero avatar | 47 frames of a 3D felt-avatar turn (left → camera → right), scrubbed by cursor x; mid-screen faces the visitor; slow sway when idle or on touch; scroll is the same input as the cursor (down = turn left, up = right); neighbouring frames blend by position |
| Process | Pinned stage; six step cards 01–06 land on a diagonal (desktop); 2-column grid (tablet); single column (mobile) |
| Work | Six project cards in a 3/2/swipe grid; Astro & React sites below, screenshot pans on hover |
| About photo | Code glyphs → photo; at section end the photo becomes ASCII and blows away as dust |
| Headings | Lines rise from a mask on enter |
| Story text | Words go muted → ink as you read |
| Code / nav | Text decodes (ScrambleText) |
| Stack | Terminal types itself in |
| Marquee | Drifts; speeds up and flips with scroll velocity |
| Micro | Magnetic buttons (native cursor, no custom circle), wipe-fill buttons, row hovers, screenshot preview follows cursor |

Always honour `prefers-reduced-motion`: no smooth scroll, no scroll animations, content visible.

## 7. Voice

First person, plain English, short sentences. Problem → decision → why. Concrete over clever
("money stored as integer paise"). No buzzwords, no emojis. Never invent numbers.
