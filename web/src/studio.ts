// Scriptly: what the page knows and does, apart from drawing itself.
// The text on the left is the film on the right, planned again as you type. The same plan (Story.buildFilm) feeds
// the preview here and the exporter, so what you watch is what is saved.
//
// React reads this through useStudio(): changed() is how it hears that something it shows is different now.
// What moves on every frame of playback (the film, the ring, the clock, the playhead, the room's light) is written
// straight to the page through `dom` instead, so playing never makes React draw anything.

import type { Film, FilmLine, FilmOptions, FilmScene, FilmWindow, ParsedStory, StoryScene } from './globals';

// ---------------- what the studio keeps ----------------
export interface Voice { id: string; name: string }
export interface Project { id: string; title: string }
/** The choices saved with a story: who has which voice and clothes, who tells it, and the film's shape. */
export interface Settings {
  cast: Record<string, { voice?: string; look?: number }>;
  narrator: { voice?: string; as?: string };
  format?: 'short' | 'long';
  /** the story as it was when step 1 passed (a fingerprint), kept with the story so it survives reloads */
  checked?: string;
}
/** A finished video. `sig` says what it was made from. */
export interface Result { video: string; sig?: string; short?: boolean }
/** The one long task the server may be busy with: finding voices, or filming. */
export type Job = { running: boolean; done: number; total: number; note: string; error: string | null; id: string | null } & (
  | { kind: 'voice'; result: { durs: Record<string, number> } | null }
  | { kind: 'render'; result: Result | null }
  | { kind: null; result: null });
/** A story as the server hands it over. A settings file written by hand may hold empty values. */
interface StoryFile {
  id: string | null; text: string;
  settings?: { cast?: Settings['cast'] | null; narrator?: Settings['narrator'] | null; format?: Settings['format'] };
  durs?: Record<string, number>; music?: string | null; result?: Result | null; resultShort?: Result | null;
}
interface StateReply { voices: Voice[]; voiceStudio: boolean; projects: Project[]; job: Job }

export interface Studio {
  /** what the last check found to fix, in story order */
  fixes: Problem[];
  id: string | null; text: string; settings: Settings;
  /** how long each recorded line is, by the line's key */
  durs: Record<string, number>;
  voices: Voice[]; voiceStudio: boolean; projects: Project[];
  story: ParsedStory | null; film: Film | null;
  t: number; playing: boolean;
  /** the line and the scene the film is on right now (-1 for none): the only parts of playing that React draws */
  line: number; scene: number;
  buffers: Record<string, AudioBuffer>; loading: Record<string, Promise<void>>;
  music: string | null; musicEl: HTMLAudioElement | null;
  job: Job | null; result: Result | null; resultShort: Result | null;
  /** the key of the line a new take was asked for */
  redo: string | null;
  /** true while the sample story of a first run plays by itself */
  sample: boolean;
  /** true once the film page in the stage's frame can draw */
  ready: boolean;
}
export const st: Studio = { fixes: [] as Problem[],
  id: null, text: '', settings: { cast: {}, narrator: {} }, durs: {}, voices: [], voiceStudio: false, projects: [], story: null, film: null,
  t: 0, playing: false, line: -1, scene: -1, buffers: {}, loading: {}, music: null, musicEl: null, job: null, result: null, resultShort: null,
  redo: null, sample: false, ready: false,
};

let version = 0;
const watchers = new Set<() => void>();
export function subscribe(watcher: () => void) { watchers.add(watcher); return () => { watchers.delete(watcher); }; }
export const getVersion = () => version;
function changed() { version++; watchers.forEach(tell => tell()); }

// ---------------- the parts of the page that are written to directly ----------------
interface Dom {
  text: HTMLTextAreaElement | null; paper: HTMLDivElement | null; film: HTMLIFrameElement | null;
  ring: SVGCircleElement | null; clock: HTMLDivElement | null; strip: HTMLDivElement | null; head: HTMLDivElement | null;
}
export const dom: Dom = { text: null, paper: null, film: null, ring: null, clock: null, strip: null, head: null };
// one lasting function per part, so React hands each element over once and not again on every draw
const keep = <K extends keyof Dom>(part: K) => (el: Dom[K]) => { dom[part] = el; };
export const refs = { text: keep('text'), paper: keep('paper'), film: keep('film'), ring: keep('ring'), clock: keep('clock'), strip: keep('strip'), head: keep('head') };

