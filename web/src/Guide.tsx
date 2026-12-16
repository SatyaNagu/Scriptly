import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { lineFor, picOf, picsSeen, subscribePicker, type Look } from './library';
import { addCharacter, insertLine, pickedAir, st } from './studio';
import { wordTiles } from './words';

// The guide, inside the studio: every word it understands, found by searching in any words, each with how it is written.
// Pressing "Use" puts it straight into the story at the caret, so the guide is also a way of writing.
interface Item { name: string; write: string; also: string; note?: string; pic?: { kind: 'place' | 'thing' | 'who'; key: string; look?: Look }; use: () => void }
interface Section { key: string; title: string; items: Item[] }
type Lib = { places: Record<string, { key: string; name: string; words: string[]; mine?: boolean }>; things: Record<string, { key: string; name: string; words: string[]; wear?: string; ground?: boolean; mine?: boolean }>;
  FEELINGS: Record<string, string[]>; MOODS: Record<string, string[]>; GARMENTS: Record<string, string[]>; RIDE: Record<string, unknown>;
  TYPES: { key: string; name: string; words: string[]; names: string[]; kind: Record<string, unknown>; f?: boolean }[]; lookFor: (k: object, i: number) => Look };
const ascii = (w: string) => /^[\x20-\x7E]+$/.test(w);
const list = (ws: string[]) => [...new Set(ws.filter(ascii))].join(', ');
const who = () => st.story?.cast.find(n => !(Story.kindOf(n) as unknown as { animal?: string }).animal) || 'Riya';

