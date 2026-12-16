// Scriptly. One screen: the diary on the left, the film on the right.
import { Cast } from './Cast';
import { Diary } from './Diary';
import { GoButton } from './GoButton';
import { Picker } from './Picker';
import { Stage } from './Stage';
import { Strip } from './Strip';
import { useStudio } from './useStudio';

export function App() {
  const tall = useStudio().film?.format === 'short';
  return (
    <>
      <div className="room" aria-hidden="true" />

      <main className="app">
        {/* the diary: where the story is written */}
        <Diary />

        {/* the stage: the film, playing as it is written */}
        <section className={tall ? 'show tall' : 'show'} id="show" aria-label="The film">
          <div className="stage-wrap">
            <Stage />
          </div>

          <p className="zone-label">Scenes <span>tap a place or its light to change it · drag to move through the film</span></p>
          <Strip />

          <p className="zone-label">Cast <span>tap a voice to change it</span></p>
          <div className="rail">
            <Cast />
            <div className="go-wrap">
              <GoButton />
            </div>
          </div>
        </section>
      </main>

      <Picker />

      {/* a shadow filter the character drawings ask for by name */}
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs><filter id="sh"><feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity=".25" /></filter></defs>
      </svg>
    </>
  );
}