// ---------------- small helpers ----------------
export const NAR = '#b4a5ff';
const COLORS = ['#ff8fa3', '#7fd6c2', '#ffd98a', '#9cc3e6', '#f6a57a', '#a3e09a', '#e7a5ff'];
const LIGHTS = ['day', 'evening', 'night', 'rain', 'rain, evening', 'rain, night'];
const SAMPLE = `# Kal Bhi Baarish Hogi
[bus stop, rain, evening]
बारिश वाली उस शाम, मैं बस स्टॉप पर अकेला खड़ा था।
छतरी घर पर भूल आया था, और बस हमेशा की तरह लेट थी।
तभी वो आई। नीली छतरी, हाथ में किताबें, और चेहरे पर झुंझलाहट।
उसने बिना कुछ कहे, छतरी थोड़ी सी मेरी तरफ़ झुका दी।
Aman: थैंक यू।
Riya: ज़्यादा ख़ुश मत हो, किताबें भीग रही थीं!

[cafe]
अगले दिन, कैंटीन में वो फिर मिली।
Riya: [laughter] तुम फिर छतरी भूल आए?
Aman: सच कहूँ? जान बूझकर।

[terrace, night]
उस दिन के बाद, मैंने कभी छतरी नहीं ख़रीदी।
`;
const placeWord = (key: string) => Story.places[key].words[0];
const ENGINE = () => (Story as unknown as { ENGINE?: string }).ENGINE || '';
function api<T>(path: string, body?: unknown): Promise<T> {
  // voices and videos are planned by this page's engine: the server checks it is the newest one
  if (body && (path === '/api/voice' || path === '/api/render')) body = { ...(body as object), engine: ENGINE() };
  return fetch(path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(r => r.json() as Promise<T>).then(j => { if ((j as { stale?: boolean }).stale) freshen(true); return j; });
}
// when the studio itself is updated, an open page refreshes, so it never plans a film with an old engine
let freshening = false;
async function freshen(now = false) {
  if (freshening) return; freshening = true;
  if (!now) while (st.playing || (st.job && st.job.running)) await new Promise(r => setTimeout(r, 1500));
  document.body.insertAdjacentHTML('beforeend', '<div class="updated-note">The studio was updated · refreshing…</div>');
  try { await save(); } catch { /* the story was already saved */ }
  setTimeout(() => location.reload(), 900);
}
setInterval(() => { if (document.hidden || freshening) return; fetch('/api/engine').then(r => r.json()).then((e: { engine?: string }) => { if (e.engine && ENGINE() && e.engine !== ENGINE()) freshen(); }).catch(() => {}); }, 5000);
export function mmss(t: number) { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
const safe = (key: string) => key.replace(/[^A-Za-z0-9_-]/g, '_');
/** Each speaker's colour: lilac for the storyteller, then one per name in the order they first speak. */
export const colorOf = (name: string | null) => name == null || !st.story ? NAR : COLORS[Math.max(0, st.story.cast.indexOf(name)) % COLORS.length];
/** The colour a scene lends the room: night and rain have their own, otherwise the place decides. */
export const sceneGlow = (sc: StoryScene | FilmScene) => sc.mood.includes('night') ? '#6570e0' : sc.mood.includes('rain') ? '#5f8fd6' : Story.places[sc.set]?.glow || '#ff4f7b';
/** A scene's light in the words of its tag: "day", "rain, evening" and so on. */
export function lightOf(sc: FilmScene) {
  const rainy = sc.mood.includes('rain'), hour = (['evening', 'night'] as const).find(l => sc.mood.includes(l));
  return rainy ? (hour ? 'rain, ' + hour : 'rain') : hour || 'day';
}
/** The stories the list shows: an id that starts with "_" is a working folder, not a story. */
export const ownStories = () => st.projects.filter(p => p.id[0] !== '_');
// the film page, once its scripts have run
function filmPage() { const w = dom.film?.contentWindow as Partial<FilmWindow> | null | undefined; return w && w.loadFilm && w.seek ? w as FilmWindow : null; }

// ---------------- voices ----------------
const isFemaleVoice = (v: Voice) => Story.nameKind(v.name).female;
/** The voice a person speaks with: the one picked for them, or else the first saved voice of their kind. */
export function voiceFor(name: string | null) {
  const own = name == null ? st.settings.narrator.voice : st.settings.cast[name]?.voice;
  if (own && st.voices.some(v => v.id === own)) return own;
  if (!st.voices.length) return null;
  const wantF = name == null ? false : Story.kindOf(name).female;
  return (st.voices.find(v => isFemaleVoice(v) === wantF) || st.voices[0]).id;
}
/** The same voice, a little higher or lower for who is speaking: kids and babies higher, mothers and fathers a touch lower,
    grandparents lower still. Written as "voice~semitones", so each tone is its own recording. */
export function toned(id: string | null, name: string) {
  if (!id) return id; const k = Story.kindOf(name) as unknown as { kid?: boolean; baby?: boolean; elder?: boolean; grand?: boolean; animal?: string };
  const p = k.baby ? 5 : k.animal === 'parrot' ? 6 : k.kid ? 3.5 : k.grand ? -2.5 : k.elder ? -1.3 : 0; return p ? `${id}~${p}` : id;
}
export const voiceName = (id: string) => st.voices.find(v => v.id === id)?.name;

// ---------------- sound: each line's recording, played at its moment ----------------
let ctx: AudioContext | null = null;
const live: AudioBufferSourceNode[] = [];
function audio() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); return ctx; }
function loadBuffer(key: string) {
  if (st.buffers[key] || key in st.loading || !st.id) return;
  st.loading[key] = fetch(`/projects/${st.id}/audio/${safe(key)}.wav`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => audio().decodeAudioData(b))
    .then(buf => { st.buffers[key] = buf; delete st.loading[key]; lips(); }).catch(() => { delete st.loading[key]; });
}
// how wide the mouth opens on every frame: the loudness of the voice, quick to open and slower to close
function lips() {
  const f = st.film; if (!f) return;
  const n = Math.ceil(f.DURATION * 30) + 2, v = new Float32Array(n); let any = false;
  for (const L of f.lines) {
    const b = st.buffers[L.key]; if (!b || !L.voiced) continue; any = true;
    const d = b.getChannelData(0), hop = Math.floor(b.sampleRate / 30), k0 = Math.floor(L.a * 30);
    for (let i = 0; i * hop < d.length; i++) {
      let s = 0; const e = Math.min(d.length, (i + 1) * hop);
      for (let j = i * hop; j < e; j++) s += d[j] * d[j];
      if (k0 + i < n) v[k0 + i] = Math.sqrt(s / hop);
    }
  }
  if (!any) { f.venv = null; return; }
  const loud = Array.from(v).filter(x => x > .004).sort((a, b) => a - b), ref = loud.length ? loud[Math.floor(loud.length * .95)] : 1; let a = 0;
  f.venv = Array.from(v, x => { const s = Math.min(1, x / ref); a = s > a ? s : a * .55 + s * .45; return Math.round(a * 99); });
  if (st.ready) { filmPage()?.loadFilm(f); draw(); }
}
function stopSound() { live.splice(0).forEach(s => { try { s.stop(); } catch { /* it had already ended */ } }); st.musicEl?.pause(); }
// the picture keeps time by the sound card's own clock, minus the time sound takes to come out of the speakers,
// so a voice is heard on the very frame its lips move (two clocks, or a sleepy sound card, made voices lag)
let aStart = 0, aT0 = 0, aWait = false;
function filmTime() {
  const c = ctx;
  if (aWait) return aT0;                       // the sound card is still waking up: the picture waits for it
  if (c && c.state === 'running' && aStart) { const lat = (c as AudioContext & { outputLatency?: number }).outputLatency || c.baseLatency || 0; return Math.max(aT0, aT0 + (c.currentTime - aStart) - lat); }
  return (performance.now() - clock0) / 1000;
}
async function startSound(t0: number) {
  const f = st.film; if (!f) return;
  const c = audio(); aT0 = t0; aStart = 0; aWait = true;
  if (c.state !== 'running') await c.resume().catch(() => {});
  aWait = false; if (!st.playing) return;
  const now = c.currentTime + .05; aStart = now;
  for (const L of f.lines) {
    const b = st.buffers[L.key]; if (!b || !L.voiced || L.a + b.duration <= t0) continue;
    const src = c.createBufferSource(); src.buffer = b; src.connect(c.destination); src.start(now + Math.max(0, L.a - t0), Math.max(0, t0 - L.a)); live.push(src);
  }
  const song = st.musicEl;
  if (song) { song.volume = .22; song.currentTime = song.duration ? t0 % song.duration : 0; song.play().catch(() => {}); }
}

