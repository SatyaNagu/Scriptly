// Suggestions while writing, as a code editor gives them: what fits where the caret is, worked out from the line so far.
//   "[sam"            -> places (any of their words: samundar finds the beach)
//   "[beach, ra"      -> light and weather
//   "Ri"              -> people in the story, the camera, the cast line
//   "Riya gale"       -> what Riya can do (any way of saying it: gale finds hugs)
//   "Riya has gui"    -> things;  "Riya wears sa" -> clothes;  "Riya is gus" -> feelings
//   "Cast: Meera (do" -> types of people
import { st } from './studio';
import { wordTiles } from './words';

export interface Item { label: string; insert: string; hint: string; kind: string; chain?: boolean; back?: number }
export interface Offer { from: number; to: number; items: Item[] }

const S = () => Story as unknown as { places: Record<string, { key: string; name: string; words: string[]; mine?: boolean }>; things: Record<string, { key: string; name: string; words: string[]; wear?: string; ground?: boolean }>;
  FEELINGS: Record<string, string[]>; MOODS: Record<string, string[]>; GARMENTS: Record<string, string[]>; TYPES: { key: string; name: string; words: string[]; names: string[] }[] };
const ascii = (w: string) => /^[\x20-\x7E]+$/.test(w);

function slip(a: string, b: string) { if (Math.abs(a.length - b.length) > 2) return 9; let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[b.length]; }
/** How well a typed piece fits one of the words: 3 = the word starts with it, 2 = a later word in it does, 1 = it is inside, 0.5 = a small slip. */
function fit(typed: string, word: string) {
  if (!typed) return 3; if (word.startsWith(typed)) return 3; if (word.split(/\s+/).some(p => p.startsWith(typed))) return 2; if (typed.length >= 3 && word.includes(typed)) return 1;
  if (typed.length >= 4 && word.split(/\s+/).some(p => slip(typed, p.slice(0, typed.length + 1)) <= 1)) return .5; return 0; }
/** The best fit among an entry's words, and which word gave it (shown as the hint when it is not the entry's own name). */
function best(typed: string, words: string[]) { let s = 0, by = ''; for (const w of words) { const f = fit(typed, w.toLowerCase()); if (f > s) { s = f; by = w; } } return { s, by }; }
function rank<T>(typed: string, list: T[], words: (x: T) => string[], make: (x: T, by: string) => Item, n = 8) {
  return list.map(x => ({ x, ...best(typed, words(x)) })).filter(r => r.s > 0).sort((a, b) => b.s - a.s || words(a.x)[0].length - words(b.x)[0].length).slice(0, n).map(r => make(r.x, r.by)); }
const also = (by: string, name: string) => by && by.toLowerCase() !== name.toLowerCase() && !name.toLowerCase().startsWith(by.toLowerCase()) ? by : '';

// ---- the lists
const HOURS = ['day', 'evening', 'night', 'rain', 'sunrise'];
const AIRS = ['travel', 'snow', 'fog', 'storm', 'leaves', 'fireworks', 'petals', 'hearts', 'confetti', 'crowd', 'flashback', 'dream'];
const START: Item[] = [
  { label: 'Cast:', insert: 'Cast: ', hint: 'who is who, under the title', kind: 'cast' },
  { label: 'Journey:', insert: 'Journey: ', hint: 'a map: Delhi to Jaipur, 800 km', kind: 'line' },
  { label: 'Close up on', insert: 'Close up on ', hint: 'camera', kind: 'camera', chain: true },
  { label: 'Wide shot', insert: 'Wide shot', hint: 'camera', kind: 'camera' },
  { label: 'Two shot', insert: 'Two shot', hint: 'camera', kind: 'camera' },
  { label: 'Slow motion', insert: 'Slow motion', hint: 'the next moment plays slowly', kind: 'camera' },
  { label: 'Split screen', insert: 'Split screen', hint: 'a phone call, side by side', kind: 'camera' },
];
const VERBS: Item[] = [
  { label: 'has …', insert: 'has ', hint: 'something in the hand', kind: 'holds', chain: true },
  { label: 'wears …', insert: 'wears ', hint: 'clothes, glasses, jewellery', kind: 'wears', chain: true },
  { label: 'is …', insert: 'is ', hint: 'a feeling', kind: 'feels', chain: true },
  { label: '(text):', insert: '(text): ', hint: 'a text message on a phone', kind: 'line' },
  { label: '(game):', insert: '(game): ', hint: 'chat inside a mobile game', kind: 'line' },
  { label: ':', insert: ': ', hint: 'says something', kind: 'line', back: 1 },
];
function people() { const s = st.story; return s ? [...new Set([...s.castList.map(c => c.name), ...s.cast])] : []; }
function other(me: string) { const c = people().filter(n => n.toLowerCase() !== me.toLowerCase()); return c[c.length - 1] || (me === 'Aman' ? 'Riya' : 'Aman'); }

