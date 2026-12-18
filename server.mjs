// Scriptly: the small local server behind the studio page.
// It keeps the stories, asks Voice Studio for each line's voice, and turns the film plan into a finished video.
// Everything stays on this computer. Start it with "Open Scriptly.bat".
//   node server.mjs [port] [--open]
import http from 'node:http';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, renameSync, rmSync, statSync, unlinkSync, writeFileSync, writeSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ambience } from './kit/ambience.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LOVE = path.resolve(HERE, '..', '..');                // the LoveStory folder
const PROJECTS = path.join(HERE, 'projects'); mkdirSync(PROJECTS, { recursive: true });
// every story gets one folder of its own, named after it: the video, the teaser Short, the thumbnail and the YouTube text, nothing else
const ORGANIZED = path.join(LOVE, 'ORGANIZED');
const storyFolder = title => path.join(ORGANIZED, String(title || 'Untitled').replace(/[<>:"/\\|?*\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').replace(/[. ]+$/, '').trim() || 'Untitled');
const BUILT = path.join(HERE, 'web', 'dist');               // the newer studio page, once it has been built
const VOICE_STUDIO = 'http://127.0.0.1:3900';
const PORT = Number(process.argv.slice(2).find(a => /^\d+$/.test(a)) || 4600);
const JSON_TYPE = 'application/json; charset=utf-8';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': JSON_TYPE, '.map': JSON_TYPE, '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4' };
const FOLDERS = ['ui', 'kit', 'projects', 'tools', 'library'];
// the owner's own pictures, turned into places and things the stories can use
const LIBRARY = path.join(HERE, 'library'); mkdirSync(path.join(LIBRARY, 'places'), { recursive: true }); mkdirSync(path.join(LIBRARY, 'things'), { recursive: true });
const PICTURE_TYPES = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];

// One job at a time. The page reads this to draw its progress.
const JOB = { kind: null, running: false, done: 0, total: 0, note: '', error: null, result: null, id: null };

const sleep = ms => new Promise(r => setTimeout(r, ms));
const breathe = () => new Promise(r => setImmediate(r));    // lets the page's questions through in the middle of long sums
const oops = (name, message) => Object.assign(new Error(message), { name });
const need = (o, k) => { if (o[k] === undefined) throw oops('KeyError', `'${k}'`); return o[k]; };
const safe = s => s.replace(/[^A-Za-z0-9_-]/g, '_');
const slug = title => title.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'Story';
const inside = (folder, p) => { const rel = path.relative(folder, p); return !!rel && rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel); };
function pdir(pid) {
  if (typeof pid !== 'string' || !/^[A-Za-z0-9_-]{1,80}$/.test(pid)) throw oops('ValueError', 'bad project id');
  return path.join(PROJECTS, pid);
}
// Text files keep this computer's own line endings on disk (Notepad likes them) and plain "\n" everywhere else.
const EOL = process.platform === 'win32' ? '\r\n' : '\n';
const readText = p => readFileSync(p, 'utf8').replace(/\r\n?/g, '\n');
const writeText = (p, s) => writeFileSync(p, s.replace(/\n/g, EOL), 'utf8');
function readJson(p, fallback) { try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return fallback; } }
const writeJson = (p, obj) => writeFileSync(p, JSON.stringify(obj), 'utf8');
const firstFile = (folder, test) => { try { return readdirSync(folder).find(f => test.test(f)) || null; } catch { return null; } };
const songOf = d => firstFile(d, /^music\./i);
/** A finished file goes in under its own name: a remake takes the old one's place. If the old one is open somewhere (a player), the new one gets " (2)". */
function putFinished(tmp, final) {
  try { if (existsSync(final)) unlinkSync(final); renameSync(tmp, final); return final; }
  catch { const alt = freeName(path.dirname(final), path.basename(final, path.extname(final)), path.extname(final)); renameSync(tmp, alt); return alt; }
}
/** A name that is not taken: a finished file is never written over. */
function freeName(folder, stem, ext) {
  mkdirSync(folder, { recursive: true }); let p = path.join(folder, stem + ext);
  for (let i = 2; existsSync(p); i++) p = path.join(folder, `${stem} (${i})${ext}`);
  return p;
}
// Rounds the way the first (Python) version of this server did: an exact half goes to the even neighbour.
// Line lengths and frame counts were made with that rule, so both versions give the same numbers.
function pyRound(x, digits = 0) {
  const j = x * 2 ** (digits + 1);
  if (Number.isInteger(j) && j % 2) { const lo = (j * 5 ** digits - 1) / 2; return (lo % 2 ? lo + 1 : lo) / 10 ** digits; }
  return Number(x.toFixed(digits));
}

// ---------------- running other programs ----------------
// No shell in between. A failure carries the program's last words, for the message the page shows.
function run(cmd, args, { env, onData } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }), out = [], err = [];
    child.stdout.on('data', c => onData ? onData(c) : out.push(c));
    child.stderr.on('data', c => err.push(c));
    child.on('error', reject);
    child.on('close', code => code === 0 ? resolve(Buffer.concat(out))
      : reject(Object.assign(oops('ProcessError', `Command '${path.basename(cmd)}' returned non-zero exit status ${code}.`), { stderr: Buffer.concat(err).toString('utf8') })));
  });
}
// Shows a web address or a file the way a double click would.
function show(target, isFile) {
  const [cmd, args] = process.platform === 'win32' ? (isFile ? ['explorer', [target]] : ['cmd', ['/c', 'start', '', target]])
    : process.platform === 'darwin' ? ['open', [target]] : ['xdg-open', [target]];
  spawn(cmd, args, { stdio: 'ignore', windowsHide: true }).on('error', () => {}).unref();
}

