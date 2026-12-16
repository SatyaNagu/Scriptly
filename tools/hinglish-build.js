// Builds kit/hinglish.js: a word list learned from real Hinglish/Hindi line pairs, plus words added by hand,
// and measures how well the finished converter does on lines it never learned from.
//   node tools/hinglish-build.js
// Sources: the five long scripts (tools/hinglish-test/script-pairs.json), Rishta Wali Chai (film/rishta/data.js),
// and the hand list in tools/hinglish-words.js. The test lines (tools/hinglish-test/own-set.json) are scored first
// WITHOUT being learned from, then added for the shipped file.
const fs = require('fs'), path = require('path');
const T = path.join(__dirname, 'hinglish-test'), STUDIO = path.join(__dirname, '..');
const DEV = /[ऀ-ॿ]/;
// a word, cleaned: lower case English letters, or Hindi letters without punctuation
const romWords = s => s.toLowerCase().replace(/\[[^\]]*\]/g, ' ').replace(/[<>]/g, '').replace(/[^a-z' ]+/g, ' ').replace(/'/g, '').split(/\s+/).filter(Boolean);
const devWords = s => s.replace(/\[[^\]]*\]/g, ' ').replace(/[^ऀ-ॿ ]+/g, ' ').replace(/[।॥]/g, ' ').split(/\s+/).filter(Boolean);

function pairsFrom() {
  const out = [];
  const sp = JSON.parse(fs.readFileSync(path.join(T, 'script-pairs.json'), 'utf8'));
  for (const k in sp) for (const [r, d] of sp[k]) out.push([r, d]);
  try { const s = fs.readFileSync(path.join(STUDIO, '..', 'film', 'rishta', 'data.js'), 'utf8'), F = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
    for (const p of F.phrases) if (p.rom && p.dev) out.push([p.rom, p.dev]); } catch (e) { console.log('rishta data skipped:', e.message); }
  return out;
}
// learn word -> Hindi spelling from lines whose word counts match one for one
function learn(pairs, into) {
  let used = 0;
  for (const [r, d] of pairs) { const a = romWords(r), b = devWords(d); if (!a.length || a.length !== b.length) continue; used++;
    a.forEach((w, i) => { const m = into[w] = into[w] || {}; m[b[i]] = (m[b[i]] || 0) + 1; }); }
  return used;
}
const pick = counts => { const out = {}; for (const w in counts) { const best = Object.entries(counts[w]).sort((x, y) => y[1] - x[1])[0]; out[w] = best[0]; } return out; };

const HAND = require('./hinglish-words.js');
const RULES = fs.readFileSync(path.join(__dirname, 'hinglish-rules.js'), 'utf8');
function build(words) {
  const dict = Object.assign({}, words, HAND);      // the hand list always wins: it holds the corrected spellings
  const src = `// Scriptly: Hindi typed in English letters ("Rishta dekhne gaya tha") -> Hindi letters for the voice ("रिश्ता देखने गया था").
// The voice reads Hindi letters well and English-letter Hindi badly, so every typed line goes through this first.
// Built by tools/hinglish-build.js from ${Object.keys(dict).length} words: learned from real script lines, plus a hand list. Do not edit the word list here.
(function (G) {
'use strict';
const DICT = ${JSON.stringify(dict)};
${RULES}
(G.Story = G.Story || {}).toDevanagari = toDevanagari;
})(typeof window !== 'undefined' ? window : globalThis);
`;
  return src;
}
// word accuracy of a converter on pairs it has not seen
function score(src, pairs) {
  const G = {}; new Function('window', src)(G); const conv = G.Story.toDevanagari;
  let ok = 0, all = 0; const misses = {};
  for (const [r, d] of pairs) { const got = devWords(conv(r)), want = devWords(d); if (got.length !== want.length) { all += want.length; const k = r + ' => ' + conv(r) + '  (want ' + d + ')'; misses[k] = 99; continue; }
    got.forEach((g, i) => { all++; if (g === want[i] || g.replace(/़/g, '') === want[i].replace(/़/g, '') || g.replace(/ँ/g, 'ं') === want[i].replace(/ँ/g, 'ं')) ok++; else { const k = romWords(r)[i] + ' -> ' + g + ' (want ' + want[i] + ')'; misses[k] = (misses[k] || 0) + 1; } }); }
  return { pct: ok / all * 100, ok, all, misses, conv };
}

const train = pairsFrom(), test = JSON.parse(fs.readFileSync(path.join(T, 'own-set.json'), 'utf8'));
const counts = {}; const used = learn(train, counts);
let src = build(pick(counts)); const held = score(src, test);
console.log(`learned from ${used} of ${train.length} script lines; ${Object.keys(counts).length} words`);
console.log(`HELD-OUT test (${test.length} lines it never saw): ${held.pct.toFixed(1)}% of ${held.all} words right`);
const top = Object.entries(held.misses).sort((a, b) => b[1] - a[1]).slice(0, +(process.argv[2] || 40));
console.log(top.map(([k, n]) => (n === 99 ? 'LINE ' : n + 'x ') + k).join('\n'));
// the shipped file also learns from the test lines
learn(test, counts); src = build(pick(counts));
const final = score(src, test);
fs.writeFileSync(path.join(STUDIO, 'kit', 'hinglish.js'), src, 'utf8');
console.log(`\nwrote kit/hinglish.js (${(src.length / 1024).toFixed(0)} KB). On the test lines after learning them too: ${final.pct.toFixed(1)}%`);
for (const s of ['Rishta dekhne gaya tha. Safed kurta pehen ke.', 'Baarish wali us shaam, main bus stop par akela khada tha.', 'Zyada khush mat ho, kitabein bheeg rahi thi!', 'Mummy ne kaha tha, bas chai dekar aa jana.',
  'Sach kahoon? Us din ke baad, maine kabhi chhatri nahi kharidi.', 'Tum phir chhatri bhool aaye?', 'Mujhe shaadi nahi karni thi... kisi anjaan se.', 'Aoo kasei hai', 'Rounie aur Riya college ke canteen mein mile. [laughter]'])
  console.log('  ' + s + '\n    ' + final.conv(s));