// ---------------- the plan ----------------
let saveTimer = 0;
/** Reads the text again and builds the film from it. Everything on the page follows from this. */
export function plan() {
  const story = st.story = Story.parseStory(st.text);
  const cast: NonNullable<FilmOptions['cast']> = {};
  story.cast.forEach(n => cast[n] = { voice: toned(voiceFor(n), n), look: st.settings.cast[n]?.look });
  const film = st.film = Story.buildFilm(story, { cast, narrator: { voice: voiceFor(null), as: st.settings.narrator.as }, durs: st.durs, format: st.settings.format });
  film.lines.forEach(L => { if (L.voiced) loadBuffer(L.key); });
  st.t = Math.min(st.t, film.DURATION);
  if (st.ready) { try { lips(); filmPage()?.loadFilm(film); } catch (e) { report('film page', e); } }   // a film page that trips never blocks the words
  draw(); changed();
}
/** The text was changed by hand: plan again now, and save once the typing rests. */
export function edited(text: string) {
  st.sample = false; pause(); st.text = text;
  // whatever goes wrong while planning, the words that were typed or pasted stay on the page and are saved
  try { plan(); } catch (e) { report('plan', e); changed(); }
  clearTimeout(saveTimer); saveTimer = window.setTimeout(save, 500);
}
/** Tell the studio's server about a problem on this page; it writes it to page-errors.log so it can be traced. */
export function report(where: string, e: unknown) {
  const msg = e instanceof Error ? (e.stack || e.message) : String(e); console.error(where, e);
  fetch('/api/clientlog', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ where, msg }) }).catch(() => {});
}
addEventListener('error', e => report('page', e.error || e.message));
addEventListener('unhandledrejection', e => report('promise', e.reason));
export function save() {
  return api<{ id: string }>('/api/save', { id: st.id, title: st.film ? st.film.title : 'Story', text: st.text, settings: st.settings })
    .then(r => { const first = !st.id; st.id = r.id; if (first) refreshPages(); });
}
function setLine(row: number, value: string, insert: boolean) { const rows = st.text.split('\n'); if (insert) rows.splice(row, 0, value); else rows[row] = value; edited(rows.join('\n')); }

// ---------------- the diary's helpers: a new place, a new speaker, a thing in a hand ----------------
// The text box is written to directly here, so the caret can be put after the new words at once.
function insertAtLineEnd(s: string) {
  const box = dom.text; if (!box) return;
  const end = st.text.indexOf('\n', box.selectionStart), at = end < 0 ? st.text.length : end;
  box.value = st.text.slice(0, at) + s + st.text.slice(at); box.focus(); box.selectionStart = box.selectionEnd = at + s.length; edited(box.value);
}
export function addSpeak() {
  const f = st.film; if (!st.story || !f) return;
  const c = st.story.cast, lastSpoke = f.lines.length ? f.lines[f.lines.length - 1].who : null;
  // with two people talking, offer the one who did not speak last
  insertAtLineEnd(`\n${c.length ? c[c.length > 1 && lastSpoke === c[0] ? 1 : 0] : 'Riya'}: `);
}