// ---------------- Voice Studio ----------------
class VoiceStudioClosed extends Error {}
// Plain node:http rather than fetch: fetch gives up after five minutes without an answer, and a long line may take longer.
function voiceStudio(method, where, { body, headers = {}, seconds }) {
  return new Promise((resolve, reject) => {
    const req = http.request(VOICE_STUDIO + where, { method, headers, agent: false, timeout: seconds * 1000 }, res => {
      const parts = []; res.on('data', c => parts.push(c)); res.on('error', e => reject(new VoiceStudioClosed(e.message)));
      res.on('end', () => res.statusCode >= 200 && res.statusCode < 300 ? resolve(Buffer.concat(parts)) : reject(new VoiceStudioClosed('HTTP ' + res.statusCode)));
    });
    req.on('timeout', () => req.destroy(oops('TimeoutError', 'timed out')));
    req.on('error', e => reject(e.name === 'TimeoutError' ? e : new VoiceStudioClosed(e.message)));
    req.end(body);
  });
}
async function voices() {
  try {
    let d = JSON.parse((await voiceStudio('GET', '/profiles', { seconds: 4 })).toString('utf8'));
    if (d && !Array.isArray(d) && 'profiles' in d) d = d.profiles;
    return d.filter(p => !String(p.id ?? '').startsWith('demo')).map(p => ({ id: need(p, 'id'), name: p.name || p.id }));
  } catch { return null; }
}
// Asking a closed Voice Studio takes a couple of seconds on Windows, so it is asked in the background and the page gets the last answer at once.
const VOICES = { list: null };
async function watchVoices() { for (;;) { await sleep(2500); VOICES.list = await voices(); } }
function vsGenerate(text, profile) {
  const b = '----storystudio' + randomUUID().replaceAll('-', '');
  const parts = [['text', text], ['profile_id', profile], ['language', 'Hindi']].map(([k, v]) => `--${b}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`);
  const body = Buffer.from(parts.join('') + `--${b}--\r\n`, 'utf8');
  return voiceStudio('POST', '/generate', { body, headers: { 'Content-Type': `multipart/form-data; boundary=${b}`, 'Content-Length': body.length }, seconds: 900 });
}

// ---------------- sound files ----------------
const SR = 48000;
/** Reads a WAV file: its sample rate, channel count and the samples as numbers from -1 to 1 (channels interleaved). */
function readWav(file) {
  const b = readFileSync(file), tag = at => b.toString('latin1', at, at + 4);
  if (b.length < 12 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE') throw new Error('This is not a WAV sound file.');
  let fmt = null, data = null;
  // walk the chunks: notes and tags we do not know are stepped over, never read as sound
  for (let at = 12; at + 8 <= b.length && !data;) {
    const id = tag(at), size = b.readUInt32LE(at + 4), body = at + 8;
    if (id === 'fmt ' && size >= 16 && body + size <= b.length) {
      fmt = { kind: b.readUInt16LE(body), ch: b.readUInt16LE(body + 2), sr: b.readUInt32LE(body + 4), bits: b.readUInt16LE(body + 14) };
      if (fmt.kind === 0xFFFE && size >= 26) fmt.kind = b.readUInt16LE(body + 24);          // the long form of the header keeps the real kind further in
    }
    // a file written as a stream does not know its own length: then the sound is whatever is left
    if (id === 'data') data = b.subarray(body, size === 0 || body + size > b.length ? b.length : body + size);
    at = body + size + (size & 1);                                                          // chunks are padded to an even length
  }
  if (!fmt || !data || !fmt.ch || !fmt.sr) throw new Error('This WAV sound file is not complete.');
  const bytes = fmt.bits >> 3;
  const read = fmt.kind === 3 ? { 4: o => data.readFloatLE(o), 8: o => data.readDoubleLE(o) }[bytes]
    : fmt.kind === 1 ? { 1: o => (data[o] - 128) / 128, 2: o => data.readInt16LE(o) / 32768, 3: o => data.readIntLE(o, 3) / 8388608, 4: o => data.readInt32LE(o) / 2147483648 }[bytes] : null;
  if (!read) throw new Error('This kind of WAV sound file is not known here.');
  const x = new Float32Array(Math.floor(data.length / (bytes * fmt.ch)) * fmt.ch);
  for (let i = 0; i < x.length; i++) x[i] = read(i * bytes);
  return { sr: fmt.sr, ch: fmt.ch, x };
}
function wavHeader(sr, ch, frames) {
  const h = Buffer.alloc(44), size = frames * ch * 2;
  h.write('RIFF', 0, 'latin1'); h.writeUInt32LE(36 + size, 4); h.write('WAVEfmt ', 8, 'latin1'); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(ch, 22);
  h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * ch * 2, 28); h.writeUInt16LE(ch * 2, 32); h.writeUInt16LE(16, 34); h.write('data', 36, 'latin1'); h.writeUInt32LE(size, 40);
  return h;
}
// A number from -1 to 1 as a 16-bit sample, stored the way the sound library of the Python version stored it:
// rounded at 32 bits, kept within range, then the top 16 bits. A 16-bit recording goes through unchanged.
const pcm16 = v => Math.max(-2147483648, Math.min(2147483647, Math.round(Math.fround(v) * 2147483648))) >> 16;
const bytesOf = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength);

