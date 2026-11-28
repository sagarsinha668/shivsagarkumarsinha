// All interaction and animation. One clock: gsap.ticker drives Lenis, ScrollTrigger, the hero WebGL,
// the marquee and the About shader, so nothing runs its own requestAnimationFrame and frames never fight.
// Attribute contract (documented in AGENTS.md): data-split, data-words, data-reveal, data-count,
// data-magnetic, data-cursor, data-scramble, data-scramble-in, data-type.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import Lenis from 'lenis';
import { initFace } from './face';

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

/* ---------- Hero: 3D face ----------
   The photo is painted at once (it is the LCP image). WebGL starts on the first sign of a real visitor
   (pointer, touch, scroll, key), so page load stays free of GPU/shader work. At rest the 3D frame equals
   the photo, so the swap is invisible. */
const faceFig = $('[data-face]');
if (faceFig) {
  const intents = ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown', 'scroll'];
  const start = () => {
    intents.forEach((t) => removeEventListener(t, start));
    initFace(faceFig, reduce).catch(() => faceFig.classList.add('no-gl'));
  };
  intents.forEach((t) => addEventListener(t, start, { passive: true, once: true }));
}

/* ---------- Scroll choreography ----------
   Set up as a queue of small tasks that yield to the browser between steps, so no single task blocks
   the main thread (Total Blocking Time). Hero intro lives in Hero.astro CSS and needs none of this. */
const tasks: (() => void)[] = [];
const yieldNow = () => new Promise<void>((r) => setTimeout(r, 0));
if (!reduce) {

  // Work: pinned stage, cards 01-06 land one by one on a diagonal. Created first so later triggers
  // measure the page with the pin spacer already in place.
  const stage = $('[data-cascade]');
  const deck = $('[data-cascade-deck]');
  if (stage && deck) tasks.push(() => {
    const cards = $$('.card', deck);
    const count = $('[data-cascade-count]');
    const n = cards.length;
    gsap.matchMedia().add('(min-width: 1024px) and (min-height: 700px)', () => {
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
(async () => {
  for (const t of tasks) { t(); await yieldNow(); }
  if (tasks.length) ScrollTrigger.refresh();
})();

/* ---------- About photo: glyphs -> photo -> ASCII dust (three.js, fetched only when near) ---------- */
const ashFrame = $('[data-ash]');
if (ashFrame && !reduce) {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    import('./ash').then((m) => m.initAsh(ashFrame, $('#about')!));
  }, { rootMargin: '600px' });
  io.observe(ashFrame);
}

/* ---------- Pointer micro-interactions (mouse only) ---------- */
if (fine && !reduce) {
  // Cursor: dot that grows on links and shows a label on [data-cursor]
  const cursor = $('.cursor');
  const dot = $('.cursor span');
  if (cursor && dot) {
    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.3, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.3, ease: 'power3' });
    addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const t = (e.target as Element).closest<HTMLElement>('a, button, summary, [data-cursor]');
      cursor.classList.toggle('is-label', !!t?.dataset.cursor);
      cursor.classList.toggle('is-link', !!t && !t.dataset.cursor);
      dot.textContent = t?.dataset.cursor ?? '';
    });
  }

  // Magnetic buttons: small pull toward the pointer, springs back on leave
  $$('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.22);
      yTo((e.clientY - r.top - r.height / 2) * 0.3);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });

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
