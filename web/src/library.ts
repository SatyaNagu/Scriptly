// The picker's side of the studio: which places and things exist, their small pictures, and the owner's own pictures.
// The pictures are drawn by the film page in the stage's frame (it has the drawing code), once each, and kept.
import { dom, st, plan, pickedPlace, pickedThing, pickedWord, pickedAir, addCharacter, subscribe } from './studio';
import { wordTiles, WORD_GROUPS } from './words';

export type PickKind = 'place' | 'thing' | 'word' | 'who';
export interface Picker { kind: PickKind; scene: number | null; x: number; y: number; who: string | null }
export type Look = Record<string, unknown>;
export interface Entry { key: string; name: string; words: string[]; mine: boolean; pic?: string; group: string; wear?: string; ground?: boolean; line?: string; air?: string; look?: Look; names?: string[]; type?: string }

let current: Picker | null = null, lastWho: string | null = null; const listeners = new Set<() => void>();
export const picker = () => current;
export function subscribePicker(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }
const tell = () => listeners.forEach(f => f());
/** Open the picker next to the control that asked for it. `scene` is the scene whose place is being changed, or null for a new one. */
export function openPicker(kind: PickKind, from: HTMLElement, scene: number | null = null) {
  const r = from.getBoundingClientRect();
  const cast = st.story?.cast || [], lastSpoke = st.film?.lines.filter(L => L.who).slice(-1)[0]?.who || null;
  current = { kind, scene, x: r.left + r.width / 2, y: r.top, who: kind !== 'place' && kind !== 'who' ? ((lastWho && cast.includes(lastWho) ? lastWho : null) || lastSpoke || cast[cast.length - 1] || null) : null }; tell();
}
export function closePicker() { if (current) { current = null; tell(); } }
export function setWho(who: string) { lastWho = who; if (current) { current = { ...current, who }; tell(); } }

// ---- groups, so fifty places are easy to look through
const PLACE_GROUPS: [string, string[]][] = [
  ['At home', ['room', 'bedroom', 'kitchen', 'dining', 'balcony', 'terrace', 'hostel', 'bathroom', 'pooja', 'stairs']],
  ['Study and work', ['college', 'classroom', 'school', 'library', 'office', 'hospital', 'clinic', 'police', 'bank', 'court']],
  ['Eat and shop', ['cafe', 'restaurant', 'teastall', 'dhaba', 'market', 'supermarket', 'clothshop', 'mall', 'salon', 'jewellery', 'street', 'square']],
  ['Travel', ['busstop', 'bus', 'train', 'platform', 'metro', 'car', 'auto', 'airport', 'bridge', 'highway', 'hotel']],
  ['Fun and occasions', ['party', 'wedding', 'weddinglawn', 'mela', 'cinema', 'stage', 'gym', 'cricket', 'zoo', 'temple', 'mosque', 'church', 'gurudwara']],
  ['Nature', ['park', 'garden', 'beach', 'mountains', 'lakeside', 'ghat', 'waterfall', 'village', 'fields', 'forest', 'desert', 'snowtown']],
];
export function entries(kind: PickKind): Entry[] {
  if (kind === 'who') {
    const S = Story as unknown as { TYPES: { key: string; name: string; words: string[]; names: string[]; kind: Record<string, unknown>; f?: boolean }[]; lookFor: (k: object, i: number) => Look };
    const here = (st.story?.cast || []).map(n => ({ key: 'cast:' + n, name: n, words: [n.toLowerCase()], mine: false, group: 'In this story', look: st.film?.people[n]?.look as Look | undefined }));
    const types = S.TYPES.map(T => { const k = Object.assign({ female: T.f ?? false, elder: false, grand: false, kid: false, role: null }, T.kind);
      return { key: T.key, name: T.name, words: [T.name.toLowerCase(), ...T.words], mine: false, group: 'Someone new', look: (T.kind as { animal?: string }).animal ? { animal: (T.kind as { animal?: string }).animal } as Look : S.lookFor(k, 0), names: T.names, type: T.words[0] }; });
    return [...here, ...types];
  }
  if (kind === 'word') return wordTiles().map(w => ({ key: w.key, name: w.label, words: [w.label, w.line.replace(/\{\w+\}|[^a-z ]/gi, ' ').trim().toLowerCase(), ...w.also.map(a => a.toLowerCase())], mine: false, group: w.group, line: w.line, air: w.air }));
  if (kind === 'place') {
    const all = Object.values(Story.places) as unknown as (Entry & { pic?: string })[];
    return all.map(p => ({ key: p.key, name: p.name, words: p.words, mine: !!p.mine, pic: p.pic,
      group: p.mine ? 'Your pictures' : (PLACE_GROUPS.find(([, ks]) => ks.includes(p.key)) || ['More'])[0] }));
  }
  const all = Object.values(Story.things) as unknown as (Entry & { wear?: string; ground?: boolean; pic?: string })[];
  return all.map(t => ({ key: t.key, name: t.name, words: t.words, mine: !!t.mine, pic: t.pic, wear: t.wear, ground: t.ground,
    group: t.mine ? 'Your pictures' : t.wear ? 'To wear' : t.ground ? 'Beside them' : 'In the hand' }));
}
// the search forgives small slips, as the story text does: "gitar" finds the guitar
function slip(a: string, b: string) { if (Math.abs(a.length - b.length) > 2) return 9; let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[b.length]; }
export function matches(e: Entry, words: string[]) {
  const all = [e.name.toLowerCase(), ...e.words];
  return words.every(w => all.some(x => x.includes(w)) || (w.length >= 4 && all.some(x => x.split(' ').some(p => slip(w, p) <= (w.length >= 7 ? 2 : 1)))));
}
export const GROUP_ORDER = ['In this story', 'Someone new', 'Your pictures', ...PLACE_GROUPS.map(g => g[0]), 'More', 'In the hand', 'To wear', 'Beside them', ...WORD_GROUPS];

