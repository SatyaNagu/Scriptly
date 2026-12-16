// The guide's renderer (video/render.mjs) at 1920 x 1080, with a frame range so several Chromes can share one film.
// usage: node render16.mjs <page.html> <outDir> [fps] [onlyTimes|-] [startFrame] [endFrame]
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [page, outDir, fpsArg, onlyArg, startArg, endArg, preJs] = process.argv.slice(2);
const fps = Number(fpsArg || 30), only = onlyArg && onlyArg !== '-' ? onlyArg : null;
const Wd = Number(process.env.RW || 1920), Hd = Number(process.env.RH || 1080);
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9300 + Math.floor(Math.random() * 600);
mkdirSync(outDir, { recursive: true });
const profile = mkdtempSync(path.join(tmpdir(), 'cdp16-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  `--window-size=${Wd},${Hd}`, '--hide-scrollbars', '--force-device-scale-factor=1', '--no-first-run', '--disable-extensions', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let target;
for (let i = 0; i < 80 && !target; i++) { await sleep(250); try { const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); target = list.find(t => t.type === 'page'); } catch {} }
if (!target) { chrome.kill(); throw new Error('Chrome did not start'); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pending = new Map(); const events = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { const { res, rej } = pending.get(d.id); pending.delete(d.id); d.error ? rej(new Error(d.error.message)) : res(d.result); }
  else if (d.method) { events.push(d.method); if (d.method === 'Runtime.exceptionThrown') console.error('PAGE ERROR:', d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); } };
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
try {
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: Wd, height: Hd, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: /^https?:/.test(page) ? page : pathToFileURL(path.resolve(page)).href });
  for (let i = 0; i < 120 && !events.includes('Page.loadEventFired'); i++) await sleep(100);
  for (let i = 0; i < 200; i++) { const ok = (await send('Runtime.evaluate', { expression: 'window.READY === true', returnByValue: true })).result.value; if (ok) break; await sleep(100); }
  if (preJs) await send('Runtime.evaluate', { expression: preJs });
  await sleep(300);
  const dur = (await send('Runtime.evaluate', { expression: 'window.DURATION', returnByValue: true })).result.value;
  const total = Math.round(dur * fps);
  const s0 = startArg ? Number(startArg) : 0, s1 = endArg ? Math.min(total, Number(endArg)) : total;
  const frames = only ? only.split(',').map(Number) : Array.from({ length: s1 - s0 }, (_, i) => s0 + i);
  let done = 0;
  for (const f of frames) {
    const t = only ? f : f / fps;
    const ext = only ? 'png' : 'jpg';
    const name = only ? `t${String(t).replace('.', '_')}.png` : `f${String(f).padStart(5, '0')}.jpg`;
    if (!only && existsSync(path.join(outDir, name))) { done++; continue; }
    const r = await send('Runtime.evaluate', { expression: `Promise.resolve(seek(${t})).then(() => 1)`, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('seek failed at ' + t + ': ' + JSON.stringify(r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    let shot;
    for (let a = 0; a < 5 && !shot; a++) shot = await Promise.race([send('Page.captureScreenshot', ext === 'png' ? { format: 'png', clip: { x: 0, y: 0, width: Wd, height: Hd, scale: 1 } } : { format: 'jpeg', quality: 95, clip: { x: 0, y: 0, width: Wd, height: Hd, scale: 1 }, optimizeForSpeed: true }), sleep(10000).then(() => null)]);
    if (!shot) throw new Error('screenshot timed out at ' + t);
    writeFileSync(path.join(outDir, name), Buffer.from(shot.data, 'base64'));
    done++;
    if (!only && done % 300 === 0) console.log(`${outDir}: ${done}/${frames.length}`);
  }
  console.log(`done ${done} frames (${s0}-${s1}) of ${total}, duration ${dur}s`);
} finally { ws.close(); chrome.kill(); }
