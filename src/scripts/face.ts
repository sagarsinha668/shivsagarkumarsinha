// Hero: one real photo turned into a 3D head.
// Inputs come from scripts/face.mjs: an RGBA cutout (MODNet matte) and a depth map (Depth Anything V2).
// A dense grid mesh is pushed forward by the depth map, then rotated toward the cursor around a neck pivot.
// The head turns fully, the shoulders only a little, so it reads as a neck moving, not a card tilting.
// Plain WebGL2 on purpose: the hero costs a few KB of JS instead of the whole of three.js.
import { gsap } from 'gsap';

const VS = /* glsl */ `#version 300 es
in vec2 aUv;
uniform sampler2D uDepth;
uniform vec2 uRot;      // yaw, pitch in radians
uniform float uAspect;  // photo height / width
uniform float uDepthK;  // depth relief, in photo widths
uniform vec2 uPivot;    // neck position, uv
uniform float uScale;
out vec2 vUv;
out float vLight;
vec3 turn(vec3 q, float cy, float sy, float cp, float sp) {
  q = vec3(q.x * cy + q.z * sy, q.y, -q.x * sy + q.z * cy);
  return vec3(q.x, q.y * cp - q.z * sp, q.y * sp + q.z * cp);
}
void main() {
  vUv = aUv;
  float d = texture(uDepth, aUv).r;
  vec3 p = vec3(aUv.x - 0.5, (0.5 - aUv.y) * uAspect, d * uDepthK);
  vec3 pv = vec3(uPivot.x - 0.5, (0.5 - uPivot.y) * uAspect, 0.5 * uDepthK);
  float w = mix(0.16, 1.0, smoothstep(pv.y - 0.12, pv.y + 0.1, p.y));
  float yaw = uRot.x * w, pitch = uRot.y * w;
  float cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
  p = turn(p - pv, cy, sy, cp, sp) + pv;
  // Normal from the depth gradient, turned with the head, for a soft key light that moves with it
  vec2 e = vec2(1.0 / 220.0, 1.0 / 275.0);
  float dx = texture(uDepth, aUv + vec2(e.x, 0.0)).r - texture(uDepth, aUv - vec2(e.x, 0.0)).r;
  float dy = texture(uDepth, aUv - vec2(0.0, e.y)).r - texture(uDepth, aUv + vec2(0.0, e.y)).r;
  vec3 n = turn(normalize(vec3(-dx * uDepthK * 110.0, -dy * uDepthK * 110.0, 1.0)), cy, sy, cp, sp);
  vLight = clamp(dot(n, normalize(vec3(-0.4, 0.5, 1.0))), 0.0, 1.0);
  float persp = 2.6 / (2.6 - p.z);
  gl_Position = vec4(p.x * persp * 2.0 * uScale, p.y * persp * 2.0 / uAspect * uScale - (1.0 - uScale), -p.z * 0.5, 1.0);
}`;

