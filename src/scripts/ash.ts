// About photo, three acts on one particle grid (three.js, loaded lazily from motion.ts):
//   1. enter:  random code glyphs scramble, then resolve into the photo (time-based)
//   2. read:   the photo sits still while the story is read (sticky column)
//   3. dust:   each cell turns into an ASCII glyph matching its brightness, then drifts away like dust.
//              Scrubbed while the photo is stuck and the story scrolls past it.
// The <img> underneath stays as the fallback for no WebGL / reduced motion.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, LinearSRGBColorSpace, NoColorSpace,
  OrthographicCamera, Points, Scene, ShaderMaterial, WebGLRenderer,
} from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const COLS = 72; // rows follow the photo's own aspect ratio (see initAsh)
// Canvas overflows the frame so dust can drift out (frame units)
const PAD = { x: 0.25, top: 0.45, bottom: 0.15 };
const OVER = 1.12; // point size vs cell size
const GLYPHS = '.:-=+*<>/{}#%&@$'; // roughly light -> dense

const vert = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uReveal, uAsh, uTime, uSize;
  attribute vec3 aRand;
  varying vec2 vUv;
  varying float vT, vG, vA, vGlyph, vAccent;
  void main() {
    vUv = position.xy;
    float d1 = (1.0 - vUv.y) * 0.35 + aRand.x * 0.25;                // reveal sweeps top -> bottom
    vT = smoothstep(d1, d1 + 0.4, uReveal);
    float d2 = (1.0 - vUv.x) * 0.4 + vUv.y * 0.15 + aRand.y * 0.2;   // dust starts top-right
    vG = smoothstep(d2, d2 + 0.1, uAsh);                              // photo cell -> ASCII glyph
    vA = smoothstep(d2 + 0.08, d2 + 0.45, uAsh);                      // glyph -> drifting dust
    float lum = dot(texture2D(uTex, vUv).rgb, vec3(0.299, 0.587, 0.114));
    float scramble = mod(floor(uTime * 10.0 + aRand.z * 16.0), 16.0);
    vGlyph = vG > 0.5 ? floor((1.0 - lum) * 15.99) : scramble;
    vAccent = step(0.9, aRand.y);
    vec2 p = vUv;
    p += vec2(0.3 + aRand.z * 0.5, 0.25 + aRand.x * 0.7) * vA * vA;
    p += vec2(sin(uTime * 1.3 + aRand.x * 20.0), cos(uTime * 1.1 + aRand.y * 20.0)) * 0.025 * vA;
    gl_PointSize = uSize * (1.0 - 0.55 * vA);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
  }
`;

const frag = /* glsl */ `
  uniform sampler2D uTex, uAtlas;
  uniform vec2 uCell;
  uniform float uRadius;
  uniform vec2 uAspect;
  uniform vec3 uInk, uAccent;
  varying vec2 vUv;
  varying float vT, vG, vA, vGlyph, vAccent;
  float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) - r; }
  void main() {
    vec2 pc = gl_PointCoord;
    // Each point draws its own patch of the photo. Points are OVER x a cell (no sub-pixel seams), patch scaled to match.
    vec2 uv = vUv + vec2(pc.x - 0.5, 0.5 - pc.y) * uCell * ${OVER.toFixed(2)};
    if (vG < 0.01 && rbox((uv - 0.5) * uAspect, 0.5 * uAspect, uRadius) > 0.0) discard;
    vec3 img = texture2D(uTex, uv).rgb;
    vec2 cell = vec2(mod(vGlyph, 4.0), floor(vGlyph / 4.0));
    float glyph = texture2D(uAtlas, (cell + pc) / 4.0).r;
    float lum = dot(texture2D(uTex, vUv).rgb, vec3(0.299, 0.587, 0.114));
    vec3 glyphCol = mix(uInk, uAccent, vAccent);
    // Act 1: scrambled glyphs (denser where the photo is darker) -> photo
    float mask = mix(glyph * clamp((1.0 - lum) * 1.5, 0.2, 1.0), 1.0, vT);
    vec3 col = mix(glyphCol, img, vT);
    // Act 3: photo -> brightness-matched glyph -> fading dust
    mask = mix(mask, glyph, vG);
    col = mix(col, glyphCol, vG);
    col = mix(col, vec3(0.55, 0.55, 0.58), smoothstep(0.3, 0.9, vA));
    float alpha = mask * (1.0 - smoothstep(0.45, 1.0, vA));
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

function atlas() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.font = '600 52px "Geist Mono", ui-monospace, monospace';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  [...GLYPHS].forEach((ch, i) => g.fillText(ch, (i % 4) * 64 + 32, Math.floor(i / 4) * 64 + 34));
  const t = new CanvasTexture(c);
  t.colorSpace = NoColorSpace;
  return t;
}