function build(): Section[] {
  const L = Story as unknown as Lib, me = who();
  const line = (w: string) => () => insertLine(w);
  const LINES: [string, string, string][] = [
    ['A place', '[bus stop, rain, evening]', 'Starts a new scene there, with its light and weather.'], ['The storyteller', 'Us din baarish bahut tez thi.', 'A line with no name is spoken by the storyteller.'],
    ['Someone speaks', `${me}: Kahan ho?`, 'A name, a colon, then the words.'], ['A text message', `${me} (text): Kahan ho?`, 'Shown on a phone screen.'], ['Game chat', `${me} (game): Ek aur round?`, 'Shown over a mobile game, the room dimmed behind.'],
    ['A journey', 'Journey: Delhi to Jaipur, 800 km', 'A map: the route draws itself, the ride travels it, the km count up.'],
    ['Does something', `${me} hugs Aman`, 'A name and an action. One action per line.'], ['Two at once', 'Riya and Aman walk in', 'Both do it together.'],
    ['Holds or wears', `${me} has an umbrella`, 'Stays in the hand until replaced.'], ['Which hand', `${me} has chai in her left hand`, 'Left or right hand.'],
    ['A feeling', `${me} is happy`, 'Shows until another feeling replaces it.'], ['A card', '== 3 saal baad ==', 'A title card between scenes.'],
    ['Your own caption', `${me}: Main Riya. | I am Riya.`, 'After |, the words shown on screen.'], ['A sound in a line', `${me}: [laughter] Aa jao!`, 'The voice laughs.'],
    ['The cast', 'Cast: Riya (girl), Aman (boy)', 'Under the title: sets faces, clothes and voices.'],
  ];
  const tiles = wordTiles();
  const thingWrite = (t: Lib['things'][string]) => { const w = t.words.find(ascii) || t.key; return L.RIDE && L.RIDE[t.key] ? `${me} rides the ${w}` : t.wear ? `${me} wears ${w}` : `${me} has ${w}`; };
  return [
    { key: 'lines', title: 'Kinds of line', items: LINES.map(([n, w, note]) => ({ name: n, write: w, also: '', note, use: line(w) })) },
    { key: 'acts', title: 'Actions', items: tiles.filter(t => !t.air && t.line.startsWith('{who}')).map(t => { const w = lineFor(t.line, me); return { name: t.label, write: w, also: list(t.also), use: line(w) }; }) },
    { key: 'feel', title: 'Feelings', items: Object.entries(L.FEELINGS).map(([k, ws]) => { const word = k === 'love' ? 'in love' : k === 'normal' ? 'calm' : (ws.find(ascii) || k); return { name: k === 'normal' ? 'calm' : k, write: `${me} is ${word}`, also: list(ws), use: line(`${me} is ${word}`) }; }) },
    { key: 'who', title: 'People & animals', items: L.TYPES.map(T => { const k = Object.assign({ female: T.f ?? false, elder: false, grand: false, kid: false, role: null }, T.kind) as Record<string, unknown>;
      const look = (k.animal ? { animal: k.animal } : L.lookFor(k, 0)) as Look; return { name: T.name, write: `${T.names[0]} (${T.words[0]})`, also: list(T.words.slice(1)), pic: { kind: 'who' as const, key: T.key, look }, use: () => addCharacter(T.names[0], T.words[0]) }; }) },
    { key: 'places', title: 'Places', items: Object.values(L.places).filter(p => !p.mine).sort((a, b) => a.name.localeCompare(b.name)).map(p => { const w = `[${p.words.find(ascii) || p.key}]`; return { name: p.name, write: w, also: list(p.words.slice(1)), pic: { kind: 'place' as const, key: p.key }, use: line(w) }; }) },
    { key: 'things', title: 'Things', items: Object.values(L.things).filter(t => !t.mine).sort((a, b) => a.name.localeCompare(b.name)).map(t => { const w = thingWrite(t); return { name: t.name, write: w, also: list(t.words.slice(1)), pic: { kind: 'thing' as const, key: t.key }, use: line(w) }; }) },
    { key: 'clothes', title: 'Clothes', items: Object.entries(L.GARMENTS).map(([k, ws]) => { const w = `${me} wears a ${ws[0] || k}`; return { name: ws[0] || k, write: w, also: list(ws.slice(1)), use: line(w) }; }) },
    { key: 'air', title: 'Light & weather', items: ['day', 'evening', 'night', 'rain', 'sunrise', 'snow', 'fog', 'storm', 'leaves', 'fireworks', 'petals', 'hearts', 'confetti', 'crowd', 'flashback', 'dream', 'fire', 'flood', 'travel'].filter(k => L.MOODS[k]).map(k => ({ name: k, write: `[place, ${k}]`, also: list((L.MOODS[k] || []).filter(w => w !== k)), note: 'Use puts it in the scene the caret is in', use: () => pickedAir(k) })) },
    { key: 'cam', title: 'Camera', items: [['Close up', `Close up on ${me}`], ['Wide shot', 'Wide shot'], ['Two shot', 'Two shot'], ['Slow motion', 'Slow motion'], ['Split screen', 'Split screen']].map(([n, w]) => ({ name: n, write: w, also: '', use: line(w) })) },
  ];
}
function slip(a: string, b: string) { if (Math.abs(a.length - b.length) > 2) return 9; let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[b.length]; }
const hit = (it: Item, q: string) => { const hay = (it.name + ' ' + it.write + ' ' + it.also).toLowerCase(); return q.split(/\s+/).every(w => hay.includes(w) || (w.length >= 4 && hay.split(/[\s,]+/).some(p => slip(w, p) <= 1))); };

function Pic({ p }: { p: NonNullable<Item['pic']> }) {
  useSyncExternalStore(subscribePicker, picsSeen);
  const src = picOf(p.kind, p.key, undefined, p.look);
  return <span className={'gd-pic ' + p.kind}>{src ? <img src={src} alt="" /> : <i />}</span>;
}