const FS = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uColor;
in vec2 vUv;
in float vLight;
out vec4 o;
void main() {
  vec4 c = texture(uColor, vUv);
  if (c.a < 0.01) discard;
  // Soft key light that turns with the head; at rest (yaw 0) this matches the photo underneath
  vec3 col = c.rgb * mix(0.93, 1.05, vLight);
  o = vec4(col * c.a, c.a);
}`;

function shader(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
  return s;
}

function texture(gl: WebGL2RenderingContext, unit: number, img: TexImageSource) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

const load = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

export async function initFace(fig: HTMLElement, reduce: boolean) {
  const stage = fig.querySelector<HTMLElement>('.stage')!;
  const photo = stage.querySelector('img')!;
  const readout = fig.querySelector<HTMLElement>('[data-face-readout]');
  const fail = () => fig.classList.add('no-gl');

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: true, alpha: true });
  if (!gl) return fail();

  let depthImg: HTMLImageElement;
  try {
    // decode() even when .complete: early in page load .complete can be true while width is still 0
    [, depthImg] = await Promise.all([photo.decode(), load(fig.dataset.depth!)]);
    if (!photo.naturalWidth) throw new Error('photo');
  } catch {
    return fail();
  }

  let prog: WebGLProgram;
  try {
    prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl, gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, shader(gl, gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
  } catch {
    return fail();
  }
  gl.useProgram(prog);

  // Grid mesh over the photo
  const GX = 120, GY = 150;
  const uv = new Float32Array((GX + 1) * (GY + 1) * 2);
  for (let y = 0, k = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) { uv[k++] = x / GX; uv[k++] = y / GY; }
  const idx = new Uint32Array(GX * GY * 6);
  for (let y = 0, k = 0; y < GY; y++)
    for (let x = 0; x < GX; x++) {
      const a = y * (GX + 1) + x, b = a + 1, c = a + GX + 1, d = c + 1;
      idx.set([a, c, b, b, c, d], k);
      k += 6;
    }
  gl.bindVertexArray(gl.createVertexArray());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aUv');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

  texture(gl, 0, photo);
  texture(gl, 1, depthImg);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  gl.uniform1i(u('uColor'), 0);
  gl.uniform1i(u('uDepth'), 1);
  gl.uniform1f(u('uAspect'), photo.naturalHeight / photo.naturalWidth);
  gl.uniform1f(u('uDepthK'), 0.28);
  gl.uniform2f(u('uPivot'), 0.42, 0.5); // base of the neck in this photo
  gl.uniform1f(u('uScale'), 0.92);
  const uRot = u('uRot');
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const dpr = Math.min(devicePixelRatio, 2);
  const size = () => {
    canvas.width = Math.round(stage.clientWidth * dpr);
    canvas.height = Math.round(stage.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    dirty = true;
  };
  let dirty = true;
  new ResizeObserver(size).observe(stage);
  stage.append(canvas);
  canvas.addEventListener('webglcontextlost', () => { fig.classList.remove('gl'); fail(); });

  // Motion state: rot eases toward target every frame; target comes from the pointer, or a slow idle sway
  const rot = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  let lastPointer = -1e9;
  const MAX_YAW = 0.42, MAX_PITCH = 0.2; // ~24deg / ~11deg: beyond this a single photo starts to smear
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    // Normalise each side to its own screen edge, so the head turns fully both ways wherever it sits
    const r = stage.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.3;
    const nx = (e.clientX - cx) / Math.max(1, e.clientX < cx ? cx : innerWidth - cx);
    const ny = (e.clientY - cy) / Math.max(1, e.clientY < cy ? cy : innerHeight - cy);
    target.x = gsap.utils.clamp(-1, 1, nx) * MAX_YAW;
    target.y = gsap.utils.clamp(-1, 1, ny) * MAX_PITCH;
    lastPointer = performance.now();
  }, { passive: true });

  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(fig);

  let frame = 0;
  let shown = false;
  gsap.ticker.add((time, dt) => {
    if (!visible) return;
    if (!reduce && performance.now() - lastPointer > 3500) {
      target.x = Math.sin(time * 0.45) * 0.26;
      target.y = Math.sin(time * 0.31) * 0.07;
    }
    const k = 1 - Math.exp(-(dt / 1000) * 5);
    const dx = target.x - rot.x, dy = target.y - rot.y;
    if (Math.abs(dx) + Math.abs(dy) > 1e-4) { rot.x += dx * k; rot.y += dy * k; dirty = true; }
    if (!dirty) return;
    dirty = false;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(uRot, rot.x, rot.y);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0);
    if (!shown) { shown = true; fig.classList.add('gl'); } // photo underneath until the first frame exists
    if (readout && ++frame % 4 === 0) {
      const f = (r: number) => `${r >= 0 ? '+' : '−'}${Math.abs((r * 180) / Math.PI).toFixed(1)}°`;
      readout.textContent = `yaw ${f(rot.x)} · pitch ${f(-rot.y)}`;
    }
  });
}
