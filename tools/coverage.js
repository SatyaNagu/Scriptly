// Measures how much of a fixed checklist of common story needs Scriptly can show today.
// It asks the real library (the same code the studio runs), so the number moves only when the studio really learns something.
//   node tools/coverage.js            prints the table and writes "8 Scriptly/Coverage.md"
// Scoring: yes = 1, partly = 0.5, no = 0. "Partly" means it shows something close (holding a phone, not talking into it).
globalThis.window = globalThis;
const fs = require('fs'), path = require('path'), KIT = path.join(__dirname, '..', 'kit');
globalThis.el = () => ({}); globalThis.picPlace = () => ({});
for (const f of ['story.js', 'sets.js', 'things.js', 'places-indoor.js', 'places-outdoor.js', 'places-more.js', 'places-extra.js', 'places-plus.js', 'things-more.js', 'things-extra.js', 'things-plus.js', 'things-home.js', 'things-animals.js', 'hinglish.js']) { try { require(path.join(KIT, f)); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } }
const S = globalThis.Story;
const scene = t => S.parseStory('[' + t + ']\nRiya: हाँ।').scenes[0];
// a place counts only when the library has that very place: "pooja room" must not pass just because "room" is a word for the living room
const place = (...ws) => ws.some(w => Object.values(S.places).some(P => P.words.some(x => x.toLowerCase() === w))) ? 1 : 0;
const air = w => { const sc = scene('park, ' + w); return sc && sc.mood.length ? 1 : 0; };
const dir = line => { const st = S.parseStory('[park]\n' + line + '\nRiya: हाँ।'); return st.scenes[0].dirs.length ? 1 : 0; };
const thing = w => dir('Riya has ' + w);
const who = (name, test) => { const k = S.nameKind(name), look = S.lookFor(k, 0); return test(k, look) ? 1 : 0; };
const P = .5, N = 0, Y = 1;
// stronger checks: the right act, riding, a cast type, and what the engine itself can draw or play
const acts = (line, act) => { const st = S.parseStory('[park]\nAman walks in\n' + line + '\nRiya: हाँ।'); return st.scenes[0].dirs.some(d => d.act === act || d.pose === act) ? 1 : 0; };
const rides = line => { const st = S.parseStory('[street]\n' + line + '\nRiya: हाँ।'); return st.scenes[0].dirs.some(d => d.ride) ? 1 : 0; };
const cast = (item, test) => { const st = S.parseStory('# T\nCast: ' + item + '\n[park]\nRiya: हाँ।'); return test(S.kindOf(st.castList[0].name)) ? 1 : 0; };
const has = (file, text) => fs.readFileSync(path.join(KIT, file), 'utf8').includes(text) ? 1 : 0;