// ---------------- the scene strip ----------------
// A scene's place and light live in its tag in the text, so changing them means writing that tag again.
function retag(i: number, place: string, light: string) {
  const src = st.story?.scenes[i]; if (!src) return;
  // weather and the rest of the air (fireworks, petals, crowd...) stay as they were
  const air = src.mood.filter(m => !['day', 'evening', 'night', 'rain'].includes(m));
  setLine(src.row, `[${[place, ...(light === 'day' ? [] : [light]), ...air].join(', ')}]`, !!src.auto);
}
/** The picker chose a place: for scene i, or for a new scene after the line the caret is on. */
export function pickedPlace(word: string, i: number | null) {
  if (i == null) { insertAtLineEnd(`\n\n[${word}]\n`); return; }
  const sc = st.film?.scenes[i]; if (sc) retag(i, word, lightOf(sc));
}
/** The picker chose a thing for someone: "Riya has a guitar", or "Aman wears sunglasses". */
export function pickedThing(who: string, word: string, worn: boolean) { insertAtLineEnd(`\n${who} ${worn ? 'wears' : 'has'} ${word}`); }
/** Someone joins the story: named in the cast line at the top (made if there is none), and walking into the scene the caret is in. */
export function addCharacter(name: string, type: string | null) {
  const s = st.story, box = dom.text; if (!s) return;
  const rows = st.text.split('\n'); let caret = box ? st.text.slice(0, box.selectionStart).split('\n').length - 1 : rows.length - 1;
  const known = s.castList.find(c => c.name.toLowerCase() === name.toLowerCase()) || s.cast.find(n => n.toLowerCase() === name.toLowerCase());
  const item = type ? `${name} (${type})` : name;
  if (!known) {
    if (s.castRow >= 0 && s.castInline) rows[s.castRow] = rows[s.castRow].replace(/\s+$/, '') + (s.castList.length ? ', ' : ' ') + item;
    else { const others = s.cast.filter(n => !s.castList.some(c => c.name === n)).map(n => `${n} (${(Story as unknown as { typeWordOf: (n: string) => string }).typeWordOf(n)})`);
      const at = s.castRow >= 0 ? s.castEnd + 1 : s.titleRow + 1, line = s.castRow >= 0 ? item : `Cast: ${[...others, item].join(', ')}`; rows.splice(at, 0, line); if (at <= caret) caret++; }
  }
  // into the scene only when the caret is in one (not up in the cast)
  const castLines = known ? 0 : (s.castRow >= 0 && s.castInline ? 0 : 1);
  const first = s.scenes.length ? s.scenes[0].row + castLines : Infinity, castBottom = Math.max(s.castEnd, s.titleRow) + castLines;
  let end = -1;
  if (caret >= first && caret > castBottom) { rows.splice(caret + 1, 0, `${name} walks in`); end = caret + 1; }
  const text = rows.join('\n'); if (box) { box.value = text; box.focus(); const pos = end >= 0 ? rows.slice(0, end + 1).join('\n').length : box.selectionStart; box.selectionStart = box.selectionEnd = pos; }
  edited(text);
}
/** A word from the word book: its line goes after the line the caret is on. */
export function pickedWord(line: string) { insertAtLineEnd('\n' + line); }
/** The scene the caret is in, as an index into the story's scenes. */
export function sceneAtCaret() {
  const box = dom.text, scs = st.story?.scenes || []; if (!scs.length) return -1;
  const row = box ? st.text.slice(0, box.selectionStart).split('\n').length - 1 : Infinity; let i = 0; scs.forEach((s, j) => { if (s.row <= row) i = j; }); return i;
}
/** Light or weather from the word book: changes the tag of the scene the caret is in. Weather goes on and off; the hour replaces the hour. */
export function pickedAir(air: string) {
  const i = sceneAtCaret(), src = st.story?.scenes[i]; if (!src) { insertAtLineEnd(`\n[room, ${air}]\n`); return; }
  const hours = ['day', 'evening', 'night'];
  let mood: string[] = (src.mood as string[]).filter(m => m !== 'day');
  if (hours.includes(air)) { mood = mood.filter(m => !hours.includes(m)); if (air !== 'day') mood.unshift(air); }
  else mood = mood.includes(air) ? mood.filter(m => m !== air) : [...mood, air];
  setLine(src.row, `[${[placeWord(src.set in Story.places ? src.set : 'room'), ...mood].join(', ')}]`, !!src.auto);
}
export function nextLight(i: number) {
  const sc = st.film?.scenes[i]; if (!sc) return;
  retag(i, placeWord(sc.set in Story.places ? sc.set : 'room'), LIGHTS[(LIGHTS.indexOf(lightOf(sc)) + 1) % LIGHTS.length]);
}
// The strip gives each scene room by its length, but never less than a readable width, so time is not one straight
// line across it: both ways between a moment and a place on the strip go by measuring the scenes as drawn.
function sceneBoxes() { const f = st.film, els = dom.strip ? [...dom.strip.querySelectorAll<HTMLElement>('.scene')] : []; return f && els.length === f.scenes.length ? els : []; }
export function timeAtX(x: number) {
  const f = st.film, els = sceneBoxes(); if (!f || !dom.strip || !els.length) return 0;
  x -= dom.strip.getBoundingClientRect().left;
  for (let i = 0; i < els.length; i++) {
    const e = els[i], sc = f.scenes[i], last = i === els.length - 1;
    if (last || x < els[i + 1].offsetLeft) {
      const p = Math.min(1, Math.max(0, (x - e.offsetLeft) / e.offsetWidth));
      return last && x > e.offsetLeft + e.offsetWidth ? f.endStart : sc.s0 + p * (sc.s1 - sc.s0);
    }
  }
  return 0;
}
function xAtTime(t: number) {
  const f = st.film, els = sceneBoxes(); if (!f) return 0;
  for (let i = els.length - 1; i >= 0; i--) { const sc = f.scenes[i]; if (t >= sc.s0) return els[i].offsetLeft + Math.min(1, (t - sc.s0) / (sc.s1 - sc.s0)) * els[i].offsetWidth; }
  return 0;
}