const hex = (v: string) => {
  const h = getComputedStyle(document.documentElement).getPropertyValue(v).trim().replace('#', '');
  return [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16) / 255);
};

export async function initAsh(frame: HTMLElement, section: HTMLElement) {
  const img = frame.querySelector('img')!;
  if (!img.complete) await img.decode().catch(() => {});
  if (!img.naturalWidth) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'ash';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  } catch {
    return; // no WebGL: the plain photo stays
  }
  renderer.outputColorSpace = LinearSRGBColorSpace;
  const dpr = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(dpr);

  // Copy into a canvas: three sizes an <img> texture by its CSS box, which overflows on upload
  const src = document.createElement('canvas');
  const ROWS = Math.round((COLS * img.naturalHeight) / img.naturalWidth);
  src.width = 600;
  src.height = Math.round((600 * img.naturalHeight) / img.naturalWidth);
  src.getContext('2d')!.drawImage(img, 0, 0, src.width, src.height);
  const tex = new CanvasTexture(src);
  tex.colorSpace = NoColorSpace;

  const n = COLS * ROWS;
  const pos = new Float32Array(n * 3);
  const rnd = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = ((i % COLS) + 0.5) / COLS;
    pos[i * 3 + 1] = 1 - (Math.floor(i / COLS) + 0.5) / ROWS;
    rnd[i * 3] = Math.random(); rnd[i * 3 + 1] = Math.random(); rnd[i * 3 + 2] = Math.random();
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setAttribute('aRand', new BufferAttribute(rnd, 3));

  const u = {
    uTex: { value: tex }, uAtlas: { value: atlas() },
    uReveal: { value: 0 }, uAsh: { value: 0 }, uTime: { value: 0 },
    uSize: { value: 1 }, uCell: { value: [1 / COLS, 1 / ROWS] }, uRadius: { value: 0.05 },
    uAspect: { value: [1, ROWS / COLS] }, uInk: { value: hex('--ink') }, uAccent: { value: hex('--red') },
  };
  const mat = new ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: frag, transparent: true, depthTest: false });
  const scene = new Scene();
  scene.add(new Points(geo, mat));
  const cam = new OrthographicCamera(-PAD.x, 1 + PAD.x, 1 + PAD.top, -PAD.bottom, -1, 1);

  let dirty = true;
  const size = () => {
    const w = frame.clientWidth, h = frame.clientHeight;
    renderer.setSize(w * (1 + 2 * PAD.x), h * (1 + PAD.top + PAD.bottom), false);
    u.uSize.value = (w / COLS) * dpr * OVER;
    u.uRadius.value = 18 / w;
    dirty = true;
  };
  size();
  new ResizeObserver(size).observe(frame);
  frame.append(canvas);

  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '200px' }).observe(frame);
  gsap.ticker.add((t) => {
    if (!visible) return;
    const moving = u.uReveal.value < 1 || u.uAsh.value > 0;
    if (!moving && !dirty) return;
    u.uTime.value = t;
    renderer.render(scene, cam);
    dirty = false;
  });

  frame.classList.add('ash-on');
  // Act 1 waits until the photo is actually on screen
  ScrollTrigger.create({
    trigger: frame,
    start: 'top 80%',
    once: true,
    onEnter: () => gsap.to(u.uReveal, { value: 1, duration: 2.2, ease: 'power2.inOut', onComplete: () => (dirty = true) }),
  });
  // Act 3: scroll drives the dust
  const col = frame.closest<HTMLElement>('.photo-col') ?? frame;
  const stuck = () => getComputedStyle(col).position === 'sticky';
  ScrollTrigger.create({
    trigger: col.parentElement ?? section,
    // Desktop: from the moment the photo sticks (story starts moving past it) to just before it scrolls on.
    // Phones (no sticky): while the photo itself scrolls up out of view.
    start: () => (stuck() ? `top ${parseFloat(getComputedStyle(col).top) || 0}px` : 'top 15%'),
    end: () => `+=${stuck() ? Math.max(300, (col.parentElement?.offsetHeight ?? 0) - col.offsetHeight - 60) : frame.offsetHeight * 0.9}`,
    scrub: 0.6,
    onUpdate: (s) => { u.uAsh.value = s.progress; dirty = true; },
  });
}
