// The film engine is plain scripts (chars.js, story.js, sets.js, things.js) that put their names on the page
// itself rather than exporting them. This file says what those names are, so the rest of the app can use them safely.

/** The four kinds of light a scene tag can ask for. */
export type Light = 'day' | 'evening' | 'night' | 'rain';

/** What a line sounds like, read from its punctuation and words: it decides faces and pauses. */
export interface LineMood { laugh: boolean; excl: boolean; ask: boolean; soft: boolean; sad: boolean; warm: boolean }

/** A spoken or narrated line as written. `who` is null for the storyteller; `row` is its row in the text. */
export interface StoryLine { who: string | null; dev: string; rom: string; h: string; row: number; mood: LineMood }

/** A "Riya has an umbrella" row: from line `at` of the scene on, she holds it. */
export interface Direction { at: number; who: string; prop: string; row: number }

/** A scene as written. `known` is false when the place in its tag was not recognised; `auto` marks the scene
    made up for lines that come before any tag. */
export interface StoryScene {
  set: string; mood: Light[]; tag: string; row: number;
  lines: StoryLine[]; dirs: Direction[];
  known: boolean; auto?: boolean;
}

/** The text, read. */
export interface ParsedStory { title: string; scenes: StoryScene[]; cast: string[]; notes: string[]; castList: { name: string; type: string; row: number }[]; castRow: number; castEnd: number; castInline: boolean; titleRow: number }

export interface NameKind { key: string; female: boolean; elder: boolean; kid: boolean }

/** How a person is drawn: colours, hair and clothes. */
export interface Look {
  hair: string; skin: string; skin2: string; top: string; top2: string; jeans: string; shoe: string;
  trim?: string; name?: string; x?: string;
  long?: boolean; neat?: boolean; hood?: boolean; glasses?: boolean; pack?: boolean; tote?: boolean; small?: boolean;
}

export interface FilmPerson { name: string; kind: NameKind; look: Look; lookIndex: number; voice: string | null }

/** A line with its place in time. `key` names its recording; `voiced` says the recording exists. */
export interface FilmLine {
  who: string | null; dev: string; rom: string;
  a: number; b: number;
  key: string; voice: string | null; voiced: boolean;
  mood: LineMood; row: number; scene: number; n: number;
}

export interface Hold { who: string; prop: string | null; at: number; guessed?: boolean }

/** A scene with its place in time: it runs from `s0` to `s1`. */
export interface FilmScene {
  i: number; set: string; mood: Light[]; tag: string; row: number;
  s0: number; s1: number;
  here: string[]; enter: Record<string, number>; walk: Record<string, boolean>; holds: Hold[];
  lines: FilmLine[];
}

/** The film plan: the one thing both the preview and the exporter draw from. */
export interface Film {
  title: string; format: 'short' | 'long';
  scenes: FilmScene[]; lines: FilmLine[];
  people: Record<string, FilmPerson>; hero: string | null; narratorVoice: string | null;
  titleEnd: number; endStart: number; DURATION: number;
  /** How wide the mouths open on each of the film's frames (0 to 99), worked out here from the recordings. */
  venv?: number[] | null;
  /** What a finished video was made from, added when the plan is sent to be filmed. */
  sig?: string;
}

export interface FilmOptions {
  cast?: Record<string, { voice?: string | null; look?: number }>;
  narrator?: { voice?: string | null; as?: string };
  durs?: Record<string, number>;
  format?: 'short' | 'long';
}

/** A place in the library. How it is drawn is the film page's business, so `build` stays closed here. */
export interface PlaceDef { key: string; name: string; words: string[]; glow?: string; seat?: string; build?: unknown }

/** A thing a person can hold or wear. */
export interface ThingDef { key: string; name: string; words: string[]; seen?: string; wear?: boolean; arm?: number; scale?: number; make?: unknown; tick?: unknown }

export interface StoryEngine {
  parseStory(text: string): ParsedStory;
  buildFilm(story: ParsedStory, options?: FilmOptions): Film;
  translit(hindi: string): string;
  estimate(hindi: string): number;
  hash(text: string): string;
  nameKind(name: string): NameKind;
  kindOf(name: string): NameKind & { female: boolean };
  lookFor(kind: NameKind, index: number): Look;
  LOOKS: Record<string, Look[]>;
  MOODS: Record<Light, string[]>;
  place(def: PlaceDef): void;
  thing(def: ThingDef): void;
  places: Record<string, PlaceDef>;
  things: Record<string, ThingDef>;
}

/** The parts of a drawn person that pose() moves. */
export interface Rig {
  root: SVGGElement; o: Look;
  legL: SVGGElement; legR: SVGGElement; armL: SVGGElement; armR: SVGGElement; body: SVGGElement; head: SVGGElement; eyes: SVGGElement;
  cheekL: SVGEllipseElement; cheekR: SVGEllipseElement; browL: SVGPathElement; browR: SVGPathElement; mouth: SVGPathElement;
  hoodUp?: SVGPathElement;
}

/** Where a person stands and what their body and face are doing. Everything but `x` may be left out. */
export interface Pose {
  x: number; y?: number; scale?: number; lean?: number; opacity?: number;
  liftL?: number; liftR?: number; armL?: number; armR?: number; breath?: number;
  head?: number; headY?: number; smile?: number; blink?: number; lookX?: number; lookY?: number;
  sad?: number; brow?: number; blush?: number; hoodUp?: number;
}

/** The film page inside the stage's frame (film.html). */
export interface FilmWindow extends Window {
  loadFilm(film: Film): void;
  seek(t: number): void;
}

declare global {
  /** story.js */
  const Story: StoryEngine;
  /** chars.js: draws a person into `parent`, with their feet at the origin. */
  function person(parent: SVGElement, look: Look): Rig;
  /** chars.js: puts a drawn person in a pose, standing on the ground line `ground`. */
  function pose(rig: Rig, p: Pose, ground: number): void;

  interface ImportMetaEnv {
    /** Where the film engine is served from. Left out, it is "/kit". */
    readonly VITE_KIT?: string;
  }
}
