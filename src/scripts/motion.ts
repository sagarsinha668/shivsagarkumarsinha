// All interaction and animation. One clock: gsap.ticker drives Lenis, ScrollTrigger, the hero WebGL,
// the marquee and the About shader, so nothing runs its own requestAnimationFrame and frames never fight.
// Attribute contract (documented in AGENTS.md): data-split, data-words, data-reveal, data-count,
// data-scramble, data-scramble-in, data-type.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import Lenis from 'lenis';
import { initAvatar } from './avatar';

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const EASE = 'expo.out';

/* ---------- Smooth scroll ---------- */
let lenis: Lenis | null = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1, anchors: { offset: -72 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- Nav ---------- */
const navEl = $('[data-nav]');
const burger = $('[data-burger]');
const sheet = $('[data-sheet]');
const setSheet = (open: boolean) => {
  if (!burger || !sheet) return;
  burger.setAttribute('aria-expanded', String(open));
  if (open) {
    sheet.hidden = false;
    requestAnimationFrame(() => sheet.classList.add('is-open'));
    lenis?.stop();
    if (!reduce) gsap.from($$('li a', sheet), { yPercent: 60, opacity: 0, stagger: 0.05, duration: 0.8, delay: 0.2, ease: EASE });
  } else {
    sheet.classList.remove('is-open');
    lenis?.start();
    setTimeout(() => { if (!sheet.classList.contains('is-open')) sheet.hidden = true; }, 700);
  }
};
burger?.addEventListener('click', () => setSheet(burger.getAttribute('aria-expanded') !== 'true'));
$$('[data-sheet-link]').forEach((a) => a.addEventListener('click', () => setSheet(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape') setSheet(false); });

ScrollTrigger.create({
  start: 0,
  end: 'max',
  onUpdate: (self) => {
    const y = self.scroll();
    document.documentElement.classList.toggle('scrolled', y > 40);
    const open = burger?.getAttribute('aria-expanded') === 'true';
    navEl?.classList.toggle('is-hidden', !open && self.direction === 1 && y > 400);
  },
});

/* ---------- Clocks (IST) ---------- */
const clocks = $$('[data-clock]');
if (clocks.length) {
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
  const tick = () => clocks.forEach((c) => (c.textContent = fmt.format(new Date())));
  tick();
  setInterval(tick, 20_000);
}

/* ---------- Copy email ---------- */
$$('[data-copy]').forEach((btn) =>
  btn.addEventListener('click', async () => {
    const label = $('span', btn);
    const before = label?.textContent ?? '';
    try {
      await navigator.clipboard.writeText(btn.dataset.copy!);
      if (label) label.textContent = 'Copied ✓';
      setTimeout(() => label && (label.textContent = before), 2000);
    } catch {
      location.href = `mailto:${btn.dataset.copy}`;
    }
  }),
);

/* ---------- Hero: cursor-scrubbed avatar ----------
   The rest frame is painted at once (it is the LCP image). The other 23 frames load on the first sign of
   a real visitor (pointer, touch, scroll, key), so page load stays light. The canvas starts on the same
   rest frame, so the swap is invisible; if loading fails the still image simply stays. */
const intents = ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown', 'scroll'];
const onIntent = (fn: () => void) => {
  const go = () => { intents.forEach((t) => removeEventListener(t, go)); fn(); };
  intents.forEach((t) => addEventListener(t, go, { passive: true, once: true }));
};
const avatarFig = $('[data-avatar]');
if (avatarFig) onIntent(() => initAvatar(avatarFig, reduce).catch(() => {}));

/* ---------- Scroll choreography ----------
   Set up as a queue of small tasks that yield to the browser between steps, so no single task blocks
   the main thread (Total Blocking Time). Hero intro lives in Hero.astro CSS and needs none of this. */
const tasks: (() => void)[] = [];
const yieldNow = () => new Promise<void>((r) => setTimeout(r, 0));
if (!reduce) {

  // Process (section 02): pinned stage, cards 01-06 land one by one on a diagonal. Created first so later triggers
  // measure the page with the pin spacer already in place.
  const stage = $('[data-cascade]');
  const deck = $('[data-cascade-deck]');
  if (stage && deck) tasks.push(() => {
    const cards = $$('.card', deck);
    const count = $('[data-cascade-count]');
    const n = cards.length;
    gsap.matchMedia().add('(min-width: 1024px) and (min-height: 560px)', () => {
      const slot = (i: number) => ({
        x: (Math.max(0, deck.clientWidth - cards[0].offsetWidth) / (n - 1)) * i,
        y: (Math.max(0, deck.clientHeight - cards[0].offsetHeight) / (n - 1)) * i,
      });
      cards.forEach((c, i) => gsap.set(c, { zIndex: i + 1 }));
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out', duration: 1 },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${(n - 1) * innerHeight * 0.75}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (s) => { if (count) count.textContent = String(Math.min(n, 1 + Math.round(s.progress * (n - 1)))).padStart(2, '0'); },
        },
      });
      cards.forEach((c, i) => {
        if (i === 0) return; // card 01 is already in place at the top-left slot
        // Both ends are functions so a resize recomputes the diagonal instead of reusing stale pixels
        tl.fromTo(
          c,
          { x: () => slot(i).x + innerWidth * 0.35, y: () => innerHeight, rotation: 8 },
          { x: () => slot(i).x, y: () => slot(i).y, rotation: 0 },
          i - 1,
        );
      });
      // Keyboard: tabbing into a card that hasn't landed jumps to the point where it lands
      const onFocus = (e: FocusEvent) => {
        const i = cards.findIndex((c) => c.contains(e.target as Node));
        const st = tl.scrollTrigger;
        if (i < 0 || !st) return;
        const y = st.start + ((st.end - st.start) * i) / (n - 1);
        if (lenis) lenis.scrollTo(y, { immediate: true });
        else scrollTo(0, y);
      };
      deck.addEventListener('focusin', onFocus);
      return () => deck.removeEventListener('focusin', onFocus);
    });
  });

  // Work: CRM case studies as a pinned deck on phones, tablets and desktops. Each card slides up over the last,
  // which shrinks back into the deck. Created right after the Process pin so later triggers see both spacers.
  const crm = $('[data-stack-stage]');
  const crmList = $('[data-stack]');
  const crmCards = $$('[data-stack] > li');
  if (crm && crmList && crmCards.length > 1) tasks.push(() => {
    const n = crmCards.length;
    gsap.matchMedia().add('(min-height: 480px)', () => { // landscape phones keep the plain list
      crm.classList.add('stacking'); // CSS: one viewport tall, cards share one grid cell
      let fit = 1, step = 22;
      // Scale the deck so it always fits the window, centred below the nav
      const size = () => {
        step = innerWidth < 640 ? 12 : 22;
        crm.style.setProperty('--step', `${step}px`);
        crm.style.setProperty('--fit', '1');
        const h = crmList.offsetHeight, top = innerWidth < 640 ? 64 : 76;
        fit = Math.min(1, (innerHeight - top - 16) / h);
        crm.style.setProperty('--fit', String(fit));
        crm.style.setProperty('--pad', `${Math.max(top, (innerHeight - h * fit) / 2)}px`);
      };
      size();
      ScrollTrigger.addEventListener('refreshInit', size);
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out', duration: 1 },
        scrollTrigger: { trigger: crm, start: 'top top', end: () => `+=${(n - 1) * innerHeight * 0.8}`, pin: true, scrub: 0.8, invalidateOnRefresh: true },
      });
      crmCards.forEach((c, i) => {
        if (i === 0) return;
        // Card coordinates are scaled by --fit, so divide to start fully below the window
        tl.fromTo(c, { y: () => innerHeight / fit }, { y: () => i * step }, i - 1)
          .to(crmCards.slice(0, i), { scale: (j: number) => 1 - (i - j) * 0.04, transformOrigin: '50% 0%' }, i - 1);
      });
      // Keyboard: tabbing into a card that hasn't arrived jumps to the point where it lands
      const onFocus = (e: FocusEvent) => {
        const i = crmCards.findIndex((c) => c.contains(e.target as Node));
        const st = tl.scrollTrigger;
        if (i < 0 || !st) return;
        const y = st.start + ((st.end - st.start) * i) / (n - 1);
        if (lenis) lenis.scrollTo(y, { immediate: true });
        else scrollTo(0, y);
      };
      crm.addEventListener('focusin', onFocus);
      return () => {
        ScrollTrigger.removeEventListener('refreshInit', size);
        crm.removeEventListener('focusin', onFocus);
        crm.classList.remove('stacking');
        ['--step', '--fit', '--pad'].forEach((v) => crm.style.removeProperty(v));
      };
    });
  });

  // Headings: lines slide up out of a mask when they enter
  $$('[data-split]').forEach((el) => tasks.push(() => {
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'line',
      aria: 'none', // keep the heading's own text for screen readers
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, { yPercent: 110, duration: 1.2, stagger: 0.08, ease: EASE, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
    });
  }));

  // Story paragraphs: words brighten as you read (scrubbed to scroll)
  $$('[data-words]').forEach((p) => tasks.push(() => {
    // Colour (muted -> ink) rather than opacity, so every word passes 4.5:1 contrast at every scroll position
    const split = SplitText.create(p, { type: 'words', aria: 'none' });
    gsap.fromTo(split.words, { color: '#66666e' }, { color: '#0d0d0f', stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 52%', scrub: true } });
  }));

  tasks.push(() => ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    once: true,
    onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 1, stagger: 0.07, ease: EASE, overwrite: true }),
  }));

  tasks.push(() => $$('[data-count]').forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, { v: Number(el.dataset.count), duration: 1.6, ease: 'power2.out', onUpdate: () => (el.textContent = String(Math.round(o.v))), scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  }));

  const fill = $('[data-timeline-fill]');
  if (fill) tasks.push(() => gsap.to(fill, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-timeline]', start: 'top 70%', end: 'bottom 70%', scrub: true } }));

  // Principles: the code samples decode themselves (mono, so widths never change)
  tasks.push(() => $$('[data-scramble-in]').forEach((el) => {
    const text = el.textContent ?? '';
    gsap.to(el, { duration: 1.2, scrambleText: { text, chars: '01{}[]<>/=+*#', revealDelay: 0.3 }, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  }));

  // Stack: terminal types itself in, one line after another
  tasks.push(() => $$('[data-type]').forEach((pre) => {
    $$('.ln', pre).forEach((l, i) => l.style.setProperty('--d', String(i * 0.14)));
    ScrollTrigger.create({ trigger: pre, start: 'top 80%', once: true, onEnter: () => pre.classList.add('on') });
  }));

  // Marquee: drifts on its own, speeds up and flips with scroll velocity
  const mq = $('[data-marquee-track]');
  if (mq) {
    let x = 0, dir = -1, visible = true, half = 0;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(mq);
    new ResizeObserver(() => (half = mq.scrollWidth / 2)).observe(mq);
    gsap.ticker.add((_, dt) => {
      if (!visible) return;
      const v = lenis?.velocity ?? 0;
      if (Math.abs(v) > 0.5) dir = v > 0 ? -1 : 1;
      if (!half) return;
      x += dir * (0.05 + Math.min(Math.abs(v) * 0.02, 0.6)) * dt;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      mq.style.transform = `translate3d(${x}px,0,0)`;
    });
  }
} else {
  $$('[data-type]').forEach((p) => p.classList.add('on'));
}
const runQueue = async () => {
  for (const t of tasks) { t(); await yieldNow(); }
  if (tasks.length) ScrollTrigger.refresh();
};
// Home: everything the queue animates sits below the hero (whose intro is CSS), so set it up on the first sign
// of a real visitor; its layout work then stays out of page load. Case studies animate their h1, so start at once.
if ($('[data-hero-line]')) onIntent(runQueue);
else runQueue();

/* ---------- About photo: glyphs -> photo -> ASCII dust (three.js) ----------
   Fetched only after a real visitor shows intent AND the photo is near. On phones About sits right under the
   hero, so without the intent gate WebGL set-up would land in page load (seconds of blocking on slow GPUs). */
const ashFrame = $('[data-ash]');
if (ashFrame && !reduce) {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    import('./ash').then((m) => m.initAsh(ashFrame, $('#about')!));
  }, { rootMargin: '600px' });
  onIntent(() => io.observe(ashFrame));
}

