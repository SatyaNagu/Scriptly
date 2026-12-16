import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { addPicture, choose, closePicker, entries, GROUP_ORDER, lineFor, matches, picker, picOf, picsSeen, removePicture, setWho, setWhoName, subscribePicker, suggestName, type Entry } from './library';
import { colorOf, sceneAtCaret } from './studio';
import { useStudio } from './useStudio';

/**
 * The picker: every place or every thing, as small pictures, opened from the control it changes
 * (a scene's place name on the strip, "New place", "Someone holds"). Type to narrow it; your own pictures come first.
 */
export function Picker() {
  const p = useSyncExternalStore(subscribePicker, picker);
  const st = useStudio();
  const [q, setQ] = useState(''), [adding, setAdding] = useState<File | null>(null);
  const box = useRef<HTMLDivElement>(null), search = useRef<HTMLInputElement>(null), fileIn = useRef<HTMLInputElement>(null);
  const [pos, setPos] = useState<CSSProperties>({});

  // a fresh picker starts with an empty search, ready to type into
  useEffect(() => { setQ(''); setAdding(null); if (p) setTimeout(() => search.current?.focus(), 0); }, [p?.kind, p?.scene]);
  // placed above the control that opened it, inside the window
  useLayoutEffect(() => {
    if (!p || !box.current) return; const w = box.current.offsetWidth, h = box.current.offsetHeight;
    setPos({ left: Math.max(12, Math.min(window.innerWidth - w - 12, p.x - w / 2)), top: Math.max(12, p.y - h - 12) });
  }, [p, q, adding]);
  // Escape or a press outside closes it
  useEffect(() => {
    if (!p) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') closePicker(); };
    const down = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node) && !(e.target as Element).closest('[data-opens-picker]')) closePicker(); };
    addEventListener('keydown', key); addEventListener('pointerdown', down, true);
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', down, true); };
  }, [p]);

  const list = useMemo(() => p ? entries(p.kind) : [], [p, st.film]);
  if (!p) return null;
  let words = q.trim().toLowerCase().split(/\s+/).filter(Boolean), typed = '';
  // in the cast picker, words that are not a type are the new person's name: "Meera doctor" is Meera, as a doctor
  if (p.kind === 'who') { const types = list.filter(e => !e.key.startsWith('cast:')), isType = (w: string) => types.some(e => matches(e, [w]));
    const nameWs = q.trim().split(/\s+/).filter(w => w && !isType(w.toLowerCase())); typed = nameWs.map(w => w[0].toUpperCase() + w.slice(1)).join(' ').slice(0, 24); words = words.filter(w => isType(w)); }
  setWhoName(typed);
  const shown = list.filter(e => p.kind === 'who' && e.key.startsWith('cast:') ? (!typed || e.name.toLowerCase().startsWith(typed.toLowerCase())) && !words.length : !words.length || matches(e, words));
  const groups = GROUP_ORDER.map(g => [g, shown.filter(e => e.group === g)] as [string, Entry[]]).filter(([, es]) => es.length);
  const cast = st.story?.cast || [];
  // the light and weather already in the scene the caret is in, so those tiles show as on
  const moodNow: string[] = p.kind === 'word' ? ((st.story?.scenes[sceneAtCaret()]?.mood || []) as string[]) : [], airNow = p.kind === 'word' ? moodNow.concat(moodNow.some(m => m === 'evening' || m === 'night') ? [] : ['day']) : [];

  return (
    <div className="picker" ref={box} style={pos} role="dialog" aria-label={p.kind === 'place' ? 'Choose a place' : p.kind === 'word' ? 'Choose what happens' : p.kind === 'who' ? 'Add someone' : 'Choose a thing'}>
      <div className="picker-top">
        <input ref={search} className="picker-search" placeholder={p.kind === 'place' ? 'Find a place: beach, office, mandir…' : p.kind === 'word' ? 'Find a word: hugs, gussa, baarish, namaste…' : p.kind === 'who' ? 'A name, a type, or both: Meera, maa, police, Kabir doctor…' : 'Find a thing: guitar, chai, ring…'} value={q} onChange={e => setQ(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && shown[0]) choose(shown[0]); }} />
        {p.kind !== 'place' && p.kind !== 'who' && cast.length > 0 && (
          <div className="picker-who" aria-label="Who it is about">
            {cast.map(n => <button type="button" key={n} className={n === p.who ? 'on' : ''} style={{ '--c': colorOf(n) } as CSSProperties} onClick={() => setWho(n)}>{n}</button>)}
          </div>)}
      </div>
      {adding && (p.kind === 'place' || p.kind === 'thing') ? <AddForm kind={p.kind} file={adding} done={() => setAdding(null)} /> : (
        <div className="picker-list">
          {groups.map(([g, es]) => (
            <section key={g}>
              <h3>{g}</h3>
              <div className={'tiles ' + (p.kind === 'place' ? 'places' : p.kind === 'word' ? 'words' : p.kind === 'who' ? 'people' : 'things')}>
                {es.map(e => p.kind === 'who' ? <PersonTile key={e.key} e={e} name={typed} /> : p.kind === 'word' ? <WordTile key={e.key} e={e} who={p.who} on={!!e.air && airNow.includes(e.air)} /> : <Tile key={e.key} e={e} kind={p.kind as 'place' | 'thing'} />)}
                {g === groups[groups.length - 1][0] && null}
              </div>
            </section>))}
          {!groups.length && p.kind === 'who' && <p className="picker-none">No type like that yet. Try girl, mother, doctor, police…</p>}
          {!groups.length && p.kind === 'word' && <p className="picker-none">No word like “{q}” yet. Try another way of saying it.</p>}
          {!groups.length && p.kind !== 'word' && p.kind !== 'who' && <p className="picker-none">Nothing called “{q}” yet. Add your own picture for it:</p>}
          {p.kind !== 'word' && p.kind !== 'who' && <button type="button" className="tile add" onClick={() => fileIn.current?.click()}>
            <span className="plus">+</span><span>Your own picture{q ? ` of “${q}”` : ''}</span>
          </button>}
          <input ref={fileIn} type="file" accept=".png,.jpg,.jpeg,.webp,.gif" hidden onChange={e => { const f = e.target.files?.[0]; if (f) setAdding(f); e.target.value = ''; }} />
        </div>)}
    </div>
  );
}

