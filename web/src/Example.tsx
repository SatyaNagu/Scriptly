import { useEffect } from 'react';
import { EXAMPLE, EXAMPLE_TEXT } from './exampleStory';
import { newStoryFrom } from './studio';

// The example story, laid over the writing page: coloured as the diary colours a story, with a note beside each kind
// of line. It can be read and copied, never changed; "Start a story from it" makes a new story of your own from it.
const kindOf = (s: string) => s.startsWith('#') ? 'h1' : s.startsWith('[') ? 'tag' : s.startsWith('==') ? 'card' : /^Cast:/.test(s) ? 'cast'
  : /^[A-Za-z]+( \(text\))?:/.test(s) ? 'say' : /^(Close up|Wide shot|Two shot)/.test(s) ? 'cam' : /^[A-Z][a-z]+ (and [A-Z][a-z]+ )?[a-z]/.test(s) && !/[.!?]$/.test(s) ? 'do' : s ? 'tell' : 'gap';
function Row({ line, note }: { line: string; note: string }) {
  const k = kindOf(line), m = line.match(/^([A-Za-z]+(?: \(text\))?:)(.*)$/);
  const body = k === 'say' && m ? <><span className="who">{m[1]}</span>{m[2].split(/(\[[a-z-]+\]|\|.*$)/).map((p, i) => p.startsWith('[') ? <span className="fx" key={i}>{p}</span> : p.startsWith('|') ? <span className="cap" key={i}>{p}</span> : p)}</>
    : k === 'do' ? <><span className="who">{line.split(' ')[0]}</span>{line.slice(line.indexOf(' '))}</> : k === 'tag' ? <span className="tagpill">{line}</span> : line || '\u200b';
  return <div className={'ex-row ' + k}><span className="ex-line">{body}</span>{note && <span className="ex-note">{note}</span>}</div>;
}
export function Example({ close }: { close: () => void }) {
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [close]);
  return (
    <div className="example" role="dialog" aria-label="An example story, read only">
      <div className="ex-head"><b>Example</b><span>read only · every kind of line once</span></div>
      <div className="ex-body">{EXAMPLE.map(([l, n], i) => <Row key={i} line={l} note={n} />)}</div>
      <div className="ex-foot">
        <button type="button" className="ink" onClick={close}>Back to my story</button>
        <button type="button" className="ex-use" onClick={() => { close(); newStoryFrom(EXAMPLE_TEXT); }}>Start a story from it</button>
      </div>
    </div>
  );
}
