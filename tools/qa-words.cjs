// lists, for each story, the lines that start with a cast name but were read as the storyteller speaking (an action not understood)
const fs = require('fs'), path = require('path'); globalThis.window = globalThis; globalThis.el = () => ({}); globalThis.picPlace = () => ({}); globalThis.HEART = ''; globalThis.shade = x => x;
for (const f of ['story.js', 'sets.js', 'things.js', 'places-indoor.js', 'places-outdoor.js', 'places-more.js', 'places-extra.js', 'places-plus.js', 'things-more.js', 'things-extra.js', 'things-plus.js', 'things-home.js', 'things-animals.js', 'hinglish.js']) require(path.join(__dirname, '..', 'kit', f));
for (const file of process.argv.slice(2)) { const text = fs.readFileSync(file, 'utf8'), st = Story.parseStory(text), film = Story.buildFilm(st, {});
  const names = st.cast, bad = film.lines.filter(l => !l.who && !l.beat && names.some(n => new RegExp('^' + n + ' [a-z]').test(l.typed || l.rom || '')));
  const things = film.scenes.flatMap(s => s.dirs.filter(d => d.type === 'hold').map(d => d.prop)), places = film.scenes.map(s => s.set);
  console.log(path.basename(file) + (bad.length ? '  NOT ACTIONS: ' + bad.map(l => l.typed || l.rom).join(' / ') : '  ok') + '\n   places: ' + places.join(',') + '  things: ' + [...new Set(things)].join(','));
}
