// One-off: the homepage share image (Open Graph / Twitter) is a capture of the hero section at 1200x630.
//   node scripts/og.mjs                         -> captures the live site
//   node scripts/og.mjs http://localhost:4321/  -> captures a local preview
// Writes src/assets/og/hero.webp (2400x1260; Base.astro turns it into the 1200x630 JPEG).
// Drives the installed Chrome over the DevTools protocol; set CHROME=<path> if Chrome lives elsewhere.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

const URL = process.argv[2] ?? 'https://shivsagarkumarsinha.vercel.app/';
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), 'og-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9337', `--user-data-dir=${profile}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
let wsUrl;
for (let i = 0; i < 50 && !wsUrl; i++) {
  try { wsUrl = (await (await fetch('http://127.0.0.1:9337/json/list')).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch {}
  if (!wsUrl) await sleep(200);
}
if (!wsUrl) throw new Error('Chrome did not start: ' + CHROME);
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map(), waiters = [];
ws.addEventListener('message', ({ data }) => {
  const m = JSON.parse(data);
  if (pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
  for (const w of waiters.filter((w) => w.method === m.method)) { waiters.splice(waiters.indexOf(w), 1); w.res(m.params); }
});
const send = (method, params = {}) => new Promise((res, rej) => { pending.set(++id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const once = (method, ms) => new Promise((res) => { waiters.push({ method, res }); setTimeout(res, ms); });

try {
  await send('Page.enable');
  // Share-card size, rendered at 2x so text stays crisp after resizing
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 2, mobile: false });
  const loaded = once('Page.loadEventFired', 45000);
  await send('Page.navigate', { url: URL });
  await loaded;
  await sleep(4000); // hero intro (name decode, rise, fade-ups) finishes in ~2.5 s
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  mkdirSync('src/assets/og', { recursive: true });
  const out = await sharp(Buffer.from(data, 'base64')).webp({ quality: 90 }).toFile('src/assets/og/hero.webp');
  console.log(`src/assets/og/hero.webp ${out.width}x${out.height} from ${URL}`);
} finally {
  ws.close();
  chrome.kill();
  await sleep(800);
  rmSync(profile, { recursive: true, force: true });
}