/** A person: someone already in the story walks in; a type adds someone new, with the typed name or a fresh one. */
function PersonTile({ e, name }: { e: Entry; name: string }) {
  useSyncExternalStore(subscribePicker, picsSeen);
  const src = picOf('who', e.key, undefined, e.look), here = e.key.startsWith('cast:');
  return (
    <button type="button" className={'person' + (here ? ' here' : '')} onClick={() => choose(e)} title={here ? `${e.name} walks into this scene` : 'Also: ' + e.words.slice(1, 9).join(', ')}>
      <span className="pic">{src ? <img src={src} alt="" draggable={false} /> : <i />}</span>
      <span className="nm">{here ? e.name : e.name}</span><span className="says">{here ? 'walks in' : `as ${name || suggestName(e)}`}</span>
    </button>);
}

/** A word: what it writes, with this person in it, so the tile is the line itself. */
function WordTile({ e, who, on }: { e: Entry; who: string | null; on: boolean }) {
  const shows = e.air ? (on ? 'in this scene' : 'add to this scene') : lineFor(e.line || '', who);
  return (
    <button type="button" className={'word' + (on ? ' on' : '')} onClick={() => choose(e)} title={'Also: ' + e.words.slice(2).filter(w => /^[\x20-\x7E]+$/.test(w)).slice(0, 8).join(', ')}>
      <span className="nm">{e.name}</span><span className="says">{shows}</span>
    </button>);
}

function Tile({ e, kind }: { e: Entry; kind: 'place' | 'thing' }) {
  useSyncExternalStore(subscribePicker, picsSeen);         // redraws as small pictures arrive
  const src = picOf(kind, e.key, e.pic), [going, setGoing] = useState(false), timer = useRef(0);
  // your own pictures can be removed by holding the little bin, never by one slip of a click
  const hold = () => { setGoing(true); timer.current = window.setTimeout(() => { setGoing(false); removePicture(kind, e.key); }, 950); };
  const letGo = () => { clearTimeout(timer.current); setGoing(false); };
  return (
    <div className={'tile' + (going ? ' going' : '')}>
      <button type="button" className="tile-pick" onClick={() => choose(e)} title={e.words.filter(w => /^[\x20-\x7E]+$/.test(w)).slice(0, 6).join(', ')}>
        <span className="pic">{src ? <img src={src} alt="" draggable={false} /> : <i />}</span>
        <span className="nm">{e.name}</span>
      </button>
      {e.mine && <span className="bin" role="button" aria-label={`Hold to remove ${e.name}`} title="Hold to remove" onPointerDown={hold} onPointerUp={letGo} onPointerLeave={letGo} onPointerCancel={letGo}>
        <svg viewBox="0 0 20 20"><path d="M5,6 h10 l-1,11 h-8z M3,6 h14 M8,3 h4 v3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>}
    </div>
  );
}

/** Naming a new picture: the name is the word the story uses for it. */
function AddForm({ kind, file, done }: { kind: 'place' | 'thing'; file: File; done: () => void }) {
  const [name, setName] = useState(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 40)), [ground, setGround] = useState(false);
  const [err, setErr] = useState(''), [saving, setSaving] = useState(false), url = useMemo(() => URL.createObjectURL(file), [file]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  const save = async () => { setSaving(true); setErr(''); try { await addPicture(kind, file, name.trim(), ground); done(); } catch (e) { setErr((e as Error).message); setSaving(false); } };
  return (
    <div className="picker-add">
      <img src={url} alt="" className={kind === 'place' ? 'wide' : 'square'} />
      <label>Its name in the story <input value={name} autoFocus onChange={e => setName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && name.trim()) save(); }} /></label>
      <p className="hint">{kind === 'place' ? <>Write it as <b>[{name.trim().toLowerCase() || 'name'}]</b> to use this place.</> : <>Write <b>Riya has {name.trim().toLowerCase() || 'it'}</b> to put it in her hand.</>}</p>
      {kind === 'thing' && <div className="seg"><button type="button" className={ground ? '' : 'on'} onClick={() => setGround(false)}>Held in the hand</button><button type="button" className={ground ? 'on' : ''} onClick={() => setGround(true)}>Stands beside them</button></div>}
      {err && <p className="err">{err}</p>}
      <div className="row"><button type="button" className="ink" onClick={done}>Back</button><button type="button" className="save" disabled={!name.trim() || saving} onClick={save}>{saving ? 'Adding…' : 'Add it'}</button></div>
    </div>
  );
}