/** What to offer at this caret. null when nothing fits (the list stays shut). `open` asks for the list even with nothing typed yet. */
export function offer(text: string, caret: number, open = false): Offer | null {
  const lineStart = text.lastIndexOf('\n', caret - 1) + 1, before = text.slice(lineStart, caret);
  const after = text.slice(caret, text.indexOf('\n', caret) < 0 ? text.length : text.indexOf('\n', caret));
  const L = S();
  let m: RegExpMatchArray | null;

  // just after a finished tag: "[beach], ra" carries on inside it, and becomes "[beach, rain]"
  if ((m = before.match(/^(\s*\[([^\]]*))\]\s*,\s*([a-z]*)$/i))) {
    const typed = m[3].toLowerCase(), used = m[2].toLowerCase(), at = lineStart + m[1].length;
    const items = rank(typed, [...HOURS, ...AIRS].filter(w => !used.includes(w)), w => [w, ...(L.MOODS[w] || []).filter(ascii)], (w, by) => ({ label: w, insert: ', ' + w + ']', hint: also(by, w) || (HOURS.includes(w) ? 'light' : 'weather'), kind: 'air' }));
    return items.length ? { from: at, to: caret, items } : null;
  }
  // inside a [place, light] tag
  if ((m = before.match(/^\s*\[([^\]]*)$/))) {
    const inner = m[1], comma = inner.lastIndexOf(','), part = inner.slice(comma + 1).replace(/^\s+/, ''), from = caret - part.length, typed = part.toLowerCase();
    if (!typed && !open && comma >= 0 && !/\s$/.test(inner)) return null;
    const close = after.trimStart().startsWith(']') ? '' : ']';
    if (comma < 0) {
      const items = rank(typed, Object.values(L.places), p => [p.name, ...p.words.filter(ascii)], (p, by) => ({ label: p.name, insert: (p.words.find(ascii) || p.key) + close, hint: also(by, p.name) || 'place', kind: 'place' }));
      return items.length ? { from, to: caret, items } : null;
    }
    const used = inner.toLowerCase();
    const items = rank(typed, [...HOURS, ...AIRS].filter(w => !used.includes(w)), w => [w, ...(L.MOODS[w] || []).filter(ascii)], (w, by) => ({ label: w, insert: w, hint: also(by, w) || (HOURS.includes(w) ? 'light' : 'weather'), kind: 'air' }));
    return items.length ? { from, to: caret, items } : null;
  }
  // the cast line: a type inside the brackets
  if (/^\s*(?:the\s+)?(?:main\s+)?(?:cast|characters?|kirdaar|kirdar)\s*[:：]/i.test(before) && (m = before.match(/\(([^)]*)$/))) {
    const typed = m[1].toLowerCase();
    const items = rank(typed, L.TYPES, t => [t.words[0], t.name.toLowerCase(), ...t.words], (t, by) => ({ label: t.words[0], insert: t.words[0] + (after.startsWith(')') ? '' : ')'), hint: also(by, t.words[0]) || t.name, kind: 'type' }));
    return items.length ? { from: caret - m[1].length, to: caret, items } : null;
  }
  if (/^\s*(#|==|\|)/.test(before) || /[:：]/.test(before.replace(/\([^)]*\)/g, ''))) return null;     // the title, a card, or someone speaking: free writing
  const cast = people();

  // the first word of a line: a person, the camera, the cast line
  if ((m = before.match(/^\s*([A-Za-z][\w.]*)$/)) || (open && /^\s*$/.test(before))) {
    const typed = (m ? m[1] : '').toLowerCase(), from = caret - (m ? m[1].length : 0);
    if (!typed && !open) return null;
    const names: Item[] = cast.map(n => ({ label: n, insert: n + ' ', hint: 'does something, or says something', kind: 'person', chain: true }));
    const items = [...names, ...START.filter(i => i.kind !== 'cast' || !st.story || st.story.castRow < 0)].map(i => ({ i, f: fit(typed, i.label.toLowerCase()) })).filter(r => r.f >= 2 || (r.f > 0 && r.i.kind === 'person')).sort((a, b) => b.f - a.f).map(r => r.i).slice(0, 8);
    // a person's name typed in full needs no list
    if (items.length === 1 && items[0].label.toLowerCase() === typed) return null;
    return items.length ? { from, to: caret, items } : null;
  }
  // "Close up on R" -> a person
  if ((m = before.match(/^\s*close\s*up\s+on\s+(\w*)$/i))) {
    const typed = m[1].toLowerCase(); const items = cast.filter(n => fit(typed, n.toLowerCase()) >= 2).map(n => ({ label: n, insert: n, hint: 'camera on them', kind: 'person' }));
    return items.length && !(items.length === 1 && items[0].label.toLowerCase() === typed) ? { from: caret - m[1].length, to: caret, items } : null;
  }
  // after a person's name
  if (!(m = before.match(/^\s*([A-Za-z][\w.]*)\s+(.*)$/))) return null;
  // only after someone's name (in the story, or a common name), so plain storytelling is left alone
  const who = m[1], rest = m[2], known = cast.some(n => n.toLowerCase() === who.toLowerCase()) || L.TYPES.some(t => t.names.some((n: string) => n.toLowerCase() === who.toLowerCase()));
  if (!known) return null;
  const restFrom = caret - rest.length;
  // a thing to hold or wear, a feeling
  let h: RegExpMatchArray | null;
  if ((h = rest.match(/^((?:has|holds|is holding|carries|picks up|takes|brings|buys|gets|gives \w+)\s+(?:an?\s+|the\s+|her\s+|his\s+|some\s+)?)(.*)$/i))) {
    const typed = h[2].toLowerCase();
    const items = rank(typed, Object.values(L.things).filter(t => !t.wear), t => [t.name.toLowerCase(), ...t.words.filter(ascii)], (t, by) => ({ label: t.words.find(ascii) || t.name, insert: t.words.find(ascii) || t.key, hint: also(by, t.words[0]) || (t.ground ? 'stands beside them' : t.name), kind: 'thing' }));
    return items.length ? { from: caret - h[2].length, to: caret, items } : null;
  }
  if ((h = rest.match(/^((?:wears|is wearing|puts on|takes off)\s+(?:an?\s+|the\s+|her\s+|his\s+)?)(.*)$/i))) {
    const typed = h[2].toLowerCase();
    const worn = Object.values(L.things).filter(t => t.wear).map(t => ({ w: t.words.find(ascii) || t.key, ws: [t.name.toLowerCase(), ...t.words.filter(ascii)], hint: t.name }));
    const clothes = Object.entries(L.GARMENTS).map(([k, ws]) => ({ w: ws[0], ws: [k, ...ws.filter(ascii)], hint: 'clothes' }));
    const items = rank(typed, [...clothes, ...worn], x => x.ws, (x, by) => ({ label: x.w, insert: x.w, hint: also(by, x.w) || x.hint, kind: 'wear' }));
    return items.length ? { from: caret - h[2].length, to: caret, items } : null;
  }
  if ((h = rest.match(/^((?:is|looks|feels|gets|becomes)\s+(?:very\s+|so\s+|a bit\s+)?)(\w*)$/i))) {
    const typed = h[2].toLowerCase();
    const items = rank(typed, Object.entries(L.FEELINGS), ([, ws]) => ws.filter(ascii), ([k, ws], by) => { const w = k === 'love' ? 'in love' : k === 'normal' ? 'calm' : ws[0]; return { label: w, insert: w, hint: also(by, w) || 'feeling', kind: 'feel' }; });
    return items.length ? { from: caret - h[2].length, to: caret, items } : null;
  }
  // what they do: the word book's actions, found by any of their words
  const typed = rest.toLowerCase().trimStart(); if (!typed && !open && !cast.some(n => n.toLowerCase() === who.toLowerCase())) return null;
  if (/\s(in|with)\s+(her|his)\s+\w*$/i.test(rest)) {       // "... in her l" -> left hand / right hand
    const part = rest.match(/(\w*)$/)![1].toLowerCase(); const items = ['left hand', 'right hand'].filter(w => w.startsWith(part)).map(w => ({ label: w, insert: w, hint: 'which hand', kind: 'hand' }));
    return items.length ? { from: caret - part.length, to: caret, items } : null;
  }
  const acts = wordTiles().filter(t => !t.air && t.line.startsWith('{who} ')).map(t => ({ t, phrase: t.line.slice(6).replace(/\{other\}/g, other(who)) }));
  const fromActs = rank(typed, acts, a => [a.phrase.toLowerCase(), a.t.label.toLowerCase(), ...a.t.also.map(x => x.toLowerCase())],
    (a, by) => ({ label: a.phrase, insert: a.phrase, hint: also(by, a.phrase) || a.t.group.toLowerCase(), kind: 'act' }), 7);
  const verbs = VERBS.filter(v => fit(typed, v.label.replace(/[^a-z ]/gi, '').trim().toLowerCase()) >= 2 || (!typed && open));
  const items = [...verbs.filter(v => v.label.startsWith(typed.split(' ')[0]) || !typed), ...fromActs].slice(0, 9);
  if (/^(has|wears|is)$/.test(typed)) return null;   // "has" typed in full: the space brings the things
  return items.length ? { from: restFrom, to: caret, items } : null;
}
