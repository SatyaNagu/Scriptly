// The film engine is plain scripts that define names on the page, so they are added as script tags, one after
// another, before the app draws anything. The film page in the stage's frame loads its own copy from the same place.

export const KIT: string = import.meta.env.VITE_KIT ?? '/kit';

// each of these needs the ones before it
const ENGINE = ['chars.js', 'story.js', 'sets.js', 'things.js'];
// more for the library (places, things, words): each file is used if it is there
const LIBRARY = ['places-indoor.js', 'places-outdoor.js', 'places-more.js', 'places-extra.js', 'places-plus.js', 'things-more.js', 'things-extra.js', 'things-plus.js', 'things-home.js', 'things-animals.js', 'hinglish.js', '/library/library.js'];

function addScript(file: string) {
  return new Promise<void>((done, failed) => {
    const tag = document.createElement('script');
    // the owner's own pictures (/library/...) are served from the studio itself, not from the kit folder
    tag.src = file.startsWith('/') ? file : `${KIT}/${file}`;
    tag.onload = () => done();
    tag.onerror = () => { tag.remove(); failed(new Error(`${tag.src} did not load`)); };
    document.body.appendChild(tag);
  });
}

export async function loadEngine() {
  for (const file of ENGINE) await addScript(file);
  // a library file that does not exist is simply skipped
  for (const file of LIBRARY) await addScript(file).catch(() => {});
}