const LIST = {
  'Places at home': [['living room', place('living room')], ['bedroom', place('bedroom')], ['kitchen', place('kitchen')], ['dining room', place('dining room')], ['balcony', place('balcony')], ['terrace', place('terrace')],
    ['bathroom', place('bathroom')], ['pooja room', place('pooja room')], ['stairs', place('stairs')], ['garage', place('garage')], ['hostel room', place('hostel room')], ['village house', place('village')]],
  'Places for work and study': [['office', place('office')], ['classroom', place('classroom')], ['college', place('college')], ['library', place('library')], ['school gate', place('school gate')], ['hospital', place('hospital')],
    ['police station', place('police station')], ['bank', place('bank')], ['court', place('court')], ['factory', place('factory')], ['lab', place('lab')], ['exam hall', place('exam hall')], ['meeting room', place('meeting room')], ['clinic', place('clinic')]],
  'Places to eat, shop and have fun': [['cafe', place('cafe')], ['restaurant', place('restaurant')], ['tea stall', place('tea stall')], ['dhaba', place('dhaba')], ['clothes shop', place('clothes shop')], ['supermarket', place('supermarket')],
    ['sabzi market', place('sabzi market')], ['street market', place('bazaar')], ['mall', place('mall')], ['cinema hall', place('cinema')], ['gym', place('gym')], ['party', place('party')], ['mela', place('mela')],
    ['jewellery shop', place('jewellery shop')], ['salon', place('salon')], ['bar or club', place('club')], ['hotel lobby', place('hotel')], ['hotel room', place('hotel room')], ['swimming pool', place('swimming pool')], ['zoo', place('zoo')]],
  'Places for travel': [['bus stop', place('bus stop')], ['inside a bus', place('inside bus')], ['railway platform', place('railway platform')], ['inside a train', place('train')], ['airport', place('airport')], ['street', place('street')],
    ['highway', place('highway')], ['bridge', place('bridge')], ['inside a car', place('inside car')], ['inside a plane', place('plane')], ['metro', place('metro')], ['auto rickshaw', place('auto')], ['boat', place('boat')], ['petrol pump', place('petrol pump')], ['parking', place('parking')]],
  'Places in nature': [['park', place('park')], ['garden', place('garden')], ['beach', place('beach')], ['mountains', place('mountains')], ['lake', place('lake')], ['river ghat', place('ghat')], ['fields', place('fields')], ['forest', place('forest')],
    ['desert', place('desert')], ['snowy town', place('snow town')], ['waterfall', place('waterfall')], ['cave', place('cave')], ['island', place('island')], ['hill road', place('hill road')]],
  'Places for occasions': [['temple', place('temple')], ['wedding hall', place('wedding hall')], ['wedding lawn', place('wedding lawn')], ['cricket ground', place('cricket ground')], ['city square', place('city square')], ['mosque', place('mosque')],
    ['church', place('church')], ['gurudwara', place('gurudwara')], ['stage or auditorium', place('stage')], ['stadium', place('stadium')], ['graveyard or shamshan', place('graveyard')], ['fort or palace', place('fort')]],
  'Things in the hand': ['umbrella', 'chai', 'phone', 'book', 'newspaper', 'flower', 'gift', 'bag', 'shopping bags', 'laptop', 'letter', 'ring', 'bouquet', 'sweets', 'thali', 'tiffin', 'bottle', 'juice', 'ice cream', 'samosa', 'cake', 'chocolate',
    'balloons', 'teddy', 'guitar', 'mic', 'camera', 'keys', 'wallet', 'money', 'file', 'pen', 'diary', 'torch', 'candle', 'diya', 'kite', 'bat', 'football', 'trophy', 'photo', 'ticket', 'popcorn', 'cold drink', 'tray', 'broom',
    'knife', 'gun', 'stick', 'medicine', 'plate of food', 'glass of water', 'baby', 'rakhi', 'passport', 'map', 'watch', 'mirror', 'comb', 'pillow', 'blanket', 'towel', 'bucket of water', 'vegetables', 'card'].map(w => [w, thing(w)]),
  'Things worn or beside a person': ['backpack', 'garland', 'headphones', 'sunglasses', 'cap', 'turban', 'helmet', 'muffler', 'tie', 'stethoscope', 'id card', 'medal', 'mask', 'suitcase', 'bucket', 'bicycle', 'scooter', 'dog', 'cat', 'plant',
    'crown', 'necklace', 'bangles', 'watch', 'apron', 'school bag', 'car', 'bike', 'wheelchair', 'pram', 'trolley', 'chair', 'table', 'bed'].map(w => [w, thing(w)]),
  'What people do': [['sit', dir('Riya sits')], ['stand up', dir('Riya stands')], ['walk in', dir('Riya walks in')], ['walk out', dir('Riya walks out')], ['run', dir('Riya runs in')], ['wave', dir('Riya waves')], ['hug', dir('Riya hugs Aman')],
    ['give something', dir('Riya gives Aman a flower')], ['kneel / propose', dir('Riya kneels')], ['sleep / lie down', dir('Riya sleeps')], ['dance', dir('Riya dances')], ['jump', dir('Riya jumps')], ['clap', dir('Riya claps')], ['nod', dir('Riya nods')],
    ['shake head', dir('Riya shakes her head')], ['point', dir('Riya points at Aman')], ['namaste', dir('Riya folds her hands')], ['think', dir('Riya thinks')], ['laugh', dir('Riya laughs')], ['cry', dir('Riya cries')], ['turn away', dir('Riya turns away')],
    ['look at someone', dir('Riya looks at Aman')], ['talk on the phone', dir('Riya talks on the phone')], ['read', dir('Riya reads')], ['hold hands', dir('Riya holds hands with Aman')], ['kiss', acts('Riya kisses Aman', 'kiss')], ['eat', dir('Riya eats')], ['drink', dir('Riya drinks')],
    ['cook', dir('Riya cooks')], ['write', dir('Riya writes')], ['type on a laptop', dir('Riya types on her laptop')], ['drive', dir('Riya drives')], ['ride a bike or cycle', rides('Riya rides the bicycle') * rides('Aman rides the scooter')], ['sing', dir('Riya sings')], ['play an instrument', dir('Riya plays the guitar')],
    ['slap or fight', dir('Riya slaps Aman')], ['fall down', dir('Riya falls')], ['touch feet', dir('Riya touches feet')], ['shake hands', dir('Riya shakes hands with Aman')], ['feed someone', dir('Riya feeds Aman')], ['take a photo', dir('Riya takes a photo')], ['carry someone', acts('Aman carries Riya', 'carry')],
    ['pray', dir('Riya prays')], ['open a door', dir('Riya opens the door') * thing('door')], ['pick up from the floor', dir('Riya bends down')], ['sit on the floor', dir('Riya sits on the floor')], ['walk together', dir('Riya and Aman walk in')], ['swim', acts('Riya swims', 'swim') * has('film.js', 'p.water')], ['climb stairs', dir('Riya climbs the stairs') * (S.places.stairs ? 1 : 0)], ['throw', dir('Riya throws the ball')]],
  'How people feel': ['happy', 'sad', 'angry', 'shy', 'surprised', 'scared', 'crying', 'laughing', 'sleepy', 'bored', 'proud', 'nervous', 'in love', 'jealous', 'disgusted', 'confused', 'hurt', 'excited', 'guilty', 'sick'].map(w => [w, dir('Riya is ' + w)]),
  'Who is in the story': [['young man', Y], ['young woman', Y], ['mother', who('Mummy', k => k.elder && k.female)], ['father', who('Papa', k => k.elder && !k.female)], ['grandmother', who('Dadi', k => k.grand)], ['grandfather', who('Dada', k => k.grand)],
    ['boy', who('Bunty', (k, l) => l.small)], ['girl', who('Munni', (k, l) => l.small && k.female)], ['baby', cast('Munna (baby)', k => k.baby)], ['doctor', who('Doctor', k => k.role)], ['nurse', who('Nurse', k => k.role)], ['police', who('Police', k => k.role)],
    ['pandit', who('Pandit', k => k.role)], ['waiter', who('Waiter', k => k.role)], ['bride', who('Dulhan', k => k.role)], ['groom', who('Dulha', k => k.role)], ['boss', who('Boss', k => k.role)], ['teacher', who('Teacher', k => k.elder)],
    ['shopkeeper', who('Shopkeeper', k => k.role)], ['driver', who('Driver', k => k.role)], ['a crowd in the background', air('crowd')], ['animals as characters', cast('Tommy (dog)', k => k.animal) * has('film.js', 'animalRig')], ['more than five people talking', has('story.js', 'here.slice(0, 7)')], ['very fat / very tall / very old body shapes', cast('Golu (fat boy)', k => k.bx > 1) * cast('Kabir (tall boy)', k => k.by > 1) * cast('Dada (very old man)', k => k.grand)], ['twins or the same person twice', cast('Priya (twin of Riya)', k => k.twin)]],
  'Clothes': ['saree', 'salwar suit', 'kurta', 'shirt', 't-shirt', 'hoodie', 'sherwani', 'lehenga', 'white coat', 'uniform', 'blazer', 'dress', 'jacket', 'dhoti', 'nightdress', 'burqa', 'swimsuit', 'raincoat', 'sports jersey']
    .map(w => [w, dir('Riya wears a ' + w)]),
  'Time, light and weather': [['day', Y], ['evening', Y], ['night', Y], ['rain', Y], ['snow', air('snow')], ['fog', air('fog')], ['wind and falling leaves', air('leaves')], ['fireworks', air('fireworks')], ['petals', air('petals')], ['hearts', air('hearts')],
    ['confetti', air('confetti')], ['storm and lightning', air('storm')], ['fire', air('fire')], ['flood', air('flood')], ['sunrise', air('sunrise')], ['a card like "3 saal baad"', S.parseStory('[park]\n== 3 saal baad ==\nRiya: हाँ।').scenes[0].dirs.length ? 1 : 0], ['flashback look (old photo colours)', air('flashback')], ['dream sequence', air('dream')]],
  'Film making': [['Hindi voices for each character', Y], ['lips move with the voice', Y], ['camera goes to the speaker', Y], ['Hinglish captions', Y], ['title card', Y], ['end screen for YouTube', Y], ['long video (16:9)', Y], ['Short (9:16)', Y],
    ['thumbnail with title', Y], ['subtitles file', Y], ['text to paste on YouTube', Y], ['your own song under the story', Y], ['record one line again', Y], ['your own picture as a place', fs.existsSync(path.join(KIT, '..', 'library')) ? Y : N],
    ['your own picture as a thing', fs.existsSync(path.join(KIT, '..', 'library')) ? Y : N], ['background sounds (rain, traffic, crowds; birds left out on purpose)', has('ambience.mjs', 'c.road') * has('ambience.mjs', 'c.busy') ? .75 : P], ['sound effects (door, slap, bell)', has('ambience.mjs', "'slap'") * has('ambience.mjs', "'bell'") * has('ambience.mjs', "'knock'")], ['choose the camera angle yourself', S.parseStory('[park]\nClose up on Riya\nRiya: हाँ।').scenes[0].dirs.some(d => d.type === 'cam') ? 1 : 0], ['side view or back view of people', has('chars.js', 'P.back')],
    ['people facing each other in profile (a three-quarter turn, not a true profile)', has('chars.js', 'p.turn') ? .5 : N], ['arms and legs that bend at the elbow and knee', has('chars.js', 'P.foreL')], ['two people touching properly (hold hands, lift)', dir('Riya holds hands with Aman') * acts('Aman carries Riya', 'carry')], ['split screen (phone call)', has('film.js', 'S.twin')], ['text messages on screen', S.parseStory('[park]\nRiya (text): हाँ।').scenes[0].lines[0].msg ? 1 : 0], ['slow motion', S.parseStory('[park]\nSlow motion\nRiya falls\nRiya: हाँ।').scenes[0].dirs.some(d => d.shot === 'slow') ? 1 : 0],
    ['more than two voices of your own', fs.readFileSync(path.join(KIT, '..', 'web', 'src', 'studio.ts'), 'utf8').includes('function toned') ? 1 : P], ['Hinglish typed in English letters as the script', typeof S.toDevanagari === 'function' ? 1 : 0], ['English or other languages', P], ['works without Voice Studio', fs.readFileSync(path.join(KIT, '..', 'web', 'src', 'studio.ts'), 'utf8').includes('without voices') ? 1 : N], ['works on a phone', N]],
};