// what each section is, said once at its top, and a small drawing for it in the side rail
const ABOUT: Record<string, [string, string]> = {
  lines: ['Every kind of line you can write. One idea per line.', 'M4 5h12M4 10h12M4 15h8'],
  acts: ['What people do. Write a name, then the action.', 'M10 3l2 5 5 .5-4 3.5 1.3 5L10 14.5 5.7 17 7 12 3 8.5 8 8z'],
  feel: ['How someone feels. It stays on their face until it changes.', 'M10 17s-6-3.6-6-8a3.5 3.5 0 016-2.4A3.5 3.5 0 0116 9c0 4.4-6 8-6 8z'],
  who: ['Who can be in your story. "Use" adds them to the Cast line.', 'M10 9a3 3 0 100-6 3 3 0 000 6zM4 17c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5'],
  places: ['Where a scene happens. Write it in square brackets.', 'M10 17s5-5.2 5-9a5 5 0 00-10 0c0 3.8 5 9 5 9zM10 9.5a1.6 1.6 0 100-3.2 1.6 1.6 0 000 3.2z'],
  things: ['Things to hold, wear, ride or stand beside. Anything named appears.', 'M4 7l6-3 6 3v7l-6 3-6-3zM4 7l6 3 6-3M10 10v7'],
  clothes: ['What people wear, from one scene onwards.', 'M7 3l3 2 3-2 4 3-2 3h-1v8H6V9H5L3 6z'],
  air: ['Light, weather and the air, written after the place.', 'M6 13a3.5 3.5 0 01.4-7 4.5 4.5 0 018.6 1.5A3 3 0 0114 13zM7 16l-1 2M11 16l-1 2M15 16l-1 2'],
  cam: ['How the camera sees the next moment.', 'M3 7h10v8H3zM13 10l4-2.5v7L13 12'],
};
export function Guide({ close }: { close: () => void }) {
  const sections = useMemo(build, [st.story?.cast.join()]);
  const [tab, setTab] = useState('lines'), [q, setQ] = useState(''), [added, setAdded] = useState<{ w: string; n: number } | null>(null), search = useRef<HTMLInputElement>(null), body = useRef<HTMLDivElement>(null);
  useEffect(() => { setTimeout(() => search.current?.focus(), 0); const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [close]);
  useEffect(() => { body.current?.scrollTo(0, 0); }, [tab, q]);
  const query = q.trim().toLowerCase();
  // searching looks through every section at once; otherwise one section is shown
  const shown = query ? sections.map(s => ({ ...s, items: s.items.filter(it => hit(it, query)) })).filter(s => s.items.length) : sections.filter(s => s.key === tab);
  const total = sections.reduce((a, s) => a + s.items.length, 0), found = shown.reduce((a, s) => a + s.items.length, 0);
  const use = (it: Item) => { it.use(); setAdded(a => ({ w: it.write, n: (a?.n || 0) + 1 })); };
  useEffect(() => { if (!added) return; const t = setTimeout(() => setAdded(null), 2600); return () => clearTimeout(t); }, [added]);
  return createPortal(
    <div className="gd-veil" onPointerDown={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="gd-box" role="dialog" aria-modal="true" aria-label="Guide: every word the studio understands">
        <nav className="gd-rail">
          <div className="gd-brand"><b>Guide</b><span>{total} words the studio understands</span></div>
          {sections.map(s => <button key={s.key} type="button" className={!query && tab === s.key ? 'on' : ''} onClick={() => { setQ(''); setTab(s.key); }}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d={ABOUT[s.key]?.[1] || ''} /></svg><span>{s.title}</span><em>{s.items.length}</em></button>)}
          <p className="gd-railtip">Press <kbd>Use</kbd> and the line is written into your story where the cursor is.</p>
        </nav>
        <section className="gd-main">
          <header className="gd-top">
            <label className="gd-find"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.5" /><path d="M13.2 13.2L17 17" /></svg>
              <input ref={search} value={q} onChange={e => setQ(e.target.value)} placeholder="Search in any words: hug, baarish, maa, elephant, saree, gaming…" /></label>
            <button type="button" className="gd-back" onClick={close}>Back to my story</button>
          </header>
          <div className="gd-scroll" ref={body}>
            {!query && shown[0] && <p className="gd-about">{ABOUT[shown[0].key]?.[0]}</p>}
            {query && <p className="gd-about">{found ? `${found} found for “${q.trim()}”` : ''}</p>}
            {shown.map(s => (
              <div key={s.key} className="gd-sec">
                {query && <h3>{s.title}</h3>}
                <div className={'gd-grid' + (s.key === 'places' ? ' wide' : '') + (s.items.some(i => i.pic) ? '' : ' plain')}>{s.items.map((it, i) => (
                  <article className="gd-card" key={s.key + i}>
                    {it.pic && <Pic p={it.pic} />}
                    <div className="gd-text"><b>{it.name}</b>{it.also && <small>also: {it.also}</small>}{it.note && <small className="gd-note">{it.note}</small>}</div>
                    <div className="gd-foot"><code>{it.write}</code><button type="button" className="gd-use" onClick={() => use(it)}>Use</button></div>
                  </article>))}
                </div>
              </div>))}
            {!shown.length && <p className="gd-none">Nothing called “{q}” yet. Try another word, or add your own picture from a picker.</p>}
          </div>
          {added && <div className="gd-toast" key={added.n}><span>Added to your story</span><code>{added.w}</code></div>}
        </section>
      </div>
    </div>, document.body);
}