/* ---------- Pointer micro-interactions (mouse only) ---------- */
if (fine && !reduce) {
  // Contact: the colour lens follows the cursor over the text portrait
  $$('[data-lens] .art').forEach((art) =>
    art.addEventListener('pointermove', (e) => {
      const r = art.getBoundingClientRect();
      art.style.setProperty('--mx', `${e.clientX - r.left}px`);
      art.style.setProperty('--my', `${e.clientY - r.top}px`);
    }),
  );

  // Nav: labels decode on hover
  $$('[data-scramble]').forEach((a) => {
    const t = $('[data-scramble-text]', a);
    if (!t) return;
    const text = t.textContent ?? '';
    a.addEventListener('pointerenter', () => gsap.to(t, { duration: 0.6, scrambleText: { text, chars: 'upperCase', speed: 0.6 } }));
  });

  // Live work: a screenshot follows the cursor over rows that have one
  const preview = $('[data-preview]');
  if (preview) {
    const px = gsap.quickTo(preview, 'x', { duration: 0.5, ease: 'power3' });
    const py = gsap.quickTo(preview, 'y', { duration: 0.5, ease: 'power3' });
    $$('[data-preview-list] .row').forEach((row) => {
      const img = $<HTMLImageElement>('.thumb img', row);
      if (!img) return;
      row.addEventListener('pointerenter', () => {
        preview.replaceChildren(Object.assign(new Image(), { src: img.currentSrc || img.src, srcset: img.srcset, alt: '' }));
        preview.classList.add('on');
      });
      row.addEventListener('pointerleave', () => preview.classList.remove('on'));
      row.addEventListener('pointermove', (e) => { px(e.clientX + 24); py(e.clientY - 100); });
    });
  }
}

// Fonts change line breaks; re-measure every trigger once they are in
document.fonts?.ready.then(() => { if (document.fonts.status === 'loaded') ScrollTrigger.refresh(); });

(window as unknown as { __motion: boolean }).__motion = true;