// ---------------- who speaks ----------------
export function nextVoice(name: string | null) {
  // with no voice to pick from, look again: Voice Studio may have been opened since
  if (!st.voices.length) { refresh(); return; }
  const now = voiceFor(name), next = st.voices[(st.voices.findIndex(v => v.id === now) + 1) % st.voices.length].id;
  if (name == null) st.settings.narrator.voice = next; else (st.settings.cast[name] ||= {}).voice = next;
  plan(); save();
}
/** The storyteller becomes the next person in the cast. */
export function nextHero() {
  if (!st.story || !st.film) return;
  const c = st.story.cast; st.settings.narrator.as = c[(st.film.hero == null ? 0 : c.indexOf(st.film.hero) + 1) % c.length]; plan(); save();
}
export function nextClothes(name: string) {
  const p = st.film?.people[name]; if (!p) return;
  (st.settings.cast[name] ||= {}).look = p.lookIndex + 1; plan(); save();
}

// ---------------- the one button: voice, then film, then watch ----------------
export interface GoState { label: string; sub?: string; act?: 'voice' | 'film' | 'watch'; busy?: boolean; pct?: number; off?: boolean; done?: boolean }
// what the finished video was made from: if the story still matches it, the button offers to watch it
const sigOf = (f: Film) => Story.hash(JSON.stringify([f.title, f.scenes.map(sc => [sc.set, sc.mood, sc.here]), f.lines.map(L => [L.key, L.rom, Math.round(L.a * 100)]),
  Object.values(f.people).map(p => p.lookIndex), f.scenes.map(sc => sc.holds), f.format, st.music, (Story as unknown as { ENGINE?: string }).ENGINE || '']));
