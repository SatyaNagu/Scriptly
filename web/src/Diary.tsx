import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Direction, Film, FilmLine, ParsedStory, StoryScene } from './globals';
import { openPicker } from './library';
import { addSpeak, colorOf, deleteStory, dom, draw, edited, follow, mmss, newStory, newTake, openStory, ownStories, play, refs, report, sceneGlow, seek, type Project } from './studio';
import { useLetGo } from './useLetGo';
import { Suggest } from './Suggest';
import { Example } from './Example';
import { Guide } from './Guide';
import { useStudio } from './useStudio';

const tint = (color: string) => ({ '--c': color }) as CSSProperties;
// sound marks such as [laughter] are written in their own colour wherever they stand in a line
const withMarks = (s: string) => s.split(/(\[[a-z-]+\])/gi).map((part, i) => i % 2 ? <span className="fx" key={i}>{part}</span> : part);

type Kind = 'title' | 'cast' | 'place' | 'tell' | 'say' | 'text' | 'act' | 'cam' | 'card' | 'lost' | 'blank';
interface Inked { cls: string; style?: CSSProperties; body: ReactNode; kind: Kind; who?: string | null; tip: string }
// the little picture in the margin for each kind of line, and what it says when pointed at
const ICON: Record<string, ReactNode> = {
  title: <path d="M5,5 h10 M10,5 v11" />, cast: <><circle cx="7" cy="7" r="2.6" /><circle cx="13.5" cy="8" r="2.2" /><path d="M2.5,16 q4.5,-6 9,0 M10.5,15.5 q3.2,-4.4 7,0" /></>,
  place: <><path d="M10,17 q-6,-6.5 -6,-10 a6,6 0 0 1 12,0 q0,3.5 -6,10z" /><circle cx="10" cy="7.2" r="2" /></>, tell: <path d="M4,4 h12 v9 h-7 l-4,3.5 v-3.5 h-1z" />,
  say: <path d="M4,4 h12 v9 h-7 l-4,3.5 v-3.5 h-1z" />, text: <><rect x="6" y="2.5" width="8" height="15" rx="2" /><path d="M9,14.5 h2" /></>,
  act: <path d="M10,2.5 l1.8,5.2 5.2,1.8 -5.2,1.8 -1.8,5.2 -1.8,-5.2 -5.2,-1.8 5.2,-1.8z" />, cam: <><rect x="2.5" y="6" width="10.5" height="8.5" rx="2" /><path d="M13,9 l4.5,-2.5 v7.5 l-4.5,-2.5" /></>,
  card: <><rect x="3" y="5" width="14" height="10" rx="2" /><path d="M6.5,10 h7" /></>, lost: <><circle cx="10" cy="10" r="7" /><path d="M8,8 q0,-2.2 2,-2.2 t2,2 q0,1.3 -2,2 v1.2 M10,13.6 v.4" /></>,
};

