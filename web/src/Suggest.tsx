import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { dom, edited } from './studio';
import { offer, type Item, type Offer } from './suggestions';

// Where the caret is drawn inside the text box: a hidden copy of the box, with the same font and width, is filled with
// the text up to the caret, and the end of that text is measured. Works for wrapped lines too.
let mirror: HTMLDivElement | null = null;
function caretAt(box: HTMLTextAreaElement, pos: number) {
  if (!mirror) { mirror = document.createElement('div'); document.body.appendChild(mirror); }
  const cs = getComputedStyle(box);
  mirror.style.cssText = `position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre-wrap;overflow-wrap:break-word;word-break:normal;box-sizing:${cs.boxSizing};width:${box.clientWidth}px;` +
    `padding:${cs.padding};font:${cs.font};letter-spacing:${cs.letterSpacing};tab-size:${cs.tabSize};border:0`;
  mirror.textContent = box.value.slice(0, pos); const mark = document.createElement('span'); mark.textContent = '\u200b'; mirror.appendChild(mark);
  return { x: mark.offsetLeft, y: mark.offsetTop - box.scrollTop, h: parseFloat(cs.lineHeight) || 34 };
}

/** The list of suggestions under the caret, as a code editor shows them. Up and down to move, Tab or Enter to use one, Esc to close. */
export function Suggest() {
  const [now, setNow] = useState<Offer | null>(null), [pick, setPick] = useState(0), [pos, setPos] = useState<CSSProperties>({});
  const hushed = useRef(false), list = useRef<HTMLDivElement>(null), state = useRef<{ now: Offer | null; pick: number }>({ now: null, pick: 0 });
  state.current = { now, pick };

  const look = (open = false) => {
    const box = dom.text; if (!box || box.selectionStart !== box.selectionEnd) { setNow(null); return; }
    const o = offer(box.value, box.selectionStart, open);
    setNow(o); setPick(0);
    if (o) { const c = caretAt(box, o.from), page = box.parentElement!, below = c.y + c.h + 4, room = page.clientHeight - below;
      setPos({ left: Math.min(Math.max(8, c.x - 10), page.clientWidth - 330), ...(room < 230 && c.y > 240 ? { bottom: page.clientHeight - c.y + 4 } : { top: below }) }); }
  };
  const use = (it: Item) => {
    const box = dom.text, o = state.current.now; if (!box || !o) return;
    const from = o.from - (it.back || 0), text = box.value.slice(0, from) + it.insert + box.value.slice(o.to), at = from + it.insert.length;
    box.value = text; box.selectionStart = box.selectionEnd = at; edited(text); setNow(null);
    // a name, "has", "wears", "is": the next list follows straight away
    if (it.chain) setTimeout(() => look(true), 0);
  };

  useEffect(() => {
    const box = dom.text; if (!box) return;
    const input = () => { hushed.current = false; look(); };
    const key = (e: KeyboardEvent) => {
      const { now: o, pick: p } = state.current;
      if (e.key === ' ' && e.ctrlKey) { e.preventDefault(); hushed.current = false; look(true); return; }   // Ctrl+Space: show what fits here
      if (!o) { if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); hushed.current = false; look(true); } return; }   // Tab with no list: show what fits, never leave the page
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setPick((p + (e.key === 'ArrowDown' ? 1 : o.items.length - 1)) % o.items.length); }
      else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); use(o.items[p]); }
      else if (e.key === 'Escape') { e.preventDefault(); hushed.current = true; setNow(null); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') setNow(null);
    };
    const away = () => setNow(null);
    box.addEventListener('input', input); box.addEventListener('keydown', key); box.addEventListener('blur', away); box.addEventListener('pointerdown', away); box.addEventListener('scroll', away);
    return () => { box.removeEventListener('input', input); box.removeEventListener('keydown', key); box.removeEventListener('blur', away); box.removeEventListener('pointerdown', away); box.removeEventListener('scroll', away); };
  }, []);
  // the chosen row stays in view
  useEffect(() => { (list.current?.children[pick] as HTMLElement | undefined)?.scrollIntoView({ block: 'nearest' }); }, [pick]);

  if (!now) return null;
  const typed = (dom.text?.value.slice(now.from, now.to) || '').trim().toLowerCase();
  return (
    <div className="suggest" style={pos} role="listbox" aria-label="Suggestions">
      <div className="suggest-list" ref={list}>
        {now.items.map((it, i) => {
          const k = it.label.toLowerCase().indexOf(typed), cut = typed && k >= 0 ? [it.label.slice(0, k), it.label.slice(k, k + typed.length), it.label.slice(k + typed.length)] : null;
          return (
            <button type="button" key={it.kind + it.label} role="option" aria-selected={i === pick} className={'sg ' + it.kind + (i === pick ? ' on' : '')}
              onPointerDown={e => { e.preventDefault(); use(it); }} onPointerEnter={() => setPick(i)}>
              <span className="lb">{cut ? <>{cut[0]}<b>{cut[1]}</b>{cut[2]}</> : it.label}</span><span className="hn">{it.hint}</span>
            </button>);
        })}
      </div>
      <p className="suggest-keys"><kbd>Tab</kbd> use · <kbd>↑↓</kbd> move · <kbd>Esc</kbd> close</p>
    </div>
  );
}
