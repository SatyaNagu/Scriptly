import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { Look } from './globals';
import { NAR, colorOf, nextClothes, nextHero, nextVoice, voiceFor, voiceName } from './studio';
import { useLetGo } from './useLetGo';
import { useStudio } from './useStudio';

/** A person's face, drawn by the same rig that draws them in the film. */
function Face({ look }: { look: Look }) {
  const svg = useRef<SVGSVGElement>(null);
  // every plan makes a new look, usually with the same colours in it: draw again only when they differ
  const clothes = JSON.stringify(look);
  useLayoutEffect(() => {
    const frame = svg.current;
    if (!frame) return;
    frame.replaceChildren();
    pose(person(frame, JSON.parse(clothes) as Look), { x: 0, y: 20, scale: 1, smile: .55 }, 0);
  }, [clothes]);
  return <svg viewBox="-128 -800 256 256" ref={svg} />;
}

function Card({ color, face, name, silent, children }: { color: string; face: ReactNode; name: string; silent: number; children: ReactNode }) {
  return (
    <div className="who-card" style={{ '--c': color } as CSSProperties}>
      {face}
      <div className="nm">{name}{silent > 0 && <small>{`${silent} silent`}</small>}</div>
      <div className="pills">{children}</div>
    </div>
  );
}

/** Shows a speaker's voice. A press moves on to the next saved voice. */
function VoicePill({ name }: { name: string | null }) {
  const voice = voiceFor(name);
  return <button type="button" className={voice ? 'pill' : 'pill none'} title="Change the voice" onClick={() => nextVoice(name)}>{voice ? '♪ ' + voiceName(voice) : 'no voice yet'}</button>;
}

/** Who speaks: the storyteller first, then everyone in the story. */
export function Cast() {
  const { film, story } = useStudio();
  const cards = useRef<HTMLDivElement>(null);
  useLetGo(() => cards.current, film);
  const silent = (name: string | null) => film ? film.lines.filter(L => L.who === name && !L.voiced).length : 0;
  return (
    <div className="cast" id="cast" aria-label="Voices" ref={cards}>
      {film && story && (
        <>
          <Card color={NAR} face={<div className="face tell">“</div>} name="Storyteller" silent={silent(null)}>
            <VoicePill name={null} />
            {story.cast.length > 0 && <button type="button" className="pill" title="Who is telling the story" onClick={nextHero}>{`is ${film.hero}`}</button>}
          </Card>
          {story.cast.map(name => (
            <Card key={name} color={colorOf(name)} name={name} silent={silent(name)}
              face={<button type="button" className="face" title="Change the clothes" onClick={() => nextClothes(name)}><Face look={film.people[name].look} /></button>}>
              <VoicePill name={name} />
            </Card>
          ))}
        </>
      )}
    </div>
  );
}