// The story's text, row by row, with its colours: the title, the scene tags, who speaks, what someone holds.
// It is drawn under the see-through text box, so it must keep every letter and space of the text exactly as typed.
function ink(text: string, story: ParsedStory, film: Film): Inked[] {
  const sceneRow: Record<number, StoryScene> = {}, holdRow: Record<number, Direction> = {}, lineRow: Record<number, FilmLine> = {};
  story.scenes.forEach(sc => { if (!sc.auto) sceneRow[sc.row] = sc; sc.dirs.forEach(d => { holdRow[d.row] = d; }); });
  film.lines.forEach(L => { lineRow[L.row] = L; });
  const castNames = new Set(story.cast.map(n => n.toLowerCase())), castRows = new Set(story.castList.map(c => c.row).concat(story.castRow >= 0 ? [story.castRow] : []));
  return text.split('\n').map((raw, i): Inked => {
    const scene = sceneRow[i], hold = holdRow[i], line = lineRow[i] as (FilmLine & { msg?: boolean }) | undefined;
    if (raw.trim()[0] === '#') return { cls: 'h1', body: raw, kind: 'title', tip: 'The title' };
    if (castRows.has(i)) return { cls: 'castln', body: raw, kind: 'cast', tip: 'Who is who: sets faces, clothes and voices' };
    const d = hold as unknown as { type?: string; card?: string; who?: string } | undefined;
    if (d && d.card != null) return { cls: 'cardln', body: raw, kind: 'card', tip: 'A card between scenes' };
    if (d && (d as { journey?: unknown }).journey) return { cls: 'cardln', body: raw, kind: 'card', tip: 'A journey on a map: the route draws itself' };
    if (d && d.type === 'cam') return { cls: 'camln', body: raw, kind: 'cam', tip: 'The camera' };
    if (scene) {
      const tag = /\[[^\]]*\]/.exec(raw);
      return { cls: scene.known ? 'tag' : 'tag lost', style: tint(sceneGlow(scene)), kind: 'place', tip: scene.known ? 'A new place starts a new scene' : 'This place is not known: it is shown as a plain room. Try another word, or press + to pick one',
        body: tag ? <>{raw.slice(0, tag.index)}<span>{tag[0]}</span>{raw.slice(tag.index + tag[0].length)}</> : raw };
    }
    if (hold) {
      const name = /^\s*\S+/.exec(raw)?.[0] || '';
      return { cls: 'hold', kind: 'act', who: hold.who, tip: `What ${hold.who} does`, body: <><span className="who" style={tint(colorOf(hold.who))}>{name}</span>{raw.slice(name.length)}</> };
    }
    if (line) {
      const name = (line.who && /^\s*[^:：]+[:：]/.exec(raw)?.[0]) || '', rest = raw.slice(name.length);
      // what follows a "|" is the caption the writer chose for this line
      const bar = rest.indexOf('|'), said = bar < 0 ? rest : rest.slice(0, bar), caption = bar < 0 ? '' : rest.slice(bar);
      const first = raw.trim().split(/\s+/)[0]?.toLowerCase() || '', looksLikeAction = !line.who && castNames.has(first) && /^\s*\S+\s+[a-z]/.test(raw) && !/[.!?।]$/.test(raw.trim());
      return { cls: looksLikeAction ? 'lostln' : '', kind: looksLikeAction ? 'lost' : line.msg ? 'text' : line.who ? 'say' : 'tell', who: line.who,
        tip: looksLikeAction ? `Not understood as something ${raw.trim().split(/\s+/)[0]} does, so the storyteller will read it aloud. Try other words, or press + then "Does something"` : line.msg ? `A text message from ${line.who}` : line.who ? `${line.who} says this` : 'The storyteller says this',
        body: <>{name && <span className="who" style={tint(colorOf(line.who))}>{name}</span>}{withMarks(said)}{caption && <span className="cap">{withMarks(caption)}</span>}</> };
    }
    // an empty row still needs something in it to be a row high
    return { cls: '', body: raw || '\u200B', kind: 'blank', tip: '' };
  });
}

const BIN = (
  <svg viewBox="0 0 20 20"><path d="M5,6 h10 l-1,11 h-8z M3,6 h14 M8,3 h4 v3 M8.5,9 v5 M11.5,9 v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** One story in the list: pressing its name opens it; its bin deletes it, but only when held down for a moment (finished videos stay). */
function StoryRow({ story, open, current }: { story: Project; open: () => void; current: boolean }) {
  const [going, setGoing] = useState(false);
  const timer = useRef(0);
  const stop = () => { clearTimeout(timer.current); setGoing(false); };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className={'sl-row' + (current ? ' on' : '') + (going ? ' going' : '')}>
      <button type="button" className="sl-open" onClick={open}><span>{story.title}</span>{current && <em>open</em>}</button>
      <span className="bin" title="Hold to delete this story" role="button" aria-label={`Hold to delete ${story.title}`}
        onPointerDown={e => { e.stopPropagation(); setGoing(true); timer.current = window.setTimeout(() => { stop(); deleteStory(story.id); }, 950); }}
        onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onClick={e => e.stopPropagation()}>{BIN}<i>Hold</i></span>
    </div>
  );
}

/** Your stories in one chip: it names the story that is open; pressed, it lists the rest, a new one, and the bin for this one (held). */
function StoryMenu() {
  const st = useStudio(), [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null), mine = ownStories(), cur = mine.find(p => p.id === st.id);
  useEffect(() => { if (!open) return; const away = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); }; const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('pointerdown', away, true); addEventListener('keydown', key); return () => { removeEventListener('pointerdown', away, true); removeEventListener('keydown', key); }; }, [open]);
  return (
    <div className="stories" ref={box}>
      <button type="button" className={'story-chip' + (open ? ' on' : '')} onClick={() => setOpen(v => !v)} aria-expanded={open}>
        <span className="sc-label">Story</span><span className="sc-name">{cur ? cur.title : 'Untitled'}</span><span className="sc-count">{mine.length}</span>
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3,4.5 l3,3 3,-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
      </button>
      {open && (
        <div className="story-list" role="menu">
          <button type="button" className="sl-new" onClick={() => { setOpen(false); newStory(); }}><b>+</b> A new story</button>
          <div className="sl-rows">{mine.map(p => <StoryRow key={p.id} story={p} current={p.id === st.id} open={() => { setOpen(false); openStory(p.id); }} />)}</div>
          <p className="sl-hint">Hold a bin to delete that story. Finished videos stay.</p>
        </div>)}
    </div>);
}