// the engine's version is part of it: when the studio learns to draw better, a finished film offers to be made again
const resultNow = (f: Film) => f.format === 'short' ? st.resultShort : st.result;
export function goState(): GoState {
  const f = st.film, j = st.job;
  // before the first story is in, the button shows its resting words and does nothing
  if (!f) return { label: 'Give it a voice' };
  const short = f.format === 'short', need = f.lines.filter(L => L.voice && !L.voiced), mute = f.lines.filter(L => !L.voice);
  if (j && j.running) {
    const pct = j.total ? j.done / j.total : 0;
    return j.kind === 'voice' ? { busy: true, pct, label: st.redo ? 'A new take' : 'Finding the voice', sub: `${Math.min(j.done + 1, j.total)} of ${j.total}` }
      : { busy: true, pct, label: short ? 'Making the Short' : 'Making the film', sub: `${j.note} · ${Math.round(pct * 100)}%` };
  }
  if (!f.lines.length) return { off: true, label: 'Write a story', sub: 'The film appears as you type' };
  const err = j && j.error ? j.error : null;
  if (mute.length || need.length) {
    const silent = need.length + mute.length;
    let sub = err || `${silent} ${silent === 1 ? 'line is' : 'lines are'} still silent`;
    // with Voice Studio closed the film can still be made: captions, music and the background sound, no voices
    if (!st.voiceStudio) return { act: 'film', label: short ? 'Make the Short without voices' : 'Make the film without voices', sub: 'Voice Studio is closed. Open it first for voices.' };
    if (!st.voices.length) sub = 'Voice Studio has no saved voice yet.';
    return { act: 'voice', label: 'Give it a voice', sub };
  }
  const r = resultNow(f);
  if (r && r.sig === sigOf(f)) return { act: 'watch', done: true, label: short ? 'Watch the Short' : 'Watch the film', sub: 'Saved in ORGANIZED › ' + f.title };
  if (short) return { act: 'film', label: 'Make the Short', sub: err || (f.DURATION > 180 ? `${mmss(f.DURATION)} is too long for a Short: 3:00 is the limit` : `${mmss(f.DURATION)} tall video, with text to paste`) };
  return { act: 'film', label: 'Make the film', sub: err || `${mmss(f.DURATION)} long, with thumbnail and subtitles` };
}
// ---------------- the three steps: check the story, add voices, make the video ----------------
// Each step opens only when the one before it is finished. A passed check belongs to the exact words it checked:
// change the story and step 1 asks to be done again, and the steps after it wait.
export type StepKey = 'check' | 'voice' | 'film';
export interface Step { key: StepKey; title: string; sub: string; state: 'locked' | 'ready' | 'fix' | 'busy' | 'done'; pct?: number }
export interface Problem { row: number; why: string }
const checkKey = () => 'storyChecked:' + (st.id || 'new');
let skipVoices = '';   // the story id whose film is made without voices (Voice Studio closed)
/** What would spoil the film: places the studio does not know, and lines meant as actions that it would read aloud instead. */
export function problems(): Problem[] {
  const story = st.story, film = st.film, out: Problem[] = []; if (!story || !film) return out;
  const raw = st.text.split('\n'), cast = new Set(story.cast.map(n => n.toLowerCase()));
  story.scenes.forEach(sc => { if (!sc.auto && !sc.known) out.push({ row: sc.row, why: `The place in line ${sc.row + 1} is not known` }); });
  film.lines.forEach(L => { const r = raw[L.row] || '', first = r.trim().split(/\s+/)[0]?.toLowerCase() || '';
    if (!L.who && cast.has(first) && /^\s*\S+\s+[a-z]/.test(r) && !/[.!?।]$/.test(r.trim())) out.push({ row: L.row, why: `Line ${L.row + 1} is not understood as an action` }); });
  return out.sort((a, b) => a.row - b.row);
}
/** Puts the cursor on a line of the story and shows it. */
export function showRow(row: number) {
  const t = dom.text; if (!t) return; const lines = st.text.split('\n'); let at = 0; for (let i = 0; i < row && i < lines.length; i++) at += lines[i].length + 1;
  t.focus(); t.setSelectionRange(at, at + (lines[row] || '').length);
  const lh = parseFloat(getComputedStyle(t).lineHeight) || 24; t.scrollTop = Math.max(0, row * lh - t.clientHeight / 3); t.dispatchEvent(new Event('scroll'));
}
// the story's fingerprint for step 1: invisible differences (line endings, spaces at line ends, blank lines at the end) do not count
const fingerprint = (t: string) => Story.hash(t.replace(/\r/g, '').replace(/[ \t]+$/gm, '').replace(/\s+$/, ''));
// step 1 is remembered with the story itself (settings.checked); the older per-browser mark is still honoured
const checkedNow = () => !!st.film && (st.settings.checked === fingerprint(st.text) || localStorage.getItem(checkKey()) === Story.hash(st.text));
let fixTurn = 0;
export function steps(): Step[] {
  const f = st.film, j = st.job, run = j && j.running;
  const lines = f ? f.lines.length : 0, need = f ? f.lines.filter(L => (L.voice && !L.voiced) || !L.voice).length : 0, short = f?.format === 'short';
  const issues = f ? problems() : [];
  // 1 · check the story
  const s1: Step = !lines ? { key: 'check', title: 'Check story', sub: 'Write your story first', state: 'locked' }
    : checkedNow() ? { key: 'check', title: 'All clear', sub: `${f!.scenes.length} ${f!.scenes.length === 1 ? 'scene' : 'scenes'} · ${mmss(f!.DURATION)} · nothing to fix`, state: 'done' }
    : st.fixes && st.fixes.length && issues.length ? { key: 'check', title: issues.length === 1 ? '1 thing to fix' : `${issues.length} things to fix`, sub: 'Press to go to the next one', state: 'fix' }
    : { key: 'check', title: 'Check story', sub: st.settings.checked || localStorage.getItem(checkKey()) ? 'You changed it · check again' : 'Find mistakes before the voices', state: 'ready' };
  // 2 · add voices
  const ok1 = s1.state === 'done', skipped = skipVoices === st.id;
  let s2: Step;
  if (run && j!.kind === 'voice') s2 = { key: 'voice', title: 'Adding voices', sub: `${Math.min(j!.done + 1, j!.total)} of ${j!.total}`, state: 'busy', pct: j!.total ? j!.done / j!.total : 0 };
  else if (!ok1) s2 = { key: 'voice', title: 'Add voices', sub: 'Check the story first', state: 'locked' };
  else if (!need) s2 = { key: 'voice', title: 'Voices done', sub: `All ${lines} ${lines === 1 ? 'line' : 'lines'} can be heard`, state: 'done' };
  else if (skipped) s2 = { key: 'voice', title: 'No voices', sub: 'Captions, music and sound only', state: 'done' };
  else if (!st.voiceStudio || !st.voices.length) s2 = { key: 'voice', title: 'Skip voices', sub: !st.voiceStudio ? 'Voice Studio is closed · open it for voices' : 'No saved voice yet · open Voice Studio', state: 'ready' };
  else s2 = { key: 'voice', title: 'Add voices', sub: (j && j.error) || `${need} ${need === 1 ? 'line needs' : 'lines need'} a voice`, state: 'ready' };
  // 3 · make the video
  const ok2 = s2.state === 'done', r = f && resultNow(f), made = !!(r && f && r.sig === sigOf(f));
  let s3: Step;
  if (run && j!.kind !== 'voice') s3 = { key: 'film', title: 'Making video', sub: `${j!.note || 'Working'} · ${Math.round((j!.total ? j!.done / j!.total : 0) * 100)}%`, state: 'busy', pct: j!.total ? j!.done / j!.total : 0 };
  else if (!ok2) s3 = { key: 'film', title: short ? 'Make the Short' : 'Make video', sub: s2.state === 'busy' ? 'Waiting for the voices' : 'Add voices first', state: 'locked' };
  else if (made) s3 = { key: 'film', title: short ? 'Watch the Short' : 'Watch video', sub: 'Saved in ORGANIZED › ' + f.title, state: 'done' };
  else s3 = { key: 'film', title: short ? 'Make the Short' : 'Make video', sub: (j && j.error) || (short && f!.DURATION > 180 ? `${mmss(f!.DURATION)} is too long: 3:00 is the limit` : `${mmss(f!.DURATION)} long · with thumbnail and subtitles`), state: 'ready' };
  return [s1, s2, s3];
}
export async function runStep(key: StepKey) {
  const all = steps(), s = all.find(x => x.key === key)!; if (s.state === 'locked' || s.state === 'busy' || (st.job && st.job.running)) return;
  if (key === 'check') {
    const issues = problems();
    if (!issues.length) { st.settings.checked = fingerprint(st.text); localStorage.setItem(checkKey(), Story.hash(st.text)); st.fixes = []; fixTurn = 0; await save(); return changed(); }
    st.fixes = issues; const p = issues[fixTurn++ % issues.length]; changed(); setTimeout(() => showRow(p.row), 30); return;
  }
  if (key === 'voice') {
    if (s.state === 'done') return;
    if (s.title === 'Skip voices') { skipVoices = st.id || ''; return changed(); }
    await save(); await refresh(); if (!st.voices.length) return changed();
    plan(); const lines = (st.film?.lines || []).filter(L => L.voice && !L.voiced).map(L => ({ key: L.key, voice: L.voice, dev: L.dev }));
    if (!lines.length) return changed(); pause(); await api('/api/voice', { id: st.id, lines }); poll(); return;
  }
  const f = st.film; if (!f) return; await save();
  if (s.state === 'done') { const r = resultNow(f); if (r) api('/api/reveal', { path: r.video, play: true }); return; }
  pause(); await api('/api/render', { id: st.id, film: { ...f, sig: sigOf(f) } }); poll();
}
export async function go() {
  const g = goState(); if (g.busy || g.off || !g.act) return;
  await save();
  if (g.act === 'voice') {
    await refresh(); if (!st.voices.length) return changed();
    plan();
    const lines = (st.film?.lines || []).filter(L => L.voice && !L.voiced).map(L => ({ key: L.key, voice: L.voice, dev: L.dev }));
    if (!lines.length) return;
    pause(); await api('/api/voice', { id: st.id, lines }); poll();
  } else if (g.act === 'film') {
    const f = st.film; if (!f) return;
    pause(); await api('/api/render', { id: st.id, film: { ...f, sig: sigOf(f) } }); poll();
  } else {
    const r = st.film && resultNow(st.film); if (r) api('/api/reveal', { path: r.video, play: true });
  }
}
let pollTimer = 0;
// asks how the job is going until it is over, then takes in what it made
function poll(): Promise<void> {
  clearTimeout(pollTimer);
  return api<Job>('/api/job').then(j => {
    st.job = j;
    if (j.running) pollTimer = window.setTimeout(poll, 350);
    else {
      if (j.kind === 'voice' && j.result) { st.durs = j.result.durs; if (st.redo) { delete st.buffers[st.redo]; st.redo = null; } plan(); }
      if (j.kind === 'render' && j.result && j.id === st.id) { if (j.result.short) st.resultShort = j.result; else st.result = j.result; }
    }
    changed();
  });
}
/** Records one line again. Settles when the server has said the job is under way. */
export async function newTake(L: FilmLine) {
  st.redo = L.key;
  await save(); await api('/api/voice', { id: st.id, lines: [{ key: L.key, voice: L.voice, dev: L.dev, redo: true }] }); await poll();
}