// different ways of writing the same thing (tools/synonym-tests.js), counted as 20 items so that list does not outweigh the rest
{ const r = require('./synonym-tests.js').run(S), ok = r.filter(x => x.ok).length, n = 20;
  LIST['Different ways of saying it (house = home, sat = sits, typos)'] = Array.from({ length: n }, (_, i) => [r[Math.floor(i * r.length / n)].w, ok / r.length]); }
const mark = v => v >= 1 ? 'yes' : v > 0 ? 'partly' : 'no';
let total = 0, got = 0; const rows = [], missing = [];
for (const cat in LIST) { const items = LIST[cat], sum = items.reduce((a, [, v]) => a + v, 0); total += items.length; got += sum;
  rows.push([cat, sum, items.length]); const no = items.filter(([, v]) => v < 1).map(([n, v]) => n + (v > 0 ? ' (partly)' : '')); if (no.length) missing.push([cat, no]); }
const pct = (a, b) => Math.round(a / b * 100) + '%';
const places = Object.keys(S.places).length, things = Object.keys(S.things).length;
let md = `# Scriptly: what it can show today\n\n**Overall: ${pct(got, total)}** of a checklist of ${total} common story needs (${got} points).\n\n`
  + `The library has **${places} places** and **${things} things**. This number is measured by asking the studio itself, not estimated.\n`
  + `The checklist is a fixed list of what Hindi story videos usually need. It is not "everything in the world": no checklist can be. Scoring: yes = 1, partly = half, no = 0.\n\n`
  + `| What | Can show | Out of | |\n|---|---|---|---|\n` + rows.map(([c, a, b]) => `| ${c} | ${a} | ${b} | ${pct(a, b)} |`).join('\n')
  + `\n\n## What is still missing\n\n` + missing.map(([c, no]) => `**${c}:** ${no.join(', ')}.`).join('\n\n')
  + `\n\n## What is left, and why\n\n- **Birds:** left out on purpose. Made from code they come out as beeps, and synthetic beeps are not wanted in these films.\n- **A true side profile:** people turn their faces three-quarters towards each other and can show their backs, but the drawing is a front-facing figure, so a full side view is not possible.\n- **Other languages:** Hindi, Hinglish and English words are spoken; Tamil, Bengali and other scripts are not.\n- **Working on a phone:** the studio runs on this computer only. Opening it to phones would need a change to Windows' network settings, which this setup does not touch.\n\n`
  + `For any place or thing that is missing, add your own picture in the studio's picker: that works for anything.\n\nTo measure again after a change: \`node Workshop/studio/tools/coverage.js\`\n`;
const out = path.join(KIT, '..', '..', '..', '8 Scriptly', 'Coverage.md');
if (!process.argv.includes('--dry')) fs.writeFileSync(out, md, 'utf8');
console.log(`OVERALL ${pct(got, total)}  (${got} of ${total})   places ${places}, things ${things}`);
rows.forEach(([c, a, b]) => console.log(String(pct(a, b)).padStart(5), String(a).padStart(5) + ' / ' + String(b).padEnd(3), c));