/** The + at the line you are on: what can come next, each with a sample of how it is written. "/" at the start of a line opens it too. */
const ADD: { k: string; t: string; eg: string; run: (el: HTMLElement) => void }[] = [
  { k: 'place', t: 'A new place', eg: '[park, evening]', run: el => openPicker('place', el, null) },
  { k: 'say', t: 'Someone speaks', eg: 'Riya: Kahan ho?', run: () => addSpeak() },
  { k: 'act', t: 'Does something', eg: 'Riya hugs Aman', run: el => openPicker('word', el) },
  { k: 'text', t: 'Holds or wears', eg: 'Riya has chai', run: el => openPicker('thing', el) },
  { k: 'cast', t: 'A new person', eg: 'Meera (doctor)', run: el => openPicker('who', el) },
];
function AddMenu({ top, close }: { top: number; close: () => void }) {
  const box = useRef<HTMLDivElement>(null), [at, setAt] = useState(top);
  // near the bottom of the page there is no room under the line: the tiles open above it instead, never cut off
  useLayoutEffect(() => { const el = box.current, page = el?.offsetParent as HTMLElement | null; if (!el || !page) return;
    const h = el.offsetHeight, room = page.clientHeight - 8; setAt(top + h > room ? Math.max(8, top - h - 46) : top); }, [top]);
  useEffect(() => { const away = (e: PointerEvent) => { const t = e.target as Element; if (box.current && !box.current.contains(t) && !t.closest('.add-at')) close(); }; const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    addEventListener('pointerdown', away, true); addEventListener('keydown', key); return () => { removeEventListener('pointerdown', away, true); removeEventListener('keydown', key); }; }, [close]);
  return (
    <div className="add-menu" ref={box} style={{ top: at }} role="menu" data-opens-picker>
      {ADD.map(a => <button key={a.k} type="button" className={'add-tile k-' + a.k} data-opens-picker onClick={e => { const el = e.currentTarget; a.run(el); close(); }}>
        <svg viewBox="0 0 20 20" aria-hidden="true">{ICON[a.k]}</svg><b>{a.t}</b><code>{a.eg}</code></button>)}
    </div>);
}