// ---------------- playing ----------------
let clock0 = 0, raf = 0;
// what the last draw left on the page, so a frame only writes what is different
const shown = { clock: '', glow: '', row: -1, playing: false };
/** Shows the moment st.t: called on every frame while playing, so it writes to the page directly. */
export function draw() {
  const f = st.film; if (!f) return;
  const t = st.t, root = document.documentElement;
  if (st.ready) filmPage()?.seek(t);
  if (dom.ring) dom.ring.style.strokeDasharray = `${Math.min(100, t / f.DURATION * 100)} 100`;
  const clock = `${mmss(t)} <i>/ ${mmss(f.DURATION)}</i>`;
  if (dom.clock && clock !== shown.clock) dom.clock.innerHTML = shown.clock = clock;
  let si = 0; f.scenes.forEach((sc, i) => { if (t >= sc.s0) si = i; });
  const sc = f.scenes[si], glow = sc ? sceneGlow(sc) : shown.glow;
  if (glow !== shown.glow) root.style.setProperty('--glow', shown.glow = glow);
  if (dom.head) dom.head.style.left = xAtTime(t) + 'px';
  let cur = -1; f.lines.forEach(L => { if (t >= L.a - .06 && t < L.b + .3) cur = L.n; });
  const lit = sc && t < f.endStart ? si : -1, row = cur >= 0 ? f.lines[cur].row : -1;
  // React draws the highlight on the line and the scene, so it only hears about it when one of them changes
  const moved = cur !== st.line || lit !== st.scene;
  st.line = cur; st.scene = lit;
  if (row !== shown.row || st.playing !== shown.playing) { shown.row = row; shown.playing = st.playing; follow(); }
  const beat = st.playing && f.venv ? (f.venv[Math.floor(t * 30)] || 0) / 99 : 0;
  root.style.setProperty('--beat', beat.toFixed(2));
  if (moved) changed();
}
/** While playing, keeps the line being spoken in view in the diary. */
export function follow() {
  const box = dom.text, row = st.film?.lines[st.line]?.row, ln = row == null ? null : dom.paper?.children[row];
  if (!st.playing || !box || !(ln instanceof HTMLElement)) return;
  const top = ln.offsetTop, vis = box.clientHeight;
  if (top < box.scrollTop + 20 || top > box.scrollTop + vis - 90) box.scrollTop = Math.max(0, top - vis / 3);
}
export function seek(t: number) {
  const f = st.film; if (!f) return;
  st.t = Math.min(Math.max(0, t), f.DURATION);
  if (st.playing) { stopSound(); clock0 = performance.now() - st.t * 1000; startSound(st.t); }
  draw();
}
function tick() {
  const f = st.film; if (!st.playing || !f) return;
  st.t = filmTime();
  if (st.t >= f.DURATION) {
    // the sample story of a first run goes round and round; a real story stops at its end
    if (st.sample) { st.t = 0; clock0 = performance.now(); stopSound(); startSound(0); } else { st.t = f.DURATION; pause(); return; }
  }
  draw(); raf = requestAnimationFrame(tick);
}
export function play() {
  const f = st.film; if (st.playing || !f || !f.lines.length) return;
  if (st.t >= f.DURATION - .05) st.t = 0;
  st.playing = true; clock0 = performance.now() - st.t * 1000; startSound(st.t); raf = requestAnimationFrame(tick); changed();
}
export function pause() { if (!st.playing) return; st.playing = false; cancelAnimationFrame(raf); stopSound(); draw(); changed(); }
/** A click on the stage, or the space bar. Taking over like this also ends the sample's endless round. */
export function toggle() { st.sample = false; if (st.playing) pause(); else play(); }

// ---------------- wide film or tall Short ----------------
export function flipShape() { if (!st.film) return; st.settings.format = st.film.format === 'short' ? 'long' : 'short'; plan(); save(); }

