# AGENTS.md

Instructions for AI coding agents (Claude Code, Cursor, Antigravity) working on this repo.
Read `brand.md` before touching anything visual.

## What this is

A static portfolio for Shiv Sagar Kumar Sinha (full-stack software developer) aimed at recruiters
and hiring managers: one long homepage plus one case-study page per engineering story.
Astro, deployed to Vercel (`vercel.json`: redirects, headers). **Canonical origin: `https://shivsagarkumarsinha.vercel.app`**, set once
in `astro.config.mjs` (`site`). Never hard-code another domain.

## Commands

```
npm install
npm run dev       # http://localhost:4321
npm run build     # outputs dist/
npm run preview
```

## Hard rules

1. **`dist/` under 5 MB.** Images live in `src/assets/` and render through `astro:assets`
   (`<Image>` / `getImage`). Never put raw screenshots in `public/`.
2. **Dependencies:** `gsap` (ScrollTrigger, SplitText, ScrambleText), `lenis`, `three` (About photo only,
   lazy-loaded), `lucide-static` (build time). No new runtime dependency without a reason.
3. **Content lives in `src/data/content.ts`.** Components never hard-code copy. Add a case study by adding
   an object to `caseStudies`; its page, sitemap entry, llms.txt line and JSON-LD are generated.
4. **Never invent metrics, testimonials or claims.** Facts come from the resume PDF and `Readme.md` only.
   Tagline: "Vision to reality" (`person.tagline`).
4b. **Every `<img>` alt contains `person.brand`** ("Shiv Sagar Kumar Sinha, full stack MERN developer"): photos lead
   with it, project screenshots end with "built by …". No empty alts.
5. **Colours, fonts, spacing only from tokens** in `src/styles/global.css`. Accent is
   `--red` (#c7001f, the only accent; no blue) and `--grad`; `--red-2` for red on ink.
   One owner exception: `--cyan-soft` (light #20d5fe) as the Laundrify card background in Work.
6. **Light theme only** (owner decision, Nov 2026).
7. **Accessibility:** semantic HTML, one `<h1>` per page, alt text, visible focus, keyboard reachable,
   `prefers-reduced-motion` respected. SplitText must use `aria: 'none'`.
8. **Mobile first.** Rails use native `overflow-x` + `scroll-snap`; desktop may pin/enhance with GSAP.
9. **Performance budget (Lighthouse mobile):** CLS 0, TBT < 200 ms, LCP < 2.5 s. To keep it:
   - the motion bundle loads after the `load` event (Base.astro); hero intro is CSS, not JS;
   - the hero avatar loads its 23 other frames only on first user intent; the rest frame is the LCP image
     and is preloaded from `index.astro` with the same `getImage` options as `Hero.astro`;
   - GTM (GA4 + Clarity) loads on first interaction or after 8 s;
   - setup in `motion.ts` runs as a queue of small tasks (`tasks.push`); add to the queue, don't run big
     work at module top level;
   - one clock: everything animates from `gsap.ticker`. No own `requestAnimationFrame` loops.

## Structure

```
src/
  data/content.ts        all copy: person, seo, caseStudies, projectGroups (3 groups, 3-6 each; `stacked` = sticky case-study cards), process, experience, stack, faq
  data/ascii.ts          generated text portrait (Contact)
  styles/global.css      design tokens, base styles, utilities
  scripts/motion.ts      Lenis + GSAP choreography + micro-interactions (attribute driven)
  scripts/avatar.ts      hero avatar: 47 video frames; one target from cursor x + scroll (down = left), position-blended frames, idle sway
  data/avatar.ts         the frame list and the rest frame
  scripts/ash.ts         About photo: glyphs -> photo -> ASCII dust (three.js, lazy)
  layouts/Base.astro     <head>: per-page title, description, keywords, canonical, OG/Twitter (share image per page:
                         case studies use their screenshot, other pages the hero capture), JSON-LD graph, fonts, GTM, click tracking
  components/            one file per section
  pages/index.astro      homepage section order + FAQPage JSON-LD + LCP preload
  pages/projects/[slug].astro  case studies (CreativeWork + BreadcrumbList JSON-LD)
  pages/404.astro        noindex; Vercel serves dist/404.html for unknown URLs
  pages/sitemap.xml.ts   generated from content
  pages/llms.txt.ts      plain-text profile for AI assistants, generated from content
scripts/                 one-off asset generators (install their tools temporarily, delete afterwards)
  avatar_frames.py       two avatar keyframes -> src/assets/avatar/f00..f23.webp (OpenCV, see header)
  ascii.mjs              Letsbuild.png (transparent cutout) -> src/data/ascii.ts, Contact text-art with colour lens
  shots.mjs              full-page screenshots of the live sites (installed Chrome, DevTools protocol) -> src/assets/showcase/*.webp
  og.mjs                 homepage share image: the live hero section at 1200x630 -> src/assets/og/hero.webp (re-run after hero changes)
public/                  favicon, resume PDF, robots.txt
_old-site-backup/        previous version of src/, safe to delete
```

## Animation attributes (wired in `src/scripts/motion.ts`)

- `data-split` heading lines rise out of a mask when they enter.
- `data-words` paragraph words go from muted to ink as you scroll (colour, so contrast always passes).
- `data-reveal` fade/slide in on scroll.
- `data-count="10"` number counts up.
- `data-scramble` (nav) / `data-scramble-in` (code) text decodes.
- `data-type` terminal lines type in.
- `data-track="event_name"` pushes a GA event through GTM on click.
Add attributes, not new scripts. Each scroll animation owns its own scroll range; the Work cascade is
pinned and created first so later triggers measure the page with its spacer in place.

## Contact

No form, on purpose. WhatsApp (primary), call, email, LinkedIn, Instagram, all from `person`.

## Before you finish

- `npm run build` passes with no warnings you introduced; `npx tsc --noEmit` is clean.
- `dist/` size checked and under 5 MB.
- Looked at the page at 375px and 1440px; no horizontal scroll at 375px.
- Lighthouse mobile on `/` and one case study still meets the budget in rule 9.