/** The diary: where the story is written. */
export function Diary() {
  const st = useStudio();
  const { film, story, text } = st;
  const gutter = useRef<HTMLDivElement>(null), retake = useRef<HTMLButtonElement>(null);

  const rows = useMemo(() => (film && story ? ink(text, story, film) : []), [text, story, film]);
  const lineNow = film?.lines[st.line];

  // The text box is see-through: what is read is the paper under it, the same text with colours. The two must lie
  // exactly on each other, so the paper is given the room the box's scrollbar takes and is moved as the box scrolls.
  const lay = () => {
    const box = dom.text, paper = dom.paper;
    if (!box || !paper || !gutter.current) return;
    paper.style.paddingRight = (18 + box.offsetWidth - box.clientWidth) + 'px';
    paper.style.transform = gutter.current.style.transform = `translateY(${-box.scrollTop}px)`;
  };

  // The dots beside the lines are placed by measuring where each line came to lie on the paper. `fit` counts the
  // times that may have changed without the text changing: the box was resized, or the real fonts arrived.
  const [fit, setFit] = useState(0);
  const [tops, setTops] = useState<number[]>([]);
  const [rowTops, setRowTops] = useState<number[]>([]);
  const [caretRow, setCaretRow] = useState(-1), [adding, setAdding] = useState(false), [scrollTop, setScrollTop] = useState(0);
  useLayoutEffect(() => {
    lay();
    const paper = dom.paper;
    if (!film || !paper) return;
    const now = film.lines.map(L => (paper.children[L.row] as HTMLElement).offsetTop + 4);
    setTops(was => was.length === now.length && was.every((y, i) => y === now[i]) ? was : now);
    const all = rows.map((_, i) => (paper.children[i] as HTMLElement | undefined)?.offsetTop ?? 0); setRowTops(was => was.length === all.length && was.every((y, i) => y === all[i]) ? was : all);
    // new text may have moved the line being spoken
    follow();
  }, [rows, film, fit]);
  useLetGo(() => gutter.current, film, fit);
  // the row the caret is on, for the + beside it; "/" alone on a line opens the + menu
  useEffect(() => {
    const box = dom.text; if (!box) return;
    const where = () => { setCaretRow(box.value.slice(0, box.selectionStart).split('\n').length - 1); setScrollTop(box.scrollTop); };
    const typed = () => { const s0 = box.selectionStart, start = box.value.lastIndexOf('\n', s0 - 1) + 1, end = box.value.indexOf('\n', s0);
      if (box.value.slice(start, end < 0 ? box.value.length : end) === '/') { const t = box.value.slice(0, start) + box.value.slice(start + 1); box.value = t; box.selectionStart = box.selectionEnd = start; edited(t); setAdding(true); }
      setTimeout(where, 0); };   // after React has taken the new words: redrawing earlier would put the old text back (a paste moves the caret many rows and was lost)
    box.addEventListener('keyup', where); box.addEventListener('click', where); box.addEventListener('input', typed); box.addEventListener('focus', where); box.addEventListener('scroll', where);
    return () => { box.removeEventListener('keyup', where); box.removeEventListener('click', where); box.removeEventListener('input', typed); box.removeEventListener('focus', where); box.removeEventListener('scroll', where); };
  }, []);
  useEffect(() => {
    const box = dom.text;
    if (!box) return;
    const again = () => setFit(n => n + 1);
    const resized = new ResizeObserver(again);
    resized.observe(box);
    // the playhead on the strip is placed by measuring too
    const inked = () => { again(); draw(); };
    document.fonts.ready.then(inked);
    document.fonts.addEventListener('loadingdone', inked);
    return () => { resized.disconnect(); document.fonts.removeEventListener('loadingdone', inked); };
  }, []);

  // A new take of one line: offered on the line you are on, when it has a voice and nothing is playing or being made.
  const [asked, setAsked] = useState(false);
  const takeLine = lineNow && lineNow.voiced && st.voiceStudio && !st.playing && !st.job?.running && !asked ? lineNow : null;
  const placeRetake = () => {
    const box = dom.text, ln = takeLine && dom.paper?.children[takeLine.row];
    if (box && retake.current && ln instanceof HTMLElement) retake.current.style.top = (ln.offsetTop + ln.offsetHeight - box.scrollTop - 31) + 'px';
  };
  // after every draw, because the line, the text and the measurements above can each move it
  useLayoutEffect(placeRetake);
  const askNewTake = (L: FilmLine) => { setAsked(true); newTake(L).finally(() => setAsked(false)); };

  const silent = film ? film.lines.filter(L => !L.voiced).length : 0;
  const [panel, setPanel] = useState<null | 'example' | 'guide'>(null), example = panel === 'example', setExample = (f: boolean | ((v: boolean) => boolean)) => setPanel(p => (typeof f === 'function' ? f(p === 'example') : f) ? 'example' : null);
  return (
    <section className="diary" aria-label="The story">
      <header className="diary-head">
        <div className="brand">
          {/* the Reel S: an S made of a strip of film, rolling */}
          <svg className="reel-logo" viewBox="14 6 92 106" aria-hidden="true">
            <defs><linearGradient id="reelFilm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#b4a5ff" /><stop offset="1" stopColor="#ff7aa0" /></linearGradient></defs>
            <path className="reel-strip" d="M84 30 C76 14 44 14 40 33 C36 52 82 52 82 75 C82 95 52 101 38 88" />
            <path className="reel-film" d="M84 30 C76 14 44 14 40 33 C36 52 82 52 82 75 C82 95 52 101 38 88" stroke="url(#reelFilm)" />
          </svg><span>scriptly</span></div>
        {film && <StoryMenu />}
        <button type="button" className={'guide-link' + (panel === 'guide' ? ' on' : '')} onClick={() => setPanel(v => v === 'guide' ? null : 'guide')} aria-pressed={panel === 'guide'} title="Every word the studio understands, with how to write it">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5,2.5 h7 l3.5,3.5 v11.5 h-10.5z M12,2.5 v3.5 h3.5 M7.5,10 h5 M7.5,13 h5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg><span>Guide</span></button>
      </header>
      <div className="title-row">
        <h1 className="title" id="title">{film ? film.title : 'Untitled'}</h1>
        <button type="button" className={'ex-open' + (example ? ' on' : '')} onClick={() => setExample(v => !v)} aria-pressed={example} title="See how a story is written (read only)">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3,4 h6 q1,0 1,1 v11 q0,-1 -1,-1 h-6z M17,4 h-6 q-1,0 -1,1 v11 q0,-1 1,-1 h6z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>Example</button>
      </div>
      <div className="page">
        <div className="paper" id="paper" aria-hidden="true" ref={refs.paper}>
          {rows.map((row, i) => <div className={'ln ' + row.cls + (lineNow?.row === i ? ' now' : '')} data-row={i} style={row.style} key={i}>{row.body}</div>)}
        </div>
        <textarea id="text" spellCheck={false} autoComplete="off" autoCapitalize="off" aria-label="Write the story here" ref={refs.text}
          value={text} onChange={e => edited(e.target.value)} onScroll={() => { lay(); placeRetake(); }}
          onPaste={e => { const box = e.currentTarget, got = e.clipboardData.getData('text').replace(/\r\n?/g, '\n'), probe = got.trim().slice(0, 24);   // a paste that does not land is written down
            setTimeout(() => { if (probe && !box.value.includes(probe)) report('paste did not land', `clipboard ${got.length} chars starting "${probe}", box now ${box.value.length} chars`); }, 600); }} />
        <div className="gutter" id="gutter" ref={gutter}>
          {film && rows.map((r, i) => {
            if (r.kind === 'blank' || r.kind === 'title') return null;
            const L = film.lines.find(x => x.row === i), col = r.kind === 'place' ? (r.style as Record<string, string> | undefined)?.['--c'] : r.kind === 'say' || r.kind === 'text' || r.kind === 'act' ? colorOf(r.who || null) : r.kind === 'lost' ? '#ffb347' : r.kind === 'tell' ? colorOf(null) : 'var(--quiet)';
            const icon = <svg viewBox="0 0 20 20" aria-hidden="true">{ICON[r.kind]}</svg>;
            return L
              ? <button type="button" key={i} data-n={L.n} className={'badge k-' + r.kind + (L.voiced ? ' voiced' : '') + (L.n === st.line ? ' now' : '')} style={{ top: rowTops[i] ?? tops[L.n], ...tint(col || 'var(--quiet)') }}
                  title={r.tip + (L.voiced ? '. Press to play from here' : '. No voice yet: press to play from here')} onClick={() => { seek(L.a + .02); play(); }}>{icon}</button>
              : <span key={i} className={'badge k-' + r.kind} style={{ top: rowTops[i], ...tint(col || 'var(--quiet)') }} title={r.tip}>{icon}</span>;
          })}
        </div>
        {film && caretRow >= 0 && !adding && <button type="button" className="add-at" style={{ top: (rowTops[caretRow] ?? 0) - scrollTop + 4 }} onClick={() => setAdding(true)} title="Add a line here: a place, someone speaking, an action, a thing, a person" data-opens-picker>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10,4 v12 M4,10 h12" /></svg><span>Add</span></button>}
        {adding && <AddMenu top={Math.max(6, (rowTops[caretRow] ?? 0) - scrollTop + 40)} close={() => setAdding(false)} />}
        <Suggest />
        {example && <Example close={() => setExample(false)} />}
        {panel === 'guide' && <Guide close={() => setPanel(null)} />}
        <button className="retake" id="retake" type="button" hidden={!takeLine} data-n={takeLine?.n} ref={retake} onClick={() => { if (takeLine) askNewTake(takeLine); }}>↻ New take</button>
      </div>
      <footer className="diary-foot">
        <p className="hint"><kbd>+</kbd> or <kbd>/</kbd> adds a line · suggestions appear as you type · <kbd>Tab</kbd> uses one</p>
        <p className="say" id="say">
          {film && film.lines.length > 0 && (
            <><b>{film.scenes.length}</b>{` ${film.scenes.length === 1 ? 'scene' : 'scenes'} · `}<b>{mmss(film.DURATION)}</b>{silent ? ` · ${silent} silent` : ' · every line has a voice'}</>
          )}
        </p>
      </footer>
    </section>
  );
}