// ---- small pictures, drawn by the film page, one at a time so the page never stalls
const pics = new Map<string, string>(); let queue: string[] = [], busy = false, picsVersion = 0;
/** Changes each time a new small picture is ready, so the tiles know to look again. */
export const picsSeen = () => picsVersion;
type ThumbWindow = Window & { thumbPlace?: (k: string, l?: string) => string | null; thumbThing?: (k: string) => string | null; thumbPerson?: (look: Look) => string | null };
const looks = new Map<string, Look>();
export function picOf(kind: PickKind, key: string, own?: string, look?: Look) {
  if (own) return own; if (kind === 'who') { if (!look) return null; key = key + '~' + String(look.top) + String(look.hair) + String(look.jeans) + ((look.wear as string[]) || []).join('.'); looks.set(kind + ':' + key, look); }
  const id = kind + ':' + key; if (pics.has(id)) return pics.get(id) || null;
  if (!queue.includes(id)) queue.push(id); if (!busy) { busy = true; setTimeout(drain, 0); } return null;
}
function drain() {
  const w = dom.film?.contentWindow as ThumbWindow | null | undefined;
  if (!queue.length || !w || !w.thumbPlace) { busy = false; return; }
  busy = true; const id = queue.shift()!, [kind, key] = id.split(':');
  if (kind === 'who') { try { const svg = w.thumbPerson ? w.thumbPerson(looks.get(id)!) : null; pics.set(id, svg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) : ''); } catch { pics.set(id, ''); } picsVersion++; tell(); setTimeout(drain, 16); return; }
  try { const svg = kind === 'place' ? w.thumbPlace(key, 'day') : w.thumbThing!(key); pics.set(id, svg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) : ''); } catch { pics.set(id, ''); }
  picsVersion++; tell(); setTimeout(drain, 16);
}
export function forgetPics() { pics.clear(); queue = []; }

