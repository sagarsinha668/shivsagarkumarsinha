// One-off: full-page screenshots of the live sites for the Work cards (hovering a card scrolls through it).
//   node scripts/shots.mjs              -> every site below
//   node scripts/shots.mjs manufyn      -> just one
// Writes src/assets/showcase/<name>.webp. Drives the installed Chrome over the DevTools protocol,
// so nothing to install (sharp ships with Astro). Set CHROME=<path> if Chrome lives elsewhere.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

const SITES = {
  testsandfunnels: 'https://testsandfunnels.com/',
  figured: 'https://figured.sbs/',
  annanyayoga: 'https://www.annanyayoga.in/',
  gritforce8: 'https://gritforce8.com/',
  pts: 'https://progressivetoolingsystems.com/',
  progressplus: 'https://progressplus.ca/',
  manufyn: 'https://manufyn.com/',
  ayurvishwa: 'https://ayurvishwahealthcare.com/',
  'ayurvishwa-shop': 'https://shop.ayurvishwahealthcare.com/',
  javitri: 'https://javitrihospital.co.in/',
  sparclights: 'https://sparclights.in/',
  stickler: 'https://stickler.shop/',
};
// Sites that open an enquiry/offer popup on load: large fixed overlays are removed before the capture
const POPUPS = new Set(['pts', 'sparclights']);
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const W = 1440, H = 900;  // desktop viewport the page is laid out in
const MAX = 12000;        // capture cap, inside Chrome's texture limit
const OUT_W = 720;        // stored width; the cards render it at 640

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'shots-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${profile}`, '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });

let wsUrl;
for (let i = 0; i < 50 && !wsUrl; i++) {
  try { wsUrl = (await (await fetch('http://127.0.0.1:9333/json/list')).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch {}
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
const js = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });

const pick = process.argv.slice(2);
for (const [name, url] of Object.entries(SITES)) {
  if (pick.length && !pick.includes(name)) continue;
  for (let attempt = 1; attempt <= 3; attempt++) try {
    const loaded = once('Page.loadEventFired', 45000);
    await send('Page.navigate', { url });
    await loaded;
    await sleep(4000); // some sites redirect or swap pages after load
    // Walk down the page so lazy images and scroll-in animations fire, then return to the top
    await js(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let y = 0; y < document.documentElement.scrollHeight; y += 450) { scrollTo(0, y); await s(220); }
      scrollTo(0, 0); await s(1500); })()`);
    if (POPUPS.has(name)) await js(`for (const el of [...document.querySelectorAll('body *')]) {
      const r = el.getBoundingClientRect();
      if (getComputedStyle(el).position === 'fixed' && r.width * r.height > innerWidth * innerHeight * 0.25) el.remove();
    } document.documentElement.style.overflow = document.body.style.overflow = 'visible';`);
    const h = Math.min(MAX, await js('document.documentElement.scrollHeight'));
    const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: W, height: h, scale: 1 } });
    await sharp(Buffer.from(data, 'base64')).resize({ width: OUT_W }).webp({ quality: 74 }).toFile(`src/assets/showcase/${name}.webp`);
    console.log(`${name}: ${W}x${h}`);
    break;
  } catch (e) {
    console.log(`${name}: attempt ${attempt} failed: ${e.message}`);
  }
}
ws.close();
chrome.kill();
await sleep(800);
rmSync(profile, { recursive: true, force: true });
