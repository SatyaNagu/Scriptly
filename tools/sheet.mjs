// Draws a contact sheet of places or things, to check a drawing by eye.
//   node tools/sheet.mjs places beach,temple [--lib kit/places-outdoor.js]
//   node tools/sheet.mjs things guitar,ring,cap [--lib kit/things-more.js]
// It uses a frozen copy of the engine in tools/lab, plus the library file(s) named with --lib (comma separated, paths from the studio folder).
// Needs the studio server on port 4600. Writes projects/_lab/<name>/sheet.jpg and prints its path.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, copyFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.dirname(HERE), require = createRequire(import.meta.url);
const [kind, list, ...rest] = process.argv.slice(2);
const libs = (rest[rest.indexOf('--lib') + 1] || '').split(',').filter(Boolean);
const keys = list.split(',').map(s => s.trim()).filter(Boolean);
globalThis.window = globalThis;
require(path.join(HERE, 'lab', 'story.js')); require(path.join(HERE, 'lab', 'sets.js')); require(path.join(HERE, 'lab', 'things.js'));
for (const l of libs) require(path.join(ROOT, l));
const S = globalThis.Story, name = kind + '-' + keys.slice(0, 3).join('-').replace(/[^a-z0-9-]/gi, '') + (keys.length > 3 ? '-etc' : ''), dir = path.join(ROOT, 'projects', '_lab', name);
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
let text = '# Sheet\n', cols = 4;
if (kind === 'places') for (const k of keys) { const P = S.places[k]; if (!P) throw new Error('No place registered with key "' + k + '". Registered: ' + Object.keys(S.places).join(', '));
  const w = P.words[0];
  text += `[${w}, day]\nयह जगह दिन में ऐसी दिखती है।\nRiya: कैसी लगी यह जगह?\n[${w}, evening]\nशाम को यहाँ ऐसा लगता है।\n[${w}, night]\nAman: रात में भी अच्छी है।\n[${w}, rain]\nऔर बारिश में ऐसी।\n`; }
else { cols = 5; text += '[park, day]\n'; for (let i = 0; i < keys.length; i += 2) { const a = S.things[keys[i]], b = keys[i + 1] && S.things[keys[i + 1]];
  for (const [k, T] of [[keys[i], a], [keys[i + 1], b]]) if (k && !T) throw new Error('No thing registered with key "' + k + '". Registered: ' + Object.keys(S.things).join(', '));
  text += `Aman has nothing\nRiya has nothing\nAman has ${a.words[0]}\n` + (b ? `Riya has ${b.words[0]}\n` : '') + `Aman: यह देखो।\n` + (b ? `Riya: और यह।\n` : ''); } }
const film = S.buildFilm(S.parseStory(text), {});
writeFileSync(path.join(dir, 'film.json'), JSON.stringify(film));
const times = film.lines.map(L => ((L.a + L.b) / 2).toFixed(2));
const url = `http://127.0.0.1:4600/tools/lab/film.html?project=_lab/${name}` + (libs.length ? '&lib=' + encodeURIComponent(libs.map(l => '/' + l).join(',')) : '');
execFileSync('node', [path.join(ROOT, 'render.mjs'), url, path.join(dir, 'st'), '30', times.join(',')], { stdio: ['ignore', 'pipe', 'inherit'] });
times.forEach((t, i) => copyFileSync(path.join(dir, 'st', `t${String(Number(t)).replace('.', '_')}.png`), path.join(dir, 'st', `s${String(i).padStart(3, '0')}.png`)));
const rows = Math.ceil(times.length / cols);
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(dir, 'st', 's%03d.png'), '-vf', `scale=640:360,tile=${cols}x${rows}:padding=6:color=0x150f17`, '-frames:v', '1', path.join(dir, 'sheet.jpg')]);
console.log(`${times.length} stills (${cols} per row, in the order given) -> ${path.join(dir, 'sheet.jpg')}`);
