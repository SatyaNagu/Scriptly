import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { KIT } from './engine';
import { flipShape, pause, refs, sendSong, stageReady, toggle } from './studio';
import { useStudio } from './useStudio';

// The clock's words are written by the studio on every frame of playback. React puts these first words in once and,
// because they never change here, leaves the inside of the clock alone after that.
const CLOCK_AT_REST = { __html: '0:00 <i>/ 0:00</i>' };
const SONG_FILE = /\.(mp3|wav|m4a|ogg|flac)$/i;

/** The stage: the film in its frame, with play, the clock, the song and the shape switch laid over it. */
export function Stage() {
  const st = useStudio();
  const tall = st.film?.format === 'short';
  const songFile = useRef<HTMLInputElement>(null);

  // A song can be dropped anywhere on the window. Moving over the page's parts fires an "enter" and a "leave" for each
  // of them, so they are counted: the drag has only left the window when the count is back to nothing.
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    let over = 0;
    const enter = (e: DragEvent) => { if (e.dataTransfer?.types.includes('Files')) { over++; setDragging(true); } };
    const leave = () => { if (--over <= 0) { over = 0; setDragging(false); } };
    const allow = (e: DragEvent) => e.preventDefault();
    const drop = (e: DragEvent) => {
      e.preventDefault(); over = 0; setDragging(false);
      const file = e.dataTransfer?.files[0];
      if (file && SONG_FILE.test(file.name)) sendSong(file);
    };
    addEventListener('dragenter', enter); addEventListener('dragleave', leave); addEventListener('dragover', allow); addEventListener('drop', drop);
    return () => { removeEventListener('dragenter', enter); removeEventListener('dragleave', leave); removeEventListener('dragover', allow); removeEventListener('drop', drop); };
  }, []);

  const playOrPause = (e: MouseEvent) => { if (!(e.target as Element).closest('.song')) toggle(); };
  const song = (e: MouseEvent) => { e.stopPropagation(); if (st.music) sendSong(null); else songFile.current?.click(); };
  const shape = (e: MouseEvent) => {
    e.stopPropagation(); pause();
    // Where the browser can, the stage glides from one shape to the other. For that it must find the new shape on the
    // page the moment the change returns, so React is told to draw at once.
    if (document.startViewTransition) document.startViewTransition(() => flushSync(flipShape)); else flipShape();
  };

  return (
    <div className={'stage' + (st.playing ? ' playing' : '') + (dragging ? ' dragging' : '')} id="stage" onClick={playOrPause}>
      <iframe id="film" src={`${KIT}/film.html`} title="The film" tabIndex={-1} ref={refs.film} onLoad={stageReady} />
      <button className="play" id="play" type="button" aria-label={st.playing ? 'Pause' : 'Play'}>
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle className="ring-bg" cx="32" cy="32" r="28" />
          <circle className="ring" id="ring" cx="32" cy="32" r="28" pathLength="100" ref={refs.ring} />
          <path className="ico-play" d="M26,20 L46,32 L26,44Z" />
          <path className="ico-pause" d="M23,20 h7 v24 h-7z M34,20 h7 v24 h-7z" />
        </svg>
      </button>
      <div className="clock" id="clock" ref={refs.clock} dangerouslySetInnerHTML={CLOCK_AT_REST} />
      <button className={st.music ? 'song has' : 'song'} id="song" type="button" onClick={song}>
        <span className="note">♪</span><span id="songName">{st.music ? 'Song added · remove' : 'Add a song'}</span>
      </button>
      <input type="file" id="songFile" accept=".mp3,.wav,.m4a,.ogg,.flac" hidden ref={songFile}
        onChange={e => { const file = e.target.files?.[0]; if (file) sendSong(file); e.target.value = ''; }} />
      <button className={tall ? 'shape tall' : 'shape'} id="shape" type="button" aria-label={tall ? 'Make it a long video' : 'Make it a Short'} onClick={shape}>
        <i className="wide" /><i className="tallr" />
      </button>
      <div className="drop" id="drop">Drop the song here</div>
    </div>
  );
}
