import { useLayoutEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { openPicker } from './library';
import { colorOf, dom, draw, lightOf, nextLight, pause, refs, sceneGlow, seek, timeAtX } from './studio';
import { useLetGo } from './useLetGo';
import { useStudio } from './useStudio';

/** The scene strip: the film laid out in time. Drag across it to move through the film. */
export function Strip() {
  const st = useStudio();
  const { film } = st;
  const scrubbing = useRef(false);

  // The playhead is placed by measuring the scenes, so it is placed again once a new plan's scenes are on the page.
  useLayoutEffect(draw, [film]);
  useLetGo(() => dom.strip, film);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    // the place and light buttons are for pressing, not for dragging
    if ((e.target as Element).closest('button')) return;
    scrubbing.current = true; e.currentTarget.setPointerCapture(e.pointerId); pause(); seek(timeAtX(e.clientX));
  };
  const move = (e: PointerEvent) => { if (scrubbing.current) seek(timeAtX(e.clientX)); };
  const up = () => { scrubbing.current = false; };

  return (
    <div className="strip" id="strip" aria-label="Scenes" ref={refs.strip} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {film && film.scenes.map((sc, i) => {
        const span = sc.s1 - sc.s0, light = lightOf(sc);
        return (
          <div className={i === st.scene ? 'scene now' : 'scene'} key={i} data-i={i} style={{ flex: `${Math.max(span, 1.5)} 1 0`, '--c': sceneGlow(sc) } as CSSProperties}>
            <div className="names">
              <button type="button" className="place" title="Choose the place" data-opens-picker onClick={e => { e.stopPropagation(); openPicker('place', e.currentTarget, i); }}>{Story.places[sc.set]?.name || sc.set}</button>
              <button type="button" className="light" title="Change the light" onClick={e => { e.stopPropagation(); nextLight(i); }}>{(light[0].toUpperCase() + light.slice(1)).replace(', ', ' \u00B7 ')}</button>
            </div>
            <div className="ticks">
              {sc.lines.map(L => (
                <i key={L.n} className={L.voiced ? '' : 'silent'} style={{ left: `${(L.a - sc.s0) / span * 100}%`, width: `${(L.b - L.a) / span * 100}%`, '--c': colorOf(L.who) } as CSSProperties} />
              ))}
            </div>
          </div>
        );
      })}
      {/* the playhead: moved by the studio on every frame, so React gives it no position of its own */}
      {film && <div className="head" id="head" ref={refs.head} />}
    </div>
  );
}
