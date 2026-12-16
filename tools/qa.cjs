// Scriptly's own checker: builds a story's film exactly as the studio does, saves its plan, takes stills of it
// in the real film page (headless Chrome, through render.mjs) and lays them out on contact sheets with their times.
// Nothing is voiced or rendered to video: it is only for looking.
//   node tools/qa.cjs <story.txt> [every=2] [from] [to]      (the studio must be running on port 4600)
// Prints the lines it did not understand, the scenes, and where the sheets went.
const fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const ROOT = path.join(__dirname, '..'), KIT = path.join(ROOT, 'kit');
globalThis.window = globalThis; globalThis.el = () => ({}); globalThis.picPlace = () => ({}); globalThis.HEART = ''; globalThis.shade = x => x;
for (const f of ['story.js', 'sets.js', 'things.js', 'places-indoor.js', 'places-outdoor.js', 'places-more.js', 'places-extra.js', 'places-plus.js',
  'things-more.js', 'things-extra.js', 'things-plus.js', 'things-home.js', 'things-animals.js', 'hinglish.js']) require(path.join(KIT, f));

const [file, everyArg, fromArg, toArg] = process.argv.slice(2);
const text = fs.readFileSync(file, 'utf8'), name = path.basename(file).replace(/\.[^.]+$/, '');
const story = Story.parseStory(text), film = Story.buildFilm(story, {});
film.sig = 'qa';

// lines the studio did not understand (every row should belong to a scene, a direction, a line or the cast)
const rows = new Set(); story.scenes.forEach(s => { if (!s.auto) rows.add(s.row); s.dirs.forEach(d => rows.add(d.row)); s.script.forEach(e => { if (e.row != null) rows.add(e.row); }); });
film.lines.forEach(l => rows.add(l.row)); story.castList.forEach(c => rows.add(c.row)); if (story.castRow >= 0) rows.add(story.castRow);
const lost = text.split('\n').map((l, i) => [l, i]).filter(([l, i]) => l.trim() && !rows.has(i) && !/^#/.test(l.trim()));
console.log(`${name}: ${film.DURATION.toFixed(1)} s, ${film.scenes.length} scenes, ${film.lines.length} lines`);
console.log('scenes: ' + film.scenes.map(s => `${s.set}[${(s.mood || []).join(',')}] ${s.here.join('+')}`).join(' | '));
if (lost.length) console.log('NOT UNDERSTOOD:\n  ' + lost.map(([l, i]) => `${i + 1}: ${l}`).join('\n  ')); else console.log('every line understood');

const dir = path.join(ROOT, 'projects', '_qa', name), shots = path.join(dir, 'shots');
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(shots, { recursive: true });
fs.writeFileSync(path.join(dir, 'film.json'), JSON.stringify(film));
const every = Number(everyArg || 2), t0 = Number(fromArg || 0.6), t1 = Math.min(Number(toArg || film.DURATION), film.DURATION - .05), times = [];
for (let t = t0; t <= t1 + 1e-6; t += every) times.push(Math.round(t * 100) / 100);
execFileSync(process.execPath, [path.join(ROOT, 'render.mjs'), `http://127.0.0.1:4600/kit/film.html?project=_qa/${name}`, shots, '10', times.join(',')], { stdio: ['ignore', 'ignore', 'inherit'] });

// contact sheets: 4 across, 4 down, each still labelled with its time and the line being said
const py = `
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
shots, out, film = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3], encoding='utf-8'))
times = [float(x) for x in sys.argv[4].split(',')]
try: font = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 22)
except Exception: font = ImageFont.load_default()
def line_at(t):
    cur = None
    for L in film['lines']:
        if L['a'] - .3 <= t: cur = L
    if not cur: return ''
    if cur.get('journey'): return 'JOURNEY'
    if cur.get('card'): return 'CARD ' + cur['card']
    return ((cur.get('who') or '') + ': ' if cur.get('who') else '') + (cur.get('rom') or '(acting)')
cells, n = [], 0
for t in times:
    f = os.path.join(shots, 't' + (str(t) if '.' in str(t) else str(t)).replace('.', '_') + '.png')
    if not os.path.exists(f):
        f2 = os.path.join(shots, 't' + str(int(t)) + '.png') if t == int(t) else f
        f = f2 if os.path.exists(f2) else None
    cells.append((t, f))
pages = [cells[i:i + 16] for i in range(0, len(cells), 16)]
for pi, page in enumerate(pages):
    sheet = Image.new('RGB', (1920, 1080), (20, 14, 24)); d = ImageDraw.Draw(sheet)
    for k, (t, f) in enumerate(page):
        x, y = (k % 4) * 480, (k // 4) * 270
        if f: sheet.paste(Image.open(f).convert('RGB').resize((480, 270)), (x, y))
        d.rectangle([x, y, x + 479, y + 26], fill=(0, 0, 0))
        d.text((x + 6, y + 2), f'{t:.1f}s  ' + line_at(t)[:38], fill=(255, 220, 120), font=font)
    p = os.path.join(out, f'sheet-{pi + 1}.jpg'); sheet.save(p, quality=88); print(p)
`;
const out = execFileSync('python', ['-c', py, shots, dir, path.join(dir, 'film.json'), times.join(',')], { encoding: 'utf8' });
console.log(out.trim());