/** Cut the silence off both ends of a line, so lips and camera sit on the words. Returns seconds. */
function trimAndLen(file) {
  const { sr, ch, x } = readWav(file), frames = x.length / ch;
  if (!frames) return 0;
  const m = new Float32Array(frames); let peak = 0;
  for (let i = 0; i < frames; i++) { let s = 0; for (let c = 0; c < ch; c++) s = Math.fround(s + x[i * ch + c]); m[i] = Math.abs(s / ch); if (m[i] > peak) peak = m[i]; }
  const thr = Math.fround(Math.max(.012, peak * .03)); let first = -1, last = -1;
  for (let i = 0; i < frames; i++) if (m[i] > thr) { if (first < 0) first = i; last = i; }
  let a = 0, b = frames;
  if (first >= 0) { a = Math.max(0, first - Math.trunc(.04 * sr)); b = Math.max(a, Math.min(frames, last + Math.trunc(.12 * sr))); }
  const out = new Int16Array((b - a) * ch); for (let i = 0; i < out.length; i++) out[i] = pcm16(x[a * ch + i]);
  writeFileSync(file, Buffer.concat([wavHeader(sr, ch, b - a), bytesOf(out)]));
  return (b - a) / sr;
}

async function jobVoice(pid, lines) {
  const d = pdir(pid); mkdirSync(path.join(d, 'audio'), { recursive: true });
  const durs = readJson(path.join(d, 'durs.json'), {}), wavOf = l => path.join(d, 'audio', safe(l.key) + '.wav');
  const todo = lines.filter(l => l.voice && (l.redo || !(existsSync(wavOf(l)) && Object.hasOwn(durs, l.key))));
  Object.assign(JOB, { total: todo.length, done: 0, note: 'Warming up the voice' });
  for (const l of todo) {
    if (JOB.stop) break;
    JOB.note = Array.from(l.dev).slice(0, 60).join('');
    // "voice~semitones": the saved voice, then moved up or down in pitch at the same speed
    const [vid, tone] = String(l.voice).split('~'), wav = await vsGenerate(l.dev, vid);
    writeFileSync(wavOf(l), wav);
    if (tone && Number(tone)) { const f = Math.pow(2, Number(tone) / 12), rate = wav.readUInt32LE(24) || 24000, tmp = wavOf(l) + '.tmp.wav';
      await run('ffmpeg', ['-y', '-v', 'error', '-i', wavOf(l), '-af', `asetrate=${Math.round(rate * f)},aresample=${rate},atempo=${(1 / f).toFixed(4)}`, tmp]); renameSync(tmp, wavOf(l)); }
    durs[l.key] = pyRound(trimAndLen(wavOf(l)), 3); writeJson(path.join(d, 'durs.json'), durs);
    JOB.done += 1;
  }
  JOB.result = { durs };
}

/** The voice track: every line's recording placed at its moment. Music, if the story has some, sits low underneath. */
async function buildAudio(d, film) {
  const n = Math.trunc(film.DURATION * SR) + SR, mix = new Float32Array(n);
  // ffmpeg turns each recording into plain 48 kHz mono numbers, whatever rate the voice was made at
  const place = async L => {
    const file = path.join(d, 'audio', safe(L.key) + '.wav'); if (!existsSync(file)) return;
    const raw = await run('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(SR), '-f', 'f32le', 'pipe:1']);
    const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + (raw.length & ~3)));
    const a = Math.trunc(L.a * SR), len = Math.min(x.length, Math.max(0, n - a));
    for (let i = 0; i < len; i++) mix[a + i] += x[i];
  };
  for (let i = 0; i < film.lines.length; i += 6) await Promise.all(film.lines.slice(i, i + 6).map(place));
  let peak = 0; for (let i = 0; i < n; i++) { const v = Math.abs(mix[i]); if (v > peak) peak = v; }
  const gain = Math.fround(Math.min(4, .89 / (peak || 1))); for (let i = 0; i < n; i++) mix[i] *= gain;
  await breathe();

  // the song: decoded once, straight into memory, and never more of it than the film is long (a shorter one loops)
  const song = songOf(d); let m = null, songFrames = 0, level = 0;
  if (song) {
    m = new Int16Array(n * 2); const into = new Uint8Array(m.buffer); let got = 0;
    await run('ffmpeg', ['-v', 'error', '-i', path.join(d, song), '-ac', '2', '-ar', String(SR), '-t', String(n / SR), '-f', 's16le', 'pipe:1'],
      { onData: c => { const fits = Math.min(c.length, into.length - got); if (fits > 0) { into.set(c.subarray(0, fits), got); got += fits; } } });
    songFrames = got >> 2; let top = 0; for (let i = 0; i < songFrames * 2; i++) { const v = Math.abs(m[i]); if (v > top) top = v; }
    level = .2 / ((top / 32768) || 1) / 32768;
  }

  // rain, wind, the sea and the rest, made sample by sample as the file is written (see kit/ambience.mjs)
  const air = film.sound === false ? null : ambience(film, SR, await soundLibrary(SR));
  // written a second at a time, so a long film never needs a second copy of itself in memory
  const fd = openSync(path.join(d, 'film.wav'), 'w');
  try {
    writeSync(fd, wavHeader(SR, 2, n));
    const win = SR / 4, half = win / 2, f = SR * 2, block = new Int16Array(SR * 2);
    // the song steps back whenever someone speaks: "loud" is the voice over the quarter second around each moment, kept as a running sum
    let loud = 0; for (let j = 0; j < Math.min(n, half); j++) loud += Math.abs(mix[j]);
    for (let at = 0; at < n; at += SR) {
      const len = Math.min(SR, n - at);
      for (let k = 0; k < len; k++) {
        const i = at + k; let l = mix[i], r = l;
        const speech = Math.min(1, Math.max(0, loud / win / .04));
        if (songFrames) {
          const duck = 1 - speech * .62;
          const fade = i >= n - f * 2 ? 1 - (i - (n - f * 2)) / (f * 2 - 1) : i < f ? i / (f - 1) : 1;       // two seconds in, four seconds out
          const g = level * duck * fade, j = (i % songFrames) * 2; l += m[j] * g; r += m[j + 1] * g;
        }
        // the air steps back a little less than the song does: rain should still be heard under a line
        if (air) { const [al, ar] = air(i), g = 1 - speech * .4; l += al * g; r += ar * g; }
        if (i + half < n) loud += Math.abs(mix[i + half]);
        if (i >= half) loud -= Math.abs(mix[i - half]);
        block[k * 2] = pcm16(l); block[k * 2 + 1] = pcm16(r);
      }
      writeSync(fd, bytesOf(block.subarray(0, len * 2)));
      await breathe();
    }
  } finally { closeSync(fd); }
}

