// Hero avatar: frames of a 3D turn-around video (left -> camera -> right, scripts/avatar_frames.py),
// scrubbed like a cursor-scrubbed video, but with already-decoded frames instead of seeking.
//
// One input value, `target` (0 = looking left, 0.5 = camera, 1 = right), so nothing can fight:
//   - mouse x across the window sets it directly;
//   - scrolling nudges it, like moving the cursor: scroll down = turn left, scroll up = turn right;
//   - no input for a few seconds (and on touch screens): it sways slowly on its own.
// The shown position eases toward `target`, and the canvas blends the two neighbouring frames by the exact
// fractional position, so fast movement can never leave a stale, half-faded frame on screen.
import { gsap } from 'gsap';

const IDLE_AFTER = 3500;   // ms without input before the idle sway
const SCROLL_TURN = 1.2;   // viewport heights of scroll for a full left-to-right turn

export async function initAvatar(fig: HTMLElement, reduce: boolean) {
  const stage = fig.querySelector<HTMLElement>('.stage')!;
  const urls: string[] = JSON.parse(fig.dataset.frames!);
  const frames = await Promise.all(
    urls.map((src) => {
      const i = new Image();
      i.src = src;
      return i.decode().then(() => i);
    }),
  );

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d')!;
  let dirty = true;
  const size = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(stage.clientWidth * dpr);
    canvas.height = Math.round(stage.clientHeight * dpr);
    dirty = true;
  };
  new ResizeObserver(size).observe(stage);
  stage.append(canvas);

  const n = frames.length;
  const rest = Number(fig.dataset.rest ?? Math.floor(n / 2));
  // Continuous frame position: mid-screen = the camera-facing frame, each half maps to its side of the turn
  const frameAt = (x: number) => (x < 0.5 ? x * 2 * rest : rest + (x - 0.5) * 2 * (n - 1 - rest));

  let target = 0.5;
  let pos = 0.5;
  let lastInput = -1e9;
  let lastY = scrollY;

  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    target = gsap.utils.clamp(0, 1, e.clientX / innerWidth);
    lastInput = performance.now();
  }, { passive: true });

  addEventListener('scroll', () => {
    const dy = scrollY - lastY;
    lastY = scrollY;
    target = gsap.utils.clamp(0, 1, target - dy / (innerHeight * SCROLL_TURN));
    lastInput = performance.now();
  }, { passive: true });

  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(fig);

  const readout = fig.querySelector<HTMLElement>('[data-avatar-readout]');
  let drawn = -1;
  gsap.ticker.add((time, dt) => {
    if (!visible) return;
    if (!reduce && performance.now() - lastInput > IDLE_AFTER) target = 0.5 + 0.5 * Math.sin(time * 0.55);
    pos += (target - pos) * (1 - Math.exp(-(dt / 1000) * 7));
    const fp = gsap.utils.clamp(0, n - 1, frameAt(pos));
    if (!dirty && Math.abs(fp - drawn) < 0.002) return;
    dirty = false;
    drawn = fp;
    const i0 = Math.floor(fp);
    const i1 = Math.min(n - 1, i0 + 1);
    const { width: w, height: h } = canvas;
    ctx.globalAlpha = 1;
    ctx.drawImage(frames[i0], 0, 0, w, h);
    if (i1 !== i0 && fp > i0) {
      ctx.globalAlpha = fp - i0;
      ctx.drawImage(frames[i1], 0, 0, w, h);
    }
    if (readout) readout.textContent = `frame ${String(Math.round(fp) + 1).padStart(2, '0')} / ${n}`;
    fig.classList.add('live'); // the still image underneath shows until the first frame is drawn
  });
}