// ---------------- a song under the story ----------------
function setMusic(name: string | null) {
  st.music = name;
  if (st.musicEl) { st.musicEl.pause(); st.musicEl = null; }
  // the time on the end makes the browser fetch the new song, not one it remembers under the same name
  if (name) { st.musicEl = new Audio(`/projects/${st.id}/${name}?${Date.now()}`); st.musicEl.loop = true; }
  changed();
}
/** Gives the story a song, or with null takes its song away. */
export async function sendSong(file: File | null) {
  await save();
  const r: { music: string | null; error?: string } = await fetch(`/api/music?id=${st.id}&name=${encodeURIComponent(file ? file.name : 'x.mp3')}`, { method: 'POST', body: file || '' }).then(r => r.json());
  if (!r.error) setMusic(r.music);
}

// ---------------- stories ----------------
function refreshPages() { return api<StateReply>('/api/state').then(s => { st.projects = s.projects; changed(); }); }
function show(p: StoryFile) {
  pause();
  const s = p.settings || {};
  st.id = p.id; st.text = p.text; st.settings = { ...s, cast: s.cast || {}, narrator: s.narrator || {} };
  st.durs = p.durs || {}; st.buffers = {}; st.result = p.result || null; st.resultShort = p.resultShort || null; st.t = 0;
  if (dom.text) dom.text.scrollTop = 0;
  plan(); setMusic(p.music || null);
}
function open(id: string) { return api<StoryFile>('/api/project?id=' + encodeURIComponent(id)).then(show); }
function fresh(body: string) {
  show({ id: null, text: body });
  return save().then(refreshPages).then(() => { const box = dom.text; if (box) { box.focus(); box.selectionStart = box.selectionEnd = box.value.length; } });
}
export function openStory(id: string) { if (id !== st.id) save().then(() => open(id)); }
export function newStory() { save().then(() => fresh('# Nayi Kahani\n[terrace, evening]\n')); }
/** A new story that starts as a copy of some text (the example). */
export function newStoryFrom(text: string) { save().then(() => fresh(text)); }
// deletes the story's text and voices; finished videos stay where they are
/** Deletes any story from the list: the open one hands over to the next, another one simply goes. */
export async function deleteStory(id: string) { if (id === st.id) return removeStory(id); await api('/api/delete', { id }); await refresh(); changed(); }
/** Puts a line from the guide into the story, after the line the caret is on. */
export function insertLine(line: string) { insertAtLineEnd('\n' + line); }
export async function removeStory(id: string) {
  pause(); clearTimeout(saveTimer); await api('/api/delete', { id }); st.id = null; await refresh();
  const mine = ownStories();
  if (mine.length) open(mine[0].id); else { st.sample = true; fresh(SAMPLE); }
}
/** Asks the server what it has: voices, stories, and any job under way. It does not redraw by itself. */
export function refresh() { return api<StateReply>('/api/state').then(s => { st.voices = s.voices; st.voiceStudio = s.voiceStudio; st.projects = s.projects; st.job = s.job; }); }

// ---------------- start ----------------
/** The film page says it is ready in two ways (a message from its last script, and the frame's load): whichever comes
    first counts. It is only asked for a film after one of them: its drawing code arrives script by script, and the
    first of those scripts alone cannot draw a place yet. */
export function stageReady() {
  const page = filmPage(); if (st.ready || !page) return;
  st.ready = true;
  if (st.film) { page.loadFilm(st.film); draw(); if (st.sample) play(); }
}
/** Called once, when the engine scripts are in and before the stage's frame exists, so that the film page's
    "ready" cannot be missed: listens to the window and opens the first story. */
export function start() {
  addEventListener('message', (e: MessageEvent) => { if (e.data && e.data.stage === 'ready') stageReady(); });
  // the playhead is placed by measuring, so place it again when the window changes
  addEventListener('resize', draw);
  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && document.activeElement !== dom.text && !(e.target instanceof Element && e.target.closest('button'))) { e.preventDefault(); toggle(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  // Voice Studio may be opened after this page: look again when the window gets attention
  addEventListener('focus', () => refresh().then(() => { if (st.film && !st.job?.running) changed(); }));
  refresh().then(() => {
    const mine = ownStories();
    if (mine.length) return open(mine[0].id);
    // a first run: show the sample story and let it play, with the caret out of the way
    st.sample = true; return fresh(SAMPLE).then(() => dom.text?.blur());
  }).then(() => { if (st.job?.running) poll(); if (st.sample && st.ready) play(); });
}

// a handle for looking inside from the browser's console, and for the screenshot tool (it calls window.seek)
declare global {
  interface Window {
    studio: { st: Studio; seek: typeof seek; play: typeof play; pause: typeof pause; plan: typeof plan; refresh: typeof refresh; goState: typeof goState };
    seek: typeof seek;
    webkitAudioContext?: typeof AudioContext;
  }
}
window.studio = { st, seek, play, pause, plan, refresh, goState };
window.seek = seek;

// This file holds the page's one state, so it cannot be swapped under a running page: start again instead.
if (import.meta.hot) import.meta.hot.accept(() => location.reload());

// For scripted runs and checks (a batch of stories, a test): open a story, press a step, read where the steps stand.
(window as unknown as { scriptly?: unknown }).scriptly = {
  openStory, runStep,
  id: () => st.id,
  steps: () => steps().map(s => ({ key: s.key, title: s.title, sub: s.sub, state: s.state })),
  problems: () => problems().map(p => ({ row: p.row, why: (p as unknown as { why?: string; msg?: string }).why ?? (p as unknown as { msg?: string }).msg ?? '' })),
};