// ---- choosing
/** The name typed into the cast picker's search that is not a type ("Meera" in "Meera doctor"); set by the picker. */
let whoName = ''; export const setWhoName = (n: string) => { whoName = n; };
/** A name for someone new of this type that the story does not use yet. */
export function suggestName(e: Entry) { const used = (st.story?.cast || []).map(n => n.toLowerCase()), ns = e.names || [e.name];
  return ns.find(n => !used.includes(n.toLowerCase())) || `${ns[0]} ${used.filter(u => u.startsWith(ns[0].toLowerCase())).length + 1}`; }
/** A word book line for this person: {other} is whoever else spoke or acted last, so "Riya hugs Aman" comes out right. */
export function lineFor(line: string, who: string | null) {
  const cast = st.story?.cast || [], me = who || cast[0] || 'Riya';
  const others = (st.film?.lines || []).map(L => L.who).filter((n): n is string => !!n && n !== me);
  const other = others[others.length - 1] || cast.find(n => n !== me) || (me === 'Aman' ? 'Riya' : 'Aman');
  const he = !Story.kindOf(me).female;
  return line.replace(/\{who\}/g, me).replace(/\{other\}/g, other).replace(/\bher\b/g, he ? 'his' : 'her');
}
export function choose(e: Entry) {
  const p = current; if (!p) return;
  if (p.kind === 'who') { if (e.key.startsWith('cast:')) pickedWord(`${e.name} walks in`); else addCharacter(whoName || suggestName(e), e.type || null); whoName = ''; closePicker(); return; }
  if (p.kind === 'word') { if (e.air) { pickedAir(e.air); tell(); return; } pickedWord(lineFor(e.line || '', p.who)); }
  else if (p.kind === 'place') pickedPlace(e.words[0], p.scene);
  else if (p.who) pickedThing(p.who, e.words[0], !!e.wear);
  closePicker();
}

// ---- the owner's own pictures
/** The average colour of a picture, so its scene lights the room around the stage in its own colour. */
async function glowOf(file: File) {
  const url = URL.createObjectURL(file);
  try { const img = new Image(); img.src = url; await img.decode(); const c = document.createElement('canvas'); c.width = 24; c.height = 14;
    const g = c.getContext('2d')!; g.drawImage(img, 0, 0, 24, 14); const d = g.getImageData(0, 0, 24, 14).data; let r = 0, gr = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gr += d[i + 1]; b += d[i + 2]; } const n = d.length / 4, hx = (v: number) => Math.round(v / n).toString(16).padStart(2, '0');
    return '#' + hx(r) + hx(gr) + hx(b);
  } catch { return '#c9a5ff'; } finally { URL.revokeObjectURL(url); }
}
/** Load the list of the owner's pictures again, here and in the film page, then plan the film again. */
export async function reloadLibrary() {
  await new Promise<void>(done => { const s = document.createElement('script'); s.src = '/library/library.js?' + Date.now(); s.onload = s.onerror = () => done(); document.body.appendChild(s); });
  const w = dom.film?.contentWindow; if (w) w.postMessage({ reloadLibrary: Date.now() }, '*');
  setTimeout(() => { plan(); tell(); }, 250);
}
export async function addPicture(kind: PickKind, file: File, name: string, ground: boolean) {
  const q = new URLSearchParams({ kind, file: file.name, name, ground: ground ? '1' : '0' });
  if (kind === 'place') q.set('glow', await glowOf(file));
  const r = await fetch('/api/library?' + q, { method: 'POST', body: file }).then(x => x.json()) as { key?: string; error?: string; words?: string[] };
  if (r.error) throw new Error(r.error);
  // the old list is still registered here; a picture removed and added again must not keep its old words
  await reloadLibrary(); return r;
}
export async function removePicture(kind: PickKind, key: string) {
  await fetch('/api/library-remove', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, key }) });
  if (kind === 'place') delete Story.places[key]; else delete Story.things[key];
  await reloadLibrary();
}
// a new plan may change who is in the story: keep the picker's "who" a real person
subscribe(() => { if (current?.kind === 'thing' && current.who && !(st.story?.cast || []).includes(current.who)) { current = { ...current, who: st.story?.cast[0] || null }; tell(); } });
