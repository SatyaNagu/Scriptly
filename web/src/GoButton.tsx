import { runStep, steps, type Step } from './studio';
import { useStudio } from './useStudio';

// The three steps, side by side and joined: check the story, add voices, make the video. Each opens only when the one
// before it is done; the one to press now glows; a locked one says plainly what it is waiting for.
const ICON: Record<Step['key'], JSX.Element> = {
  check: <><path d="M4 10.5l3.5 3.5L16 5.5" /></>,
  voice: <><rect x="7.5" y="2.5" width="5" height="9" rx="2.5" /><path d="M4.5 9.5a5.5 5.5 0 0011 0M10 15v2.5" /></>,
  film: <><rect x="2.5" y="4.5" width="15" height="11" rx="2.5" /><path d="M8.5 7.8v4.4l3.8-2.2z" /></>,
};
const LOCK = <><rect x="5" y="9" width="10" height="7.5" rx="2" /><path d="M7 9V6.8a3 3 0 016 0V9" /></>;
const DONE = <path d="M5 10.5l3.2 3.2L15 6.5" />;
const PLAY = <path d="M7 5.5v9l7.5-4.5z" />;
const FIX = <><path d="M10 5v6.5" /><circle cx="10" cy="14.8" r=".6" /></>;

export function GoButton() {
  useStudio();
  const all = steps(), now = all.find(s => s.state === 'ready' || s.state === 'fix' || s.state === 'busy')?.key;
  return (
    <div className="steps3" role="group" aria-label="Three steps to your video">
      {all.map((s, i) => (
        <div key={s.key} className="step-slot">
          {i > 0 && <i className={'step-link' + (all[i - 1].state === 'done' ? ' lit' : '')} aria-hidden="true" />}
          <button type="button" className={`step ${s.state}${now === s.key ? ' now' : ''}`} disabled={s.state === 'locked' || s.state === 'busy'}
            onClick={() => { runStep(s.key); }} aria-label={`Step ${i + 1}: ${s.title}. ${s.sub}`}>
            {s.state === 'busy' && <span className="step-fill" style={{ width: ((s.pct || 0) * 100).toFixed(1) + '%' }} />}
            <span className="step-badge"><svg viewBox="0 0 20 20" aria-hidden="true">{s.state === 'locked' ? LOCK : s.state === 'fix' ? FIX : s.state === 'done' ? (s.key === 'film' ? PLAY : DONE) : ICON[s.key]}</svg></span>
            <span className="step-words"><em>Step {i + 1}</em><b>{s.title}</b><small>{s.sub}</small></span>
          </button>
        </div>))}
    </div>
  );
}
