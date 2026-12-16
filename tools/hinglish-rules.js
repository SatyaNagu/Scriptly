// ---- sound rules, for words that are not in the list (names, rare words)
const CONS = [['chh', 'छ'], ['ksh', 'क्ष'], ['cch', 'च्छ'], ['kh', 'ख'], ['gh', 'घ'], ['ch', 'च'], ['jh', 'झ'], ['th', 'थ'], ['dh', 'ध'], ['ph', 'फ'], ['bh', 'भ'], ['sh', 'श'],
  ['k', 'क'], ['g', 'ग'], ['c', 'क'], ['j', 'ज'], ['t', 'त'], ['d', 'द'], ['n', 'न'], ['p', 'प'], ['b', 'ब'], ['m', 'म'], ['y', 'य'], ['r', 'र'], ['l', 'ल'], ['v', 'व'], ['w', 'व'],
  ['s', 'स'], ['h', 'ह'], ['z', 'ज़'], ['f', 'फ़'], ['q', 'क़'], ['x', 'क्स']];
const VOW = [['aa', 'आ', 'ा'], ['ai', 'ऐ', 'ै'], ['au', 'औ', 'ौ'], ['ee', 'ई', 'ी'], ['ii', 'ई', 'ी'], ['oo', 'ऊ', 'ू'], ['uu', 'ऊ', 'ू'], ['ei', 'ए', 'े'], ['ey', 'ए', 'े'], ['ae', 'ऐ', 'ै'],
  ['a', 'अ', ''], ['i', 'इ', 'ि'], ['u', 'उ', 'ु'], ['e', 'ए', 'े'], ['o', 'ओ', 'ो']];
function ruleWord(w) {
  // pieces: consonants and vowels, longest spelling first
  const P = []; let i = 0;
  while (i < w.length) { let hit = null;
    for (const [s, d] of CONS) if (w.startsWith(s, i)) { hit = { c: true, s, d }; break; }
    if (!hit) for (const [s, ind, m] of VOW) if (w.startsWith(s, i)) { hit = { c: false, s, ind, m }; break; }
    if (!hit) { i++; continue; }
    // a doubled t or d is said with the tongue back: chhutti, gaddi, chitthi
    if (hit.c && P.length && P[P.length - 1].c && (P[P.length - 1].s === 't' && (hit.s === 't' || hit.s === 'th') || P[P.length - 1].s === 'd' && (hit.s === 'd' || hit.s === 'dh'))) {
      P[P.length - 1].d = P[P.length - 1].s === 't' ? 'ट' : 'ड'; hit = Object.assign({}, hit, { d: { t: 'ट', th: 'ठ', d: 'ड', dh: 'ढ' }[hit.s] }); }
    P.push(hit); i += hit.s.length; }
  let out = '';
  for (let j = 0; j < P.length; j++) { const p = P[j], prev = P[j - 1], next = P[j + 1];
    if (!p.c) { // a vowel: a sign after a consonant, the full letter elsewhere
      // an "a" right before another vowel is long: sunao, aaoge
      if (prev && prev.c) { let m = p.m; if (!next || (p.s === 'a' && next && !next.c)) { if (p.s === 'a') m = 'ा'; else if (!next && p.s === 'i') m = 'ी'; else if (!next && p.s === 'u') m = 'ू'; } out += m; }
      else out += !next && p.s === 'a' && j > 0 ? 'आ' : p.ind;
      continue; }
    // n or m closing a syllable before another consonant is the nasal dot: hindi, sundar, kambal
    if (prev && !prev.c && next && next.c && ((p.s === 'n' && /^(k|kh|g|gh|ch|chh|j|jh|t|th|d|dh)$/.test(next.s)) || (p.s === 'm' && /^(p|ph|b|bh)$/.test(next.s)))) { out += 'ं'; continue; }
    out += p.d;
    if (next && next.c && !(next.s === 'h' && p.s.length === 1 && 'kgcjtdpbs'.includes(p.s))) out += '्';
  }
  return out;
}
// ---- a whole line
function word(w) {
  const key = w.toLowerCase().replace(/'/g, '');
  if (DICT[key]) return DICT[key];
  if (key.includes('-')) return key.split('-').map(word).join(' ');
  // common endings on a known stem: "dekhkar", "chaiwala", "ladkiyan"
  for (const [end, dev] of [['kar', 'कर'], ['wala', 'वाला'], ['wali', 'वाली'], ['wale', 'वाले'], ['on', 'ों'], ['iyan', 'ियाँ'], ['iyon', 'ियों'], ['na', 'ना'], ['ne', 'ने'], ['ta', 'ता'], ['ti', 'ती'], ['te', 'ते']])
    if (key.length > end.length + 2 && key.endsWith(end) && DICT[key.slice(0, -end.length)]) return DICT[key.slice(0, -end.length)] + dev;
  // future and polite endings, on any stem
  for (const [end, dev] of [['aungi', 'ाऊँगी'], ['aunga', 'ाऊँगा'], ['ungi', 'ूँगी'], ['unga', 'ूँगा'], ['enge', 'ेंगे'], ['oge', 'ोगे'], ['ogi', 'ोगी'], ['aiye', 'ाइए'], ['ijiye', 'ीजिए'], ['iye', 'िए']])
    if (key.length > end.length && key.endsWith(end) && /[bcdfghjklmnpqrstvwxyz]$/.test(key.slice(0, -end.length))) { const st = key.slice(0, -end.length); return (DICT[st] || ruleWord(st)) + dev; }
  return ruleWord(key);
}
function toDevanagari(text) {
  if (!text) return text;
  // [laughter] and other tags stay as they are; Hindi letters stay as they are
  return text.split(/(\[[^\]]*\])/).map(part => {
    if (/^\[[^\]]*\]$/.test(part)) return part;
    // "ki" after "laga", "pata hai", "socha" and the like joins two thoughts: कि, not की
    let s = part.replace(/[A-Za-z][A-Za-z'-]*/g, word).replace(/(लगा|लगी|लगता|लगती|सोचा|सोची|कहा|बोला|बोली|बताया|पता है|पता था|पता नहीं|देखा|सुना|माना|चाहता|चाहती|चाहिए|मालूम|उम्मीद है|डर था|डर है|शायद|ताकि|इतना|ऐसा) की(?= )/g, '$1 कि');
    // a full stop ends a sentence with a danda, but "..." and decimals stay
    s = s.replace(/(^|[^.\d])\.(?!\.|\d)/g, '$1।');
    return s;
  }).join('');
}