// the recordings in Workshop/studio/sounds, decoded once and kept: dog.ogg and dog-2.ogg both answer to "dog"
const SOUND_DIR = path.join(HERE, 'sounds'), soundCache = new Map();
async function soundLibrary(SR) {
  const lib = {}; if (!existsSync(SOUND_DIR)) return lib;
  for (const f of readdirSync(SOUND_DIR).sort()) { const m = f.match(/^([a-z]+)(?:-\d+)?\.(ogg|wav|mp3|flac|m4a)$/i); if (!m) continue;
    const file = path.join(SOUND_DIR, f), key = file + ':' + statSync(file).mtimeMs + ':' + SR;
    if (!soundCache.has(key)) { try { const raw = await run('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(SR), '-f', 'f32le', 'pipe:1']);
      soundCache.set(key, new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + (raw.length & ~3)))); } catch { continue; } }
    (lib[m[1].toLowerCase()] = lib[m[1].toLowerCase()] || []).push(soundCache.get(key)); }
  return lib;
}
function engineNow() { try { const m = readFileSync(path.join(HERE, 'kit', 'story.js'), 'utf8').match(/const ENGINE = '([^']+)'/); return m ? m[1] : ''; } catch { return ''; } }
function srtTime(t) {
  let ms = pyRound(t * 1000); const p = (v, w = 2) => String(v).padStart(w, '0');
  const h = Math.floor(ms / 3600000); ms %= 3600000; const m = Math.floor(ms / 60000); ms %= 60000;
  return `${p(h)}:${p(m)}:${p(Math.floor(ms / 1000))},${p(ms % 1000, 3)}`;
}
function mmss(t) { t = Math.trunc(t); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; }
// "coffee shop" -> "Coffee Shop": a capital wherever a word starts
function titleCase(s) { let was = false, out = ''; for (const c of s) { const letter = c.toLowerCase() !== c.toUpperCase(); out += !letter ? c : was ? c.toLowerCase() : c.toUpperCase(); was = letter; } return out; }

// ---------------- the YouTube text ----------------
// One file per story with what the upload asks for: title, description, tags, hashtags and settings, for the video and for its teaser Short.
// Each part rewrites only its own half, so the long video and the Short (two stories with one title) share one file.
const TAG_BASE = ['hindi love story', 'love story', 'emotional love story', 'heart touching love story', 'animated love story', 'hindi kahani', 'hindi story', 'cartoon love story',
  'sad love story', 'romantic story', 'true love', 'sachcha pyaar', 'pyaar ki kahani', 'love story in hindi', 'dil ki diary', 'hindi animated story', 'moral story hindi'];
// a few things the story itself is about bring their own searches
const TAG_HINTS = [
  [f => Object.values(f.people || {}).filter(p => p.kind && (p.kind.grand || p.kind.elder)).length >= 2, ['old couple love story', 'dadaji dadi love story', 'grandparents love story', 'forever love']],
  [f => /rain|storm/.test(sets(f)), ['baarish love story', 'rain love story']],
  [f => /flashback/.test(sets(f)), ['flashback love story']],
  [f => /wedding|shaadi/.test(sets(f)), ['shaadi love story', 'arranged marriage love story']],
  [f => /college|classroom|campus/.test(sets(f)), ['college love story', 'school love story']],
  [f => /train|station|metro|bus/.test(sets(f)), ['train love story', 'journey love story']],
  [f => /village|fields|mela/.test(sets(f)), ['village love story', 'gaon ki kahani']],
  [f => (f.scenes || []).some(sc => (sc.dirs || []).some(q => q.mood === 'heartbroken' || q.act === 'heartbreak')), ['breakup story', 'heartbreak story']],
];
function sets(f) { return (f.scenes || []).map(sc => String(sc.set || '') + ' ' + String(sc.tag || '')).join(' ').toLowerCase(); }
function ytTags(film) {
  const t = String(film.title || '').trim(), out = [t.toLowerCase(), t.toLowerCase() + ' love story'];
  for (const [test, tags] of TAG_HINTS) { try { if (test(film)) out.push(...tags); } catch {} }
  out.push(...TAG_BASE);
  // YouTube takes up to 500 characters of tags
  const seen = new Set(), keep = []; let len = 0;
  for (const g of out) { if (!g || seen.has(g)) continue; if (len + g.length + 2 > 480) break; seen.add(g); keep.push(g); len += g.length + 2; }
  return keep;
}
function youtubeText(old, film, short, result) {
  // the storyteller's closing call ("...comment mein likhiye", "...Dil Ki Diary par") is kept apart from the story itself
  const cta = L => /कमेंट|डायरी|टैग|comment|dil ki diary|\btag\b/i.test(L.dev + ' ' + L.rom);
  const all = film.lines.filter(L => !L.who), told = all.filter(L => !cta(L)), said = film.lines.filter(L => L.who);
  const hook = told.slice(0, 2).map(L => L.rom).join(' ') || film.title;
  const ask = all.filter(cta).map(L => L.rom.replace(/\s*Poori kahani dekhiye,?\s*Dil Ki Diary par\.?/i, '').trim()).filter(Boolean).pop() || '';
  const close = short ? ask : (told.length > 2 ? told[told.length - 1].rom : '');
  const tags = ytTags(film), hash = '#' + slug(film.title).replace(/-/g, '');
  const LONG = '=================== THE VIDEO ===================', SHORT = '=============== THE TEASER SHORT ===============';
  let part;
  if (!short) {
    const chapters = film.scenes.map((s, i) => [mmss(i === 0 ? 0 : s.s0), titleCase((s.tag || s.set).split(',')[0].trim())]).filter((c, i, a) => !i || c[1] !== a[i - 1][1]);
    // YouTube shows chapters only when there are at least three
    const chapterBlock = chapters.length >= 3 ? `⏱️ Chapters\n${chapters.map(c => c.join(' ')).join('\n')}\n\n` : '';
    const quote = said.find(L => /\?/.test(L.rom) && L.rom.length < 90) || said[0];
    part = `${LONG}\nFile: ${path.basename(result.video)} (${mmss(film.DURATION)}, 1920 x 1080)\nThumbnail: ${result.thumb ? path.basename(result.thumb) : '(none)'}\n\n`
      + `--- TITLE ---\n${film.title} | Emotional Hindi Love Story ❤️\n\n`
      + `--- DESCRIPTION ---\n${hook}\n${quote ? '\n"' + quote.rom + '"\n' : ''}\n${close ? close + '\n\n' : ''}${ask ? ask + ' \u{1F447}\n\n' : ''}`
      + `Agar kahani dil ko chhoo gayi, toh Like karo, Share karo aur Subscribe karo Dil Ki Diary ko. ❤️\n\n${chapterBlock}`
      + `#lovestory #hindistory ${hash} #emotionalstory #hindikahani #dilkidiary\n\n`
      + `--- TAGS (paste in the Tags box) ---\n${tags.join(', ')}\n\n`
      + `--- SETTINGS ---\nAudience: Not made for kids. Category: Film & Animation. Language: Hindi. Captions: Hindi.\n`
      + `End screen: the last ${Math.trunc(film.DURATION - film.endStart)} seconds (${mmss(film.endStart)} to ${mmss(film.DURATION)}) are left for it.\n`;
  } else {
    part = `${SHORT}\nFile: ${path.basename(result.video)} (${mmss(film.DURATION)}, 1080 x 1920)\n\n`
      + `--- TITLE ---\n${film.title} \u{1F97A} | Hindi Love Story #shorts\n\n`
      + `--- DESCRIPTION ---\n${hook}\n\n${close && close !== hook ? close + '\n\n' : ''}Poori kahani channel par dekho: ${film.title}. \u{1F447}\n\n#shorts #lovestory #hindistory ${hash} #dilkidiary\n\n`
      + `--- TAGS (paste in the Tags box) ---\n${['shorts', ...tags].join(', ')}\n\n`
      + `--- SETTINGS ---\nAudience: Not made for kids. Language: Hindi. Link the full video as the Short's related video.\n`;
  }
  // keep the other half if it is already there
  const cut = (txt, head) => { const i = txt.indexOf(head); if (i < 0) return ''; const rest = txt.slice(i + head.length); const j = Math.min(...[LONG, SHORT].map(h => { const k = rest.indexOf(h); return k < 0 ? Infinity : k; })); return (head + (j === Infinity ? rest : rest.slice(0, j))).trim() + '\n'; };
  const other = short ? cut(old || '', LONG) : cut(old || '', SHORT);
  const head = `DIL KI DIARY  |  ${film.title}\nYouTube upload text. Copy each block as it is and paste.\n\n`;
  return head + (short ? (other ? other + '\n' : '') + part : part + (other ? '\n' + other : ''));
}

async function jobRender(pid, film) {
  const d = pdir(pid); writeJson(path.join(d, 'film.json'), film);
  if (typeof film.DURATION !== 'number') throw oops('KeyError', "'DURATION'");
  const short = film.format === 'short', sizeEnv = { ...process.env, RW: short ? '1080' : '1920', RH: short ? '1920' : '1080' };
  const fps = 30, total = pyRound(film.DURATION * fps), frames = path.join(d, 'frames');
  rmSync(frames, { recursive: true, force: true });
  Object.assign(JOB, { total, done: 0, note: 'Recording the sound' });
  await buildAudio(d, film);
  JOB.note = 'Drawing the film';
  // the renderer opens the film page from this very server, so the address carries this server's own port
  const url = `http://127.0.0.1:${PORT}/kit/film.html?project=${pid}`, renderer = path.join(HERE, 'render.mjs');
  const n = 6, size = Math.ceil(total / n);
  const part = i => run(process.execPath, [renderer, url, frames, String(fps), '-', String(i * size), String(Math.min(total, (i + 1) * size))], { env: sizeEnv });
  // progress is simply how many frames have landed in the folder
  const watch = setInterval(() => { try { JOB.done = existsSync(frames) ? readdirSync(frames).filter(f => /^f.*\.jpg$/i.test(f)).length : 0; } catch {} }, 500);
  let parts; try { parts = await Promise.allSettled(Array.from({ length: n }, (_, i) => part(i))); } finally { clearInterval(watch); }
  const failed = parts.find(p => p.status === 'rejected'); if (failed) throw failed.reason;
  JOB.done = total; JOB.note = 'Putting it together';
  const folder = storyFolder(film.title), stem = slug(film.title), name = stem + (short ? '-Short' : '');
  mkdirSync(folder, { recursive: true });
  const made = path.join(d, 'made.mp4');
  await run('ffmpeg', ['-y', '-v', 'error', '-framerate', String(fps), '-i', path.join(frames, 'f%05d.jpg'), '-i', path.join(d, 'film.wav'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', made]);
  const video = putFinished(made, path.join(folder, name + '.mp4'));
  const lines = film.lines;
  const result = { video, name: path.basename(video), seconds: film.DURATION, sig: film.sig ?? null, short };
  // the subtitles stay with the story's working files (Workshop/studio/projects/...), so the story folder holds only what gets uploaded
  writeText(path.join(d, name + '.hi-Latn.srt'), lines.map((L, i) => `${i + 1}\n${srtTime(L.a)} --> ${srtTime(L.b + .25)}\n${L.rom}\n`).join('\n'));
  if (!short) {
    // thumbnail: a still from the liveliest spoken line, with the title in big letters
    let spoken = lines.filter(L => L.who); if (!spoken.length) spoken = lines;
    const best = spoken.find(L => (L.mood || {}).laugh || (L.mood || {}).excl) || spoken[0] || null;
    // ...but the moment that sells a love story comes first: a kiss, a hug, a proposal, a head on a shoulder
    const ROMANCE = ['hug', 'kneel', 'lean', 'kiss', 'blowkiss', 'wipe', 'give', 'highfive'];
    let hot = null; for (const sc of film.scenes || []) for (const q of sc.dirs || []) { const r = ROMANCE.indexOf(q.act || q.pose); const L = sc.lines && sc.lines[q.at];
      if (r >= 0 && L && (!hot || r < hot.r)) hot = { r, t: L.a + (L.b - L.a) * .62 }; }
    const tt = hot ? hot.t : best ? best.a + Math.min(.7, (best.b - best.a) / 2) : 1;
    const shots = path.join(d, 'thumb'); rmSync(shots, { recursive: true, force: true });
    await run(process.execPath, [renderer, url, shots, String(fps), String(pyRound(tt, 2)), '0', '0', 'window.THUMB=true'], { env: sizeEnv });
    const still = firstFile(shots, /\.png$/i), tmpThumb = path.join(d, 'thumb.jpg');
    if (still) { await run('ffmpeg', ['-y', '-v', 'error', '-i', path.join(shots, still), '-vf', 'scale=1280:720', '-q:v', '2', tmpThumb]); result.thumb = putFinished(tmpThumb, path.join(folder, stem + '-thumbnail.jpg')); }
    rmSync(shots, { recursive: true, force: true });
  }
  const text = path.join(folder, stem + '-YouTube.txt');
  writeText(text, youtubeText(existsSync(text) ? readText(text) : '', film, short, result));
  result.text = text;
  rmSync(frames, { recursive: true, force: true });
  JOB.result = result; writeJson(path.join(d, short ? 'result-short.json' : 'result.json'), result);
}

function startJob(kind, pid, fn, ...args) {
  if (JOB.running) return false;
  Object.assign(JOB, { kind, running: true, done: 0, total: 0, note: '', error: null, result: null, id: pid, stop: false });
  (async () => {
    try { await fn(pid, ...args); }
    catch (e) {
      if (e instanceof VoiceStudioClosed) JOB.error = 'Voice Studio is closed. Open it, then press the button again.';
      else if (e.name === 'ProcessError') JOB.error = 'The film could not be drawn: ' + (e.stderr.slice(-300) || e.message);
      else JOB.error = `${e.name}: ${e.message}`;
    } finally { JOB.running = false; }
  })();
  return true;
}

function listProjects() {
  const out = [];
  for (const name of readdirSync(PROJECTS)) {
    const d = path.join(PROJECTS, name), story = path.join(d, 'story.txt');
    if (!statSync(d).isDirectory() || !existsSync(story)) continue;
    const m = readText(story).match(/^#\s*(.+)$/m);
    out.push({ id: name, title: m ? m[1].trim() : 'Untitled', updated: statSync(story).mtimeMs / 1000 });
  }
  return out.sort((a, b) => b.updated - a.updated);
}

// ---------------- the web side ----------------
// ---------------- the owner's own pictures ----------------
// library/library.json keeps the list; library/library.js is written from it and registers every entry with the kit,
// so the studio page and the exporter both see the same places and things.
const libList = () => readJson(path.join(LIBRARY, 'library.json'), { places: [], things: [] });
function libWrite(list) {
  writeJson(path.join(LIBRARY, 'library.json'), list);
  const J = v => JSON.stringify(v);
  const lines = list.places.map(p => `S.place({ key: ${J(p.key)}, name: ${J(p.name)}, words: ${J(p.words)}, glow: ${J(p.glow)}, seat: ${J(p.seat || 'chair')}, pic: ${J(p.pic)}, mine: true,
  build: g => typeof picPlace === 'function' ? picPlace(g, ${J(p.pic)}) : { people: el('g', {}, g) } });`)
    .concat(list.things.map(t => `S.thing({ key: ${J(t.key)}, name: ${J(t.name)}, words: ${J(t.words)}, pic: ${J(t.pic)}, mine: true, arm: 40${t.ground ? ', ground: true, offset: 190' : ''} });`));
  writeFileSync(path.join(LIBRARY, 'library.js'), '// Written by Scriptly from your own pictures (library/library.json). The studio rewrites it: do not edit by hand.\n'
    + '(function () { const S = window.Story; if (!S) return;\n' + lines.join('\n') + '\n})();\n', 'utf8');
}
// words a story can use for a picture: its name, in plain lowercase English letters, and any extra words given
const libWords = (name, extra) => [...new Set([name, ...String(extra || '').split(',')].map(w => w.toLowerCase().replace(/[^a-z0-9\u0900-\u097f ]+/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean))];
function libAdd(q, bytes) {
  const kind = q.kind === 'thing' ? 'thing' : q.kind === 'place' ? 'place' : null, ext = path.extname(q.file || '').toLowerCase();
  if (!kind) throw new Error('Say whether the picture is a place or a thing.');
  if (!PICTURE_TYPES.includes(ext)) throw new Error('That is not a picture. Use a PNG, JPG, WEBP or GIF file.');
  if (!bytes.length) throw new Error('The picture is empty.');
  if (bytes.length > 25 * 1024 * 1024) throw new Error('That picture is too big: keep it under 25 MB.');
  const name = String(q.name || '').trim().slice(0, 40); if (!name) throw new Error('Give the picture a name.');
  const words = libWords(name, q.words); if (!words.length) throw new Error('Give the picture a name in English letters.');
  const list = libList(), all = kind === 'place' ? list.places : list.things;
  let key = 'my' + (slug(words[0]).toLowerCase().replace(/-/g, '') || 'pic'); for (let i = 2; all.some(x => x.key === key); i++) key = key.replace(/\d*$/, '') + i;
  const file = key + ext; writeFileSync(path.join(LIBRARY, kind + 's', file), bytes);
  const entry = { key, name, words, pic: `/library/${kind}s/${file}` };
  if (kind === 'place') Object.assign(entry, { glow: /^#[0-9a-f]{6}$/i.test(q.glow || '') ? q.glow : '#c9a5ff', seat: ['chair', 'bench', 'armchair', 'stool'].includes(q.seat) ? q.seat : 'chair' });
  else entry.ground = q.ground === '1';
  all.push(entry); libWrite(list); return entry;
}
function libRemove(kind, key) {
  const list = libList(), all = kind === 'place' ? list.places : list.things, i = all.findIndex(x => x.key === key);
  if (i < 0) return false;
  const [gone] = all.splice(i, 1); try { unlinkSync(path.join(HERE, gone.pic.replace(/^\/+/, ''))); } catch {}
  libWrite(list); return true;
}
if (!existsSync(path.join(LIBRARY, 'library.js'))) libWrite(libList());

function send(res, code, body, type = JSON_TYPE) {
  if (res.destroyed) return;                                // the page went away before its answer was ready
  if (!Buffer.isBuffer(body)) body = Buffer.from(JSON.stringify(body), 'utf8');
  res.writeHead(code, { 'Content-Type': type, 'Content-Length': body.length, 'Cache-Control': 'no-store' });
  res.end(body);                                            // for a HEAD question Node leaves the body off by itself
}
// "%E0%A4%95" back into letters; a broken code is left as it is rather than refused
const unquote = s => s.replace(/(?:%[0-9A-Fa-f]{2})+/g, codes => Buffer.from(codes.replaceAll('%', ''), 'hex').toString('utf8'));
// The path as it was sent, and the question after it. An empty value counts as not given; the first of a repeated name wins.
function ask(req) {
  const cut = req.url.indexOf('?'), q = {};
  for (const [k, v] of new URLSearchParams(cut < 0 ? '' : req.url.slice(cut + 1))) if (v !== '' && !Object.hasOwn(q, k)) q[k] = v;
  return { raw: cut < 0 ? req.url : req.url.slice(0, cut), q };
}
async function sendStatic(res, where) {
  const notFound = () => send(res, 404, { error: 'not found' });
  const hasBuilt = existsSync(path.join(BUILT, 'index.html'));
  const rel = where.replace(/^\/+/, ''), top = rel.split('/')[0]; let file;
  if (where === '/' || where === '') file = hasBuilt ? path.join(BUILT, 'index.html') : path.join(HERE, 'ui', 'index.html');
  else if (top === 'assets' && hasBuilt) { file = path.resolve(BUILT, rel); if (!inside(path.join(BUILT, 'assets'), file)) return notFound(); }
  else if (FOLDERS.includes(top)) { file = path.resolve(HERE, rel); if (!inside(path.join(HERE, top), file)) return notFound(); }
  else return notFound();
  let isFile = false; try { isFile = statSync(file).isFile(); } catch {}
  if (!isFile) return notFound();
  send(res, 200, await readFile(file), TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream');
}
async function onGet(req, res) {
  const { raw, q } = ask(req), where = unquote(raw);
  // the engine's version, read from kit/story.js: an open page compares it with its own and refreshes when the studio was updated
  if (where === '/api/engine') return send(res, 200, { engine: engineNow() });
  if (where === '/api/state') { const v = VOICES.list; return send(res, 200, { voices: v || [], voiceStudio: v !== null, projects: listProjects(), job: JOB }); }
  if (where === '/api/job') return send(res, 200, JOB);
  if (where === '/api/library') return send(res, 200, libList());
  if (where === '/api/project') {
    const d = pdir(need(q, 'id'));
    return send(res, 200, { id: path.basename(d), text: readText(path.join(d, 'story.txt')), settings: readJson(path.join(d, 'settings.json'), {}), durs: readJson(path.join(d, 'durs.json'), {}),
      music: songOf(d), result: readJson(path.join(d, 'result.json'), null), resultShort: readJson(path.join(d, 'result-short.json'), null) });
  }
  return sendStatic(res, where);
}
function bodyOf(req) {
  return new Promise((resolve, reject) => {
    const parts = []; req.on('data', c => parts.push(c)); req.on('end', () => resolve(Buffer.concat(parts)));
    req.on('close', () => reject(new Error('the page went away')));
  });
}
async function onPost(req, res) {
  const { raw: where, q } = ask(req), raw = await bodyOf(req);
  // only this computer's own studio page may ask for anything
  const origin = req.headers.origin;
  if (origin) { let host = null; try { host = new URL(origin).hostname; } catch {} if (host !== '127.0.0.1' && host !== 'localhost') return send(res, 403, { error: 'forbidden' }); }
  if (where === '/api/music') {
    const d = pdir(need(q, 'id')), ext = path.extname(q.name || 'song.mp3').toLowerCase();
    if (!['.mp3', '.wav', '.m4a', '.ogg', '.flac'].includes(ext)) return send(res, 400, { error: 'That is not a song file.' });
    for (let old; (old = songOf(d));) unlinkSync(path.join(d, old));
    if (raw.length) writeFileSync(path.join(d, 'music' + ext), raw);
    return send(res, 200, { music: raw.length ? 'music' + ext : null });
  }
  if (where === '/api/library') return send(res, 200, libAdd(q, raw));
  const body = JSON.parse(raw.toString('utf8') || '{}');
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('The request has to be a JSON object.');
  // the studio page reports its own errors here, so a problem on screen can be traced (page-errors.log beside this file)
  if (where === '/api/clientlog') { const line = `${new Date().toISOString()}  ${String(body.where || '').slice(0, 40)}  ${String(body.msg || '').slice(0, 4000)}\n`;
    console.log('page: ' + line.trim()); try { appendFileSync(path.join(HERE, 'page-errors.log'), line); } catch {} return send(res, 200, { ok: true }); }
  if (where === '/api/save') {
    const now = new Date(), two = v => String(v).padStart(2, '0');
    const pid = body.id || (slug(String(body.title || 'Story')).slice(0, 40) + '-' + [now.getMonth() + 1, now.getDate(), now.getHours(), now.getMinutes(), now.getSeconds()].map(two).join(''));
    const d = pdir(pid); mkdirSync(d, { recursive: true });
    writeText(path.join(d, 'story.txt'), String(body.text ?? '')); writeJson(path.join(d, 'settings.json'), body.settings || {});
    return send(res, 200, { id: pid });
  }
  // a page still running an older engine would plan the film wrongly (it once made "Journey:" a person): it is refused and told to refresh
  if ((where === '/api/voice' || where === '/api/render') && body.engine !== engineNow()) return send(res, 409, { error: 'The studio was updated. The page refreshes itself now; then press the step again.', stale: true });
  if (where === '/api/voice') return send(res, 200, { started: startJob('voice', need(body, 'id'), jobVoice, need(body, 'lines')) });
  if (where === '/api/render') return send(res, 200, { started: startJob('render', need(body, 'id'), jobRender, need(body, 'film')) });
  if (where === '/api/stop') { JOB.stop = true; return send(res, 200, { ok: true }); }
  if (where === '/api/library-remove') return send(res, 200, { ok: libRemove(body.kind === 'place' ? 'place' : 'thing', String(body.key || '')) });
  if (where === '/api/delete') {
    // the story's working files only: finished videos, thumbnails and upload text are never touched
    const d = pdir(need(body, 'id'));
    if (JOB.running && JOB.id === path.basename(d)) return send(res, 409, { error: 'This story is busy.' });
    if (inside(PROJECTS, d) && existsSync(d) && statSync(d).isDirectory()) rmSync(d, { recursive: true, force: true });
    return send(res, 200, { ok: true });
  }
  if (where === '/api/reveal') {
    const p = path.resolve(String(body.path || ''));
    if (inside(LOVE, p) && existsSync(p)) {
      if (body.play) show(p, true);
      else spawn('explorer', ['/select,', p], { stdio: 'ignore' }).on('error', () => {}).unref();
    }
    return send(res, 200, { ok: true });
  }
  send(res, 404, { error: 'not found' });
}

const server = http.createServer(async (req, res) => {
  // a browser closing its connection is not an error worth printing
  req.on('error', () => {}); res.on('error', () => {});
  try {
    if (req.method === 'GET' || req.method === 'HEAD') await onGet(req, res);
    else if (req.method === 'POST') await onPost(req, res);
    else send(res, 501, { error: `Unsupported method (${req.method})` });
  } catch (e) { if (!res.headersSent) send(res, 400, { error: e.message }); }
});
server.on('clientError', (e, socket) => socket.destroy());

const ADDRESS = `http://127.0.0.1:${PORT}`;
VOICES.list = await voices(); watchVoices();
server.on('error', e => {
  if (e.code !== 'EADDRINUSE') throw e;
  // already open in another window: just show it
  console.log('Scriptly is already open.'); show(ADDRESS); process.exit(0);
});
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Scriptly is open at ${ADDRESS}  (keep this window open while you use it)`);
  if (process.argv.includes('--open')) setTimeout(() => show(ADDRESS), 600);
});
