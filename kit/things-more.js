// Scriptly: more things. Things held in the hand, things worn, and things that stand on the ground beside a person.
// In the hand: drawn around (0,0), the hand. Worn: drawn in the rig's own coordinates. On the ground: (0,0) is the ground point.
// Where two things could both match the Hindi words of a story, the more exact one is registered first.
(function () {
const T = d => Story.thing(d);
// small drawing helpers (local to this file)
const P = (g, d, fill, more) => el('path', Object.assign({ d, fill: fill || 'none' }, more), g);
const R = (g, x, y, w, h, rx, fill, more) => el('rect', Object.assign({ x, y, width: w, height: h, rx: rx || 0, fill }, more), g);
const C = (g, cx, cy, r, fill, more) => el('circle', Object.assign({ cx, cy, r, fill }, more), g);
const E = (g, cx, cy, rx, ry, fill, more) => el('ellipse', Object.assign({ cx, cy, rx, ry, fill }, more), g);
const L = (g, d, stroke, w, more) => el('path', Object.assign({ d, fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, more), g);
const O = (c, w) => ({ stroke: shade(c, .62), 'stroke-width': w || 3, 'stroke-linejoin': 'round' });   // a thin outline, a darker shade of the fill
const heart = (x, y, s) => `M${x},${y + s} C${x - 1.7 * s},${y - .1 * s} ${x - .8 * s},${y - 1.4 * s} ${x},${y - .5 * s} C${x + .8 * s},${y - 1.4 * s} ${x + 1.7 * s},${y - .1 * s} ${x},${y + s}Z`;
const star = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (x + q * Math.sin(a)).toFixed(1) + ',' + (y - q * Math.cos(a)).toFixed(1); } return d + 'Z'; };
// a small flame with a soft glow, and its flicker
function flame(g, x, y, s) { const f = el('g', { transform: `translate(${x},${y}) scale(${s})` }, g), glow = C(f, 0, -18, 36, '#ffd27a', { opacity: .3 }), a = el('g', {}, f);
  P(a, 'M0,-48 C17,-25 16,0 0,0 C-16,0 -17,-25 0,-48Z', '#ff9a1f'); P(a, 'M0,-27 C8,-15 7,-3 0,-3 C-7,-3 -8,-15 0,-27Z', '#fff1a8'); return { a, glow }; }
function flicker(fl, t, ph) { const k = 1 + .1 * Math.sin(t * 13 + ph) + .06 * Math.sin(t * 31 + ph * 2);
  fl.a.setAttribute('transform', `skewX(${(5 * Math.sin(t * 7 + ph)).toFixed(2)}) scale(${(2 - k).toFixed(3)},${k.toFixed(3)})`); fl.glow.setAttribute('opacity', (.24 + .1 * Math.sin(t * 9 + ph)).toFixed(3)); }
const DARK = '#2b2430', STEEL = '#b9c1cc', STEEL2 = '#5b6470', GOLD = '#f2c14e', RED = '#e2334f', WHITE = '#ffffff';

// ======================= in the hand =======================
T({ key: 'shopping', name: 'Shopping bags', words: ['shopping bags', 'shopping bag', 'shopping', 'bags'], seen: 'शॉपिंग', arm: 12,
  make: g => { for (const [x, y, w, h, c, r] of [[-64, 36, 62, 84, '#ff7a45', -5], [2, 30, 64, 92, '#1fa89a', 4]]) { const b = el('g', { transform: `rotate(${r})` }, g);
      L(b, `M${x + 12},${y} Q${x + 14},6 0,0 Q${x + w - 14},6 ${x + w - 12},${y}`, shade(c, .55), 4);
      R(b, x, y, w, h, 3, c, O(c)); R(b, x, y, w, 14, 0, shade(c, .8)); C(b, x + w / 2, y + h / 2 + 8, 13, WHITE, { opacity: .9 }); } return {}; } });
T({ key: 'handbag', name: 'Handbag', words: ['handbag', 'hand bag', 'purse', 'bag'], seen: 'पर्स|हैंडबैग', arm: 12,
  make: g => { const c = '#b5334a'; L(g, 'M-28,44 Q-28,-4 0,-4 Q28,-4 28,44', '#6e1f2e', 8);
    P(g, 'M-46,38 h92 l8,62 q0,12 -12,12 h-84 q-12,0 -12,-12z', c, O(c)); P(g, 'M-46,38 h92 l4,26 q-50,26 -100,0z', shade(c, .78));
    C(g, 0, 76, 8, GOLD, O(GOLD, 2)); return {}; } });
T({ key: 'laptop', name: 'Laptop', words: ['laptop', 'computer'], seen: 'लैपटॉप', arm: 46,
  make: g => { R(g, -62, -96, 124, 84, 7, '#2b2f3a'); R(g, -54, -88, 108, 68, 3, '#7fc4f0'); P(g, 'M-54,-40 L-10,-88 h30 L-24,-20 h-30z', WHITE, { opacity: .25 });
    P(g, 'M-62,-12 h124 l16,20 h-156z', '#c9ced9', O('#c9ced9')); L(g, 'M-50,-4 h100 M-56,2 h112', '#8a909c', 3); return {}; } });
// ख़त but not ख़त्म or ख़तरा: the letter word only when no other Devanagari letter follows (ो is allowed, for ख़तों)
T({ key: 'letter', name: 'Letter', words: ['letter', 'love letter', 'envelope', 'chitthi', 'chithi', 'khat'], seen: 'चिट्ठी|लिफ़ाफ़ा|लिफाफा|(?:\\u0916\\u093c?|\\u0959)\\u0924(?![\\u0900-\\u094a\\u094c-\\u097f])', arm: 52,
  make: g => { R(g, -52, -70, 104, 72, 5, '#fff6df', { stroke: '#b89a5e', 'stroke-width': 3 }); L(g, 'M-52,-2 L-14,-36 M52,-2 L14,-36', '#d9c59a', 2.5); L(g, 'M-51,-67 L0,-28 L51,-67', '#b89a5e', 3);
    P(g, heart(0, -30, 13), RED); return {}; } });
T({ key: 'ring', name: 'Ring', words: ['ring', 'anguthi', 'angoothi'], seen: 'अंगूठी|अँगूठी', arm: 54, scale: 1.7,
  make: g => { const c = '#8e1f3b'; P(g, 'M-32,-30 L-26,-80 h52 L32,-30z', c, O(c)); P(g, 'M-24,-32 L-20,-73 h40 L24,-32z', '#f6dfe4');
    C(g, 0, -42, 13, 'none', { stroke: '#e8a81c', 'stroke-width': 6 }); P(g, 'M-9,-59 l9,-12 l9,12 l-9,9z', '#c9f1ff', { stroke: '#4aa6c9', 'stroke-width': 2 });
    R(g, -34, -32, 68, 36, 6, shade(c, 1.2), O(c)); R(g, -34, -32, 68, 9, 4, shade(c, .8)); return {}; } });
T({ key: 'bouquet', name: 'Bouquet', words: ['bouquet', 'flowers', 'guldasta', 'bunch of flowers'], seen: 'गुलदस्ता|गुलदस्ते|बुके', arm: 52,
  make: g => { P(g, 'M-56,-84 Q-34,-112 0,-70 Q34,-112 56,-84 L30,-56 h-60z', '#3f8f5a');
    for (const [x, y, r, c] of [[-34, -98, 22, RED], [34, -98, 22, '#9b5de5'], [0, -114, 25, '#ff8a1f'], [-17, -80, 18, '#ff5c8a'], [18, -80, 18, RED]]) { C(g, x, y, r, c, O(c, 2.5)); C(g, x, y, r * .35, '#ffe9a8'); }
    P(g, 'M-46,-78 L0,24 L46,-78 Q0,-50 -46,-78z', '#f3d6a4', O('#f3d6a4')); P(g, 'M0,-6 l-24,-13 v26z M0,-6 l24,-13 v26z', RED); C(g, 0, -6, 6, '#b3243b'); return {}; } });
T({ key: 'mithai', name: 'Mithai box', words: ['mithai', 'mithai box', 'sweets', 'sweet box', 'laddu', 'ladoo', 'laddoo'], seen: 'मिठाई|लड्डू', arm: 44,
  make: g => { const c = '#d62246'; P(g, 'M-50,-62 h100 l8,-46 h-116z', shade(c, 1.12), O(c)); L(g, 'M-50,-86 h100', GOLD, 5);
    P(g, 'M-62,-30 L-50,-62 h100 L62,-30z', '#fff1cf', O('#e0c48a'));
    for (let i = 0; i < 4; i++) C(g, -39 + i * 26, -47, 12.5, '#f59e1b', O('#f59e1b', 2.5));
    R(g, -62, -30, 124, 34, 4, c, O(c)); L(g, 'M-60,-13 h120', GOLD, 6, { 'stroke-linecap': 'butt' }); return {}; } });
T({ key: 'thali', name: 'Pooja thali', words: ['pooja thali', 'puja thali', 'pooja ki thali', 'aarti thali', 'aarti', 'thali'], seen: 'थाली', arm: 44, tick: (o, t) => flicker(o.fl, t, 1),
  make: g => { E(g, 0, -8, 72, 18, '#d9a520', O('#d9a520')); E(g, 0, -11, 60, 12, '#f6d568');
    for (const [x, y, c] of [[-42, -15, RED], [-27, -22, '#ff8a1f'], [-22, -9, WHITE]]) C(g, x, y, 9, c, O(c, 2));
    E(g, 38, -14, 13, 7, '#c81d3a'); P(g, 'M-19,-24 h38 q-2,17 -19,17 q-17,0 -19,-17z', '#b5541f', O('#b5541f', 2.5));
    return { fl: flame(g, 0, -24, .9) }; } });
T({ key: 'tiffin', name: 'Tiffin', words: ['tiffin', 'tiffin box', 'lunch box', 'lunchbox', 'dabba', 'lunch'], seen: 'टिफ़िन|टिफिन', arm: 12,
  make: g => { const c = '#c9d1d9', d = '#6f7a86'; L(g, 'M-39,36 Q-39,0 0,0 Q39,0 39,36 M-39,36 V126 M39,36 V126', d, 6);
    for (let i = 0; i < 3; i++) { R(g, -32, 36 + i * 31, 64, 29, 7, c, { stroke: d, 'stroke-width': 3 }); L(g, `M-22,${46 + i * 31} h24`, WHITE, 5); }
    R(g, -36, 26, 72, 12, 5, shade(c, .85), { stroke: d, 'stroke-width': 3 }); R(g, -42, 124, 84, 9, 4, d); return {}; } });
T({ key: 'colddrink', name: 'Cold drink', words: ['cold drink', 'colddrink', 'cold drinks', 'soft drink', 'cola', 'soda', 'drink'], seen: 'कोल्ड ड्रिंक|कोल्डड्रिंक|कोल्ड-ड्रिंक', arm: 54,
  make: g => { L(g, 'M2,-70 L8,-130 L30,-142', DARK, 9); L(g, 'M2,-70 L8,-130 L30,-142', WHITE, 5);
    P(g, 'M-18,8 v-58 q0,-16 9,-28 v-26 h18 v26 q9,12 9,28 v58 q0,5 -5,5 h-26 q-5,0 -5,-5z', '#4a2414', O('#4a2414')); R(g, -18, -46, 36, 26, 0, RED); L(g, 'M-12,-32 q6,-8 12,0 q6,8 12,0', WHITE, 3);
    R(g, -11, -108, 22, 7, 2, STEEL); return {}; } });
T({ key: 'bottle', name: 'Water bottle', words: ['water bottle', 'bottle', 'water', 'paani', 'pani'], seen: 'पानी की बोतल|बोतल', arm: 50,
  make: g => { P(g, 'M-19,6 v-66 q0,-14 9,-22 v-10 h20 v10 q9,8 9,22 v66 q0,6 -6,6 h-26 q-6,0 -6,-6z', '#bfe6fb', { stroke: '#2a7fb8', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    P(g, 'M-16,4 v-54 h32 v54 q0,5 -5,5 h-22 q-5,0 -5,-5z', '#49aee8'); R(g, -19, -42, 38, 24, 0, WHITE, { stroke: '#2a7fb8', 'stroke-width': 2 }); L(g, 'M-9,-30 h18', '#2f6fd6', 5);
    R(g, -12, -108, 24, 17, 4, '#1f5fd0'); return {}; } });
T({ key: 'juice', name: 'Juice', words: ['juice', 'juice glass', 'lassi', 'sharbat', 'nimbu pani'], seen: 'जूस|शरबत|शर्बत|लस्सी', arm: 50,
  make: g => { L(g, 'M4,-30 L24,-118', RED, 7); P(g, 'M-26,-80 h52 l-8,86 h-36z', WHITE, { opacity: .55 }); P(g, 'M-24,-60 h48 l-6,64 h-36z', '#ff9a1f');
    P(g, 'M-26,-80 h52 l-8,86 h-36z', 'none', { stroke: '#7d94a8', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    C(g, -25, -80, 15, '#ffc24d', { stroke: '#e07a00', 'stroke-width': 4 }); L(g, 'M-25,-92 v24 M-37,-80 h24', '#e07a00', 2); return {}; } });
T({ key: 'icecream', name: 'Ice cream', words: ['ice cream', 'icecream', 'ice cream cone', 'cone', 'kulfi'], seen: 'आइसक्रीम|आइस क्रीम|आईसक्रीम|कुल्फ़ी|कुल्फी', arm: 56,
  make: g => { P(g, 'M-24,-44 L0,26 L24,-44z', '#e0a458', O('#e0a458')); L(g, 'M-14,-30 L8,2 M2,-40 L16,-20 M14,-30 L-8,2 M-2,-40 L-16,-20', '#a8692a', 2.5);
    C(g, 0, -94, 24, '#fff1cf', O('#e0c48a')); C(g, 0, -60, 30, '#ff7fa8', O('#ff7fa8')); C(g, 0, -122, 9, RED, O(RED, 2)); return {}; } });
T({ key: 'samosa', name: 'Samosa plate', words: ['samosa', 'samose', 'samosas', 'samosa plate', 'plate', 'snacks', 'nashta'], seen: 'समोसा|समोसे', arm: 44,
  make: g => { E(g, 0, -6, 70, 16, WHITE, { stroke: '#a9a294', 'stroke-width': 3 }); E(g, 0, -8, 54, 10, '#ece6d8');
    for (const x of [-26, 20]) P(g, `M${x - 30},-10 Q${x - 6},-44 ${x + 2},-64 Q${x + 12},-40 ${x + 32},-10 Q${x},-2 ${x - 30},-10z`, '#e3a23a', O('#e3a23a'));
    E(g, 52, -12, 13, 7, '#3f9a3a', O('#3f9a3a', 2)); return {}; } });
T({ key: 'cake', name: 'Cake', words: ['cake', 'birthday cake'], seen: 'केक', arm: 44, tick: (o, t) => flicker(o.fl, t, 2),
  make: g => { E(g, 0, -4, 72, 13, WHITE, { stroke: '#a9a294', 'stroke-width': 3 }); R(g, -50, -56, 100, 52, 8, '#7b4a2d', O('#7b4a2d'));
    P(g, 'M-50,-48 q0,-8 8,-8 h84 q8,0 8,8 v10 q-12.5,16 -25,0 q-12.5,16 -25,0 q-12.5,16 -25,0 q-12.5,16 -25,0z', '#fff3e0');
    for (const x of [-30, 30]) C(g, x, -58, 8, RED); R(g, -5, -88, 10, 34, 3, '#3a86ff'); return { fl: flame(g, 0, -90, .55) }; } });
T({ key: 'chocolate', name: 'Chocolate', words: ['chocolate', 'chocolates', 'chocolate bar', 'choco', 'dairy milk'], seen: 'चॉकलेट|चाकलेट', arm: 56,
  make: g => { R(g, -28, -102, 56, 72, 5, '#6b3d22', O('#6b3d22')); L(g, 'M0,-100 v58 M-26,-80 h52 M-26,-60 h52', '#4a2915', 3);
    P(g, 'M-34,-46 l8,-8 l9,8 l9,-8 l8,8 l9,-8 l9,8 l8,-8 l8,8 v6 h-68z', '#d9dde3'); R(g, -32, -42, 64, 48, 4, '#6a2fb5', O('#6a2fb5')); L(g, 'M-30,-18 h60', GOLD, 7, { 'stroke-linecap': 'butt' }); return {}; } });
T({ key: 'balloons', name: 'Balloons', words: ['balloons', 'balloon', 'gubbare', 'gubbara'], seen: 'गुब्बारा|गुब्बारे', arm: 50, scale: 1.3,
  tick: (o, t) => o.b.forEach((b, i) => { const dx = 9 * Math.sin(t * 1.3 + i * 2.1), x = b.x + dx; b.g.setAttribute('transform', `translate(${x.toFixed(1)},${b.y}) rotate(${(dx * .7).toFixed(1)})`); b.s.setAttribute('d', `M0,0 Q${b.x * .2},${b.y * .5} ${x.toFixed(1)},${b.y + 50}`); }),
  make: g => { const b = [[-56, -196, RED], [0, -248, '#ffb81f'], [56, -196, '#2f7df0']].map(([x, y, c]) => ({ x, y, c, s: L(g, `M0,0 L${x},${y + 50}`, '#5b5560', 2.5) }));
    b.forEach(o => { o.g = el('g', { transform: `translate(${o.x},${o.y})` }, g); P(o.g, 'M-8,54 L0,42 L8,54z', shade(o.c, .75)); E(o.g, 0, 0, 37, 45, o.c, O(o.c)); E(o.g, -13, -16, 8, 13, WHITE, { opacity: .45, transform: 'rotate(20 -13 -16)' }); });
    return { b }; } });
T({ key: 'teddy', name: 'Teddy bear', words: ['teddy bear', 'teddy', 'teddybear', 'soft toy'], seen: 'टेडी', arm: 42,
  make: g => { const c = '#b9773f', l = '#ecc79a', o = O(c);
    for (const x of [-27, 27]) { C(g, x, -130, 14, c, o); C(g, x, -130, 6, l); }
    for (const x of [-40, 40]) E(g, x, -56, 14, 23, c, Object.assign({ transform: `rotate(${x < 0 ? 26 : -26} ${x} -56)` }, o));
    E(g, 0, -44, 37, 41, c, o); E(g, 0, -40, 21, 25, l);
    for (const x of [-27, 27]) { C(g, x, -6, 17, c, o); C(g, x, -6, 8, l); }
    C(g, 0, -106, 33, c, o); E(g, 0, -96, 15, 11, l); E(g, 0, -101, 5.5, 4, DARK); for (const x of [-13, 13]) C(g, x, -113, 4.5, DARK);
    P(g, heart(0, -62, 10), RED); return {}; } });
T({ key: 'guitar', name: 'Guitar', words: ['guitar'], seen: 'गिटार', arm: 34,
  make: gg => { const g = el('g', { transform: 'rotate(10)' }, gg), c = '#d98a3a'; R(g, -9, -170, 18, 132, 2, '#5a3320'); R(g, -14, -198, 28, 34, 5, DARK);
    P(g, 'M0,-50 C34,-50 38,-14 28,4 C52,18 56,92 0,92 C-56,92 -52,18 -28,4 C-38,-14 -34,-50 0,-50Z', c, O(c));
    C(g, 0, 14, 15, '#3b2418'); R(g, -18, 56, 36, 9, 2, '#3b2418'); L(g, 'M-4,-192 V60 M4,-192 V60', '#f4efe6', 1.5); return {}; } });
T({ key: 'mic', name: 'Mic', words: ['mic', 'mike', 'microphone'], seen: 'माइक', arm: 74, scale: 1.6,
  make: g => { P(g, 'M-10,-58 h20 l-4,70 h-12z', '#2b2f3a'); R(g, -13, -66, 26, 11, 3, RED);
    C(g, 0, -86, 24, STEEL, { stroke: STEEL2, 'stroke-width': 3 }); L(g, 'M-22,-86 h44 M-17,-100 Q0,-92 17,-100 M-17,-72 Q0,-80 17,-72', STEEL2, 2.5); return {}; } });
T({ key: 'camera', name: 'Camera', words: ['camera'], seen: 'कैमरा|कैमरे', arm: 58,
  make: g => { R(g, -22, -82, 44, 22, 5, '#2b2f3a'); R(g, -44, -75, 18, 10, 3, RED); R(g, -52, -66, 104, 68, 11, '#3a4050', O('#3a4050')); R(g, -51, -54, 102, 11, 0, '#8a909c');
    C(g, 0, -30, 27, '#cfd6e0', { stroke: STEEL2, 'stroke-width': 3 }); C(g, 0, -30, 18, '#1b2a4a'); C(g, -6, -36, 5, WHITE, { opacity: .8 }); R(g, 28, -42, 16, 10, 2, '#ffd98a'); return {}; } });
T({ key: 'keys', name: 'Keys', words: ['keys', 'key', 'chabi', 'chaabi', 'chabhi', 'keychain'], seen: 'चाबी|चाभी|चाबियाँ|चाबियां', arm: 46, scale: 1.9,
  make: g => { C(g, 0, 8, 15, 'none', { stroke: '#8a909c', 'stroke-width': 4 }); L(g, 'M-12,16 L-28,30', '#8a909c', 3); P(g, heart(-34, 40, 11), RED, O(RED, 2));
    for (const [r, c] of [[-28, '#c9d1d9'], [8, '#f2b91e']]) { const k = el('g', { transform: `rotate(${r} 0 8)` }, g);
      P(k, 'M-5,44 h10 v48 l-5,7 l-5,-7z M5,64 h9 v7 h-9z M5,76 h7 v7 h-7z', c, O(c, 2)); C(k, 0, 36, 14, c, O(c, 2)); C(k, 0, 31, 4.5, DARK); } return {}; } });
T({ key: 'wallet', name: 'Wallet', words: ['wallet', 'batua', 'batwa'], seen: 'बटुआ|वॉलेट|वालेट', arm: 52, scale: 1.55,
  make: g => { const c = '#7a4a26'; R(g, -32, -78, 58, 30, 2, '#86c98a', O('#3e8e41')); R(g, -44, -58, 88, 62, 9, c, O(c));
    L(g, 'M-36,-50 h72 M-36,-4 h72', shade(c, 1.6), 2, { 'stroke-dasharray': '5 5' }); P(g, 'M12,-38 h32 v24 h-32 q-9,-12 0,-24z', shade(c, .75)); C(g, 22, -26, 5, GOLD); return {}; } });
T({ key: 'money', name: 'Money', words: ['money', 'cash', 'paise', 'paisa', 'rupees', 'rupaye'], seen: 'नोटों|गड्डी', arm: 54,
  make: g => { for (const r of [-30, 30, 0]) { const n = el('g', { transform: `rotate(${r} 0 10)` }, g); R(n, -24, -110, 48, 106, 4, '#86c98a', O('#3e8e41')); R(n, -17, -103, 34, 92, 2, 'none', { stroke: '#3e8e41', 'stroke-width': 2 });
      C(n, 0, -64, 13, '#d8f0d0'); const t = el('text', { x: 0, y: -56, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 900, fill: '#2f7a35', 'font-family': 'sans-serif' }, n); t.textContent = '₹'; } return {}; } });
T({ key: 'file', name: 'File', words: ['file', 'files', 'folder', 'file folder', 'documents', 'papers', 'resume'], seen: 'फ़ाइल|फाइल', arm: 42,
  make: g => { const c = '#2a9d8f'; P(g, 'M-52,-86 h38 l8,10 h58 v22 h-104z', shade(c, .72)); R(g, -44, -78, 90, 30, 2, WHITE, { stroke: '#a9a294', 'stroke-width': 2 }); L(g, 'M-34,-69 h60', '#8a8f9c', 3);
    R(g, -52, -62, 104, 68, 5, c, O(c)); R(g, -30, -46, 60, 24, 3, WHITE); L(g, 'M-22,-38 h44 M-22,-30 h28', '#8a8f9c', 3); return {}; } });
T({ key: 'pen', name: 'Pen', words: ['pen', 'kalam', 'pencil'], seen: 'पेन|क़लम|कलम', arm: 58, scale: 1.8,
  make: gg => { const g = el('g', { transform: 'rotate(18)' }, gg); R(g, -7, -78, 14, 78, 3, '#2f6fd6', O('#2f6fd6', 2)); P(g, 'M-7,0 h14 l-7,20z', '#d9dde3', { stroke: '#6f7a86', 'stroke-width': 2, 'stroke-linejoin': 'round' }); P(g, 'M-2.5,13 h5 l-2.5,7z', DARK);
    R(g, -8, -98, 16, 28, 4, '#1c3f8a'); L(g, 'M10,-92 v32', GOLD, 4); return {}; } });
T({ key: 'diary', name: 'Diary', words: ['diary', 'dayri', 'dairy', 'notebook'], seen: 'डायरी', arm: 44,
  make: g => { const c = '#6b2d5c'; P(g, 'M-14,0 v26 l8,-8 l8,8 v-26z', RED); R(g, -36, -78, 80, 84, 6, '#f4efe6', { stroke: '#b9b2a4', 'stroke-width': 2 }); R(g, -44, -80, 82, 86, 7, c, O(c));
    R(g, -44, -80, 14, 86, 6, shade(c, .7)); P(g, heart(0, -40, 15), '#ff6b8a'); R(g, 22, -80, 8, 86, 0, GOLD); return {}; } });
T({ key: 'torch', name: 'Torch', words: ['torch', 'flashlight', 'torchlight', 'torch light'], seen: 'टॉर्च|टार्च', arm: 50,
  make: g => { P(g, 'M-22,-70 L-66,-196 h132 L22,-70z', '#ffe98a', { opacity: .58 }); R(g, -12, -44, 24, 54, 6, RED, O(RED));
    P(g, 'M-12,-44 L-23,-68 h46 L12,-44z', STEEL, { stroke: STEEL2, 'stroke-width': 3, 'stroke-linejoin': 'round' }); E(g, 0, -69, 23, 6, '#fff7c2', { stroke: STEEL2, 'stroke-width': 2 }); R(g, -4, -32, 8, 16, 3, DARK); return {}; } });
T({ key: 'candle', name: 'Candle', words: ['candle', 'candles', 'mombatti'], seen: 'मोमबत्ती', arm: 56, tick: (o, t) => flicker(o.fl, t, 0),
  make: g => { E(g, 0, 2, 32, 9, '#c9973a', O('#c9973a')); R(g, -14, -84, 28, 86, 5, '#fff3d6', { stroke: '#c9b48a', 'stroke-width': 3 }); P(g, 'M-13,-80 q7,24 12,0 q6,32 14,-2z', '#ffdc9c'); L(g, 'M0,-84 v-8', DARK, 3);
    return { fl: flame(g, 0, -90, .8) }; } });
T({ key: 'diya', name: 'Diya', words: ['diya', 'diyaa', 'deepak', 'oil lamp', 'clay lamp'], seen: 'दीया|दीये|दीपक', arm: 46, tick: (o, t) => flicker(o.fl, t, 3),
  make: g => { const c = '#b5541f'; P(g, 'M-46,-26 Q-44,10 0,10 Q40,10 60,-36 Q30,-18 -46,-26z', c, O(c)); E(g, -4, -21, 38, 6, '#e8a23a'); for (const x of [-26, -6, 14]) C(g, x, -5, 4, '#ffd98a');
    return { fl: flame(g, 38, -26, .8) }; } });
T({ key: 'kite', name: 'Kite', words: ['kite', 'patang'], seen: 'पतंग', arm: 76,
  make: g => { L(g, 'M0,0 V-40', '#f4efe6', 2); P(g, 'M0,-182 L68,-106 L0,-30 L-68,-106z', '#7b2cbf', O('#7b2cbf')); P(g, 'M0,-180 L66,-106 L0,-106z M0,-106 L-66,-106 L0,-32z', '#ff8a1f');
    L(g, 'M0,-180 V-32 M-66,-106 Q0,-152 66,-106', '#3b1a5c', 3); P(g, 'M0,-32 l-13,22 h26z', '#ff8a1f', O('#ff8a1f', 2)); return {}; } });
T({ key: 'bat', name: 'Cricket bat', words: ['cricket bat', 'bat', 'balla'], seen: 'बल्ला', arm: 30, scale: 1.6,
  make: gg => { const g = el('g', { transform: 'rotate(8)' }, gg), c = '#e8c98a'; R(g, -7, -52, 14, 68, 5, '#2f6fd6'); L(g, 'M-7,-34 h14 M-7,-20 h14 M-7,-6 h14', '#1c3f8a', 2);
    P(g, 'M-8,-48 L-20,-64 V-172 q0,-16 20,-16 q20,0 20,16 V-64 L8,-48z', c, O(c)); L(g, 'M0,-60 V-182', shade(c, .8), 2); R(g, -19, -104, 38, 11, 0, RED); return {}; } });
T({ key: 'football', name: 'Football', words: ['football', 'soccer ball', 'foot ball'], seen: 'फ़ुटबॉल|फुटबॉल|फुटबाल', arm: 44,
  make: g => { const cy = -44, R0 = 46, pt = (r, a) => `${(r * Math.sin(a)).toFixed(1)},${(cy - r * Math.cos(a)).toFixed(1)}`; let pent = '', spokes = '', rim = '';
    for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5; pent += (i ? 'L' : 'M') + pt(17, a); spokes += `M${pt(17, a)} L${pt(31, a)}`; rim += `M${pt(R0, a - .3)} L${pt(31, a)} L${pt(R0, a + .3)} A${R0},${R0} 0 0 0 ${pt(R0, a - .3)}Z`; }
    C(g, 0, cy, R0, WHITE, { stroke: DARK, 'stroke-width': 4 }); P(g, pent + 'Z', DARK); L(g, spokes, DARK, 3); P(g, rim, DARK); return {}; } });
T({ key: 'trophy', name: 'Trophy', words: ['trophy', 'prize', 'award', 'inaam'], seen: 'ट्रॉफ़ी|ट्रॉफी|ट्राफी', arm: 64,
  make: g => { const c = '#f2b91e', o = O(c); L(g, 'M-36,-118 q-30,0 -26,26 q4,22 32,22 M36,-118 q30,0 26,26 q-4,22 -32,22', shade(c, .72), 8);
    R(g, -8, -68, 16, 32, 0, c, o); P(g, 'M-38,-130 h76 q0,60 -38,66 q-38,-6 -38,-66z', c, o); R(g, -28, -40, 56, 12, 4, c, o); R(g, -36, -30, 72, 34, 5, '#5a3320', O('#5a3320'));
    P(g, star(0, -102, 15), WHITE); R(g, -20, -20, 40, 12, 2, c); return {}; } });
T({ key: 'frame', name: 'Photo frame', words: ['photo frame', 'photo', 'photograph', 'frame', 'picture', 'tasveer', 'tasvir'], seen: 'तस्वीर|फ़ोटो फ़्रेम|फोटो फ्रेम', arm: 48,
  make: g => { const c = '#8a5a2b'; R(g, -50, -104, 100, 108, 5, c, O(c)); R(g, -39, -93, 78, 86, 2, '#cfe8f5');
    P(g, 'M-37,-7 q0,-34 20,-34 q20,0 20,34z', '#3a86ff'); P(g, 'M-3,-7 q0,-32 20,-32 q20,0 20,32z', '#ff6b8a');
    C(g, -17, -54, 13, '#e0aa7c'); P(g, 'M-30,-56 a13,13 0 0 1 26,0z', '#17130f'); C(g, 17, -52, 13, '#c68a5e'); P(g, 'M4,-52 a13,13 0 0 1 26,0 v14 h-5 v-14 h-16 v14 h-5z', '#3b2418');
    P(g, heart(0, -80, 7), RED); return {}; } });
T({ key: 'ticket', name: 'Tickets', words: ['ticket', 'tickets', 'movie ticket', 'movie tickets', 'train ticket'], seen: 'टिकट', arm: 56,
  make: g => { for (const [r, c] of [[-16, '#ff9a1f'], [10, '#e63950']]) { const k = el('g', { transform: `rotate(${r})` }, g);
      P(k, 'M-30,-112 h60 v38 a9,9 0 0 0 0,18 v60 h-60 v-60 a9,9 0 0 0 0,-18z', c, O(c)); L(k, 'M-20,-65 h40', WHITE, 2.5, { 'stroke-dasharray': '5 5' }); P(k, star(0, -90, 12), WHITE);
      L(k, 'M-16,-42 h32 M-16,-28 h32 M-16,-14 h20', WHITE, 4, { opacity: .85 }); } return {}; } });
T({ key: 'popcorn', name: 'Popcorn', words: ['popcorn', 'popcorn tub'], seen: 'पॉपकॉर्न|पॉपकार्न', arm: 50,
  make: g => { for (const [x, y, r] of [[-30, -80, 14], [-8, -94, 15], [16, -92, 15], [34, -78, 13], [-18, -74, 13], [6, -76, 14], [24, -72, 12]]) C(g, x, y, r, '#fff3c4', { stroke: '#d9b648', 'stroke-width': 2.5 });
    P(g, 'M-42,-72 h84 l-10,78 h-64z', WHITE, { stroke: '#b3243b', 'stroke-width': 3, 'stroke-linejoin': 'round' }); P(g, 'M-41,-71 h16 l4,76 h-11z M-8,-71 h16 l-2,76 h-12z M25,-71 h16 l-9,76 h-11z', RED); return {}; } });
// ट्रे but not ट्रेन
T({ key: 'tray', name: 'Tray', words: ['tray', 'chai tray', 'tea tray', 'chai ki tray'], seen: 'ट्रे(?![\\u0900-\\u097f])', arm: 44,
  tick: (o, t) => o.steam.forEach((e, i) => { const x = i ? 36 : -36, ph = t * 1.4 + i * 2, s = (7 * Math.sin(ph)).toFixed(1); e.setAttribute('d', `M${x},-56 q${s},-12 0,-24 q${-s},-10 0,-22`); e.setAttribute('opacity', (.45 + .2 * Math.sin(ph * .7)).toFixed(2)); }),
  make: g => { const c = '#9a6534'; for (const x of [-36, 36]) { L(g, `M${x + 15},-38 q14,2 10,14 q-3,8 -14,6`, '#b9b2a4', 4); P(g, `M${x - 17},-48 h34 l-5,40 h-24z`, '#f4efe6', { stroke: '#b9b2a4', 'stroke-width': 3 }); E(g, x, -45, 13, 3.5, '#b8733a'); }
    R(g, -92, -20, 14, 20, 5, c, O(c)); R(g, 78, -20, 14, 20, 5, c, O(c)); R(g, -84, -10, 168, 14, 7, c, O(c));
    return { steam: [0, 1].map(i => L(g, `M${i ? 36 : -36},-56 v-40`, WHITE, 5)) }; } });
T({ key: 'broom', name: 'Broom', words: ['broom', 'jhadu', 'jhaadu', 'jharu'], seen: 'झाड़ू|झाडू', arm: 20,
  make: g => { const c = '#d9b25f'; P(g, 'M-13,60 L-54,206 Q0,222 54,206 L13,60z', c, O(c)); L(g, 'M-6,84 L-28,208 M0,84 V214 M6,84 L28,208', shade(c, .72), 2.5);
    R(g, -10, -46, 20, 112, 9, '#2a9d8f', O('#2a9d8f')); R(g, -15, 58, 30, 12, 4, RED); R(g, -18, 82, 36, 9, 4, RED); return {}; } });

// ======================= worn (the rig's own coordinates) =======================
T({ key: 'backpack', name: 'Backpack', words: ['backpack', 'bagpack', 'bag pack', 'school bag', 'college bag', 'rucksack', 'basta'], wear: 'body',
  make: g => { const c = '#e0562f', d = shade(c, .68);
    for (const s of [-1, 1]) { P(g, `M${s * 116},-500 V-548 Q${s * 116},-578 ${s * 88},-578 H${s * 40} V-552 Q${s * 104},-552 ${s * 104},-488 V-470 Q${s * 116},-482 ${s * 116},-500z`, c, O(c));
      L(g, `M${s * 62},-550 Q${s * 84},-470 ${s * 78},-322`, d, 26, { 'stroke-linecap': 'butt' }); L(g, `M${s * 62},-550 Q${s * 84},-470 ${s * 78},-322`, c, 19, { 'stroke-linecap': 'butt' }); R(g, s * 79 - 15, -420, 30, 16, 4, DARK); }
    L(g, 'M-74,-462 H74', DARK, 8); R(g, -13, -473, 26, 22, 5, '#4a4452'); return {}; } });
T({ key: 'garland', name: 'Garland', words: ['garland', 'mala', 'maala', 'varmala', 'jaimala', 'haar', 'phoolon ki mala'], wear: 'body',
  make: g => { for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16, c = i % 2 ? '#ff8a1f' : RED; C(g, (-66 * Math.cos(a)).toFixed(1), (-548 + 206 * Math.sin(a)).toFixed(1), 15, c, O(c, 2)); }
    P(g, 'M-9,-332 h18 l5,40 h-28z', GOLD, O(GOLD, 2)); C(g, 0, -338, 11, WHITE, O('#d9d0bb', 2)); return {}; } });
T({ key: 'headphones', name: 'Headphones', words: ['headphones', 'headphone', 'earphones', 'headset'], wear: 'head',
  make: g => { L(g, 'M-108,-664 Q-116,-800 0,-802 Q116,-800 108,-664', '#2b2f3a', 16);
    for (const s of [-1, 1]) { R(g, s < 0 ? -134 : 94, -702, 40, 86, 18, RED, O(RED)); R(g, s < 0 ? -100 : 86, -692, 14, 66, 7, '#2b2f3a'); } return {}; } });
T({ key: 'sunglasses', name: 'Sunglasses', words: ['sunglasses', 'sunglass', 'goggles', 'shades', 'kala chashma', 'dark glasses', 'cool glasses'], wear: 'face',
  make: g => { L(g, 'M-72,-672 L-100,-664 M72,-672 L100,-664 M-12,-670 Q0,-678 12,-670', '#15171f', 6);
    for (const s of [-1, 1]) { P(g, `M${s * 8},-680 H${s * 72} V-660 Q${s * 72},-630 ${s * 40},-630 Q${s * 8},-630 ${s * 8},-660z`, '#15171f'); L(g, `M${s * 40 - 14},-648 l14,-18`, WHITE, 5, { opacity: .45 }); } return {}; } });
T({ key: 'cap', name: 'Cap', words: ['cap', 'topi', 'hat'], wear: 'head',
  make: g => { const c = RED; P(g, 'M-112,-712 C-120,-796 -70,-826 0,-826 C70,-826 120,-796 112,-712 Q0,-742 -112,-712z', c, O(c));
    P(g, 'M-116,-722 Q0,-758 116,-722 L130,-702 Q0,-736 -130,-702z', shade(c, .68)); C(g, 0, -826, 8, shade(c, .68)); C(g, 0, -780, 18, WHITE); return {}; } });
T({ key: 'turban', name: 'Pagdi', words: ['turban', 'pagdi', 'pagri', 'safa', 'saafa', 'sehra'], wear: 'head',
  make: g => { const c = '#d7263d', d = shade(c, .7); P(g, 'M92,-730 q44,50 26,160 l-34,-12 q12,-80 -14,-120z', c, O(c));
    P(g, 'M-116,-706 C-150,-800 -80,-862 0,-862 C80,-862 150,-800 116,-706 Q0,-746 -116,-706z', c, O(c));
    L(g, 'M-120,-748 Q-10,-760 84,-846 M-108,-798 Q-30,-804 30,-858 M120,-748 Q50,-752 0,-800', d, 4);
    P(g, 'M-116,-706 Q0,-746 116,-706 L119,-730 Q0,-770 -119,-730z', GOLD);
    P(g, 'M0,-776 Q-24,-836 6,-902 Q32,-840 0,-776z', WHITE, { stroke: '#c9b48a', 'stroke-width': 2 }); C(g, 0, -776, 15, GOLD, O(GOLD)); C(g, 0, -776, 6, '#1fa89a'); return {}; } });
T({ key: 'helmet', name: 'Helmet', words: ['helmet'], wear: 'head',
  make: g => { const c = '#1f5fd0'; L(g, 'M-92,-610 Q0,-528 92,-610', DARK, 7);
    P(g, 'M-126,-650 C-140,-800 -76,-838 0,-838 C76,-838 140,-800 126,-650 L124,-604 Q108,-580 90,-594 L86,-704 Q0,-736 -86,-704 L-90,-594 Q-108,-580 -124,-604z', c, O(c));
    P(g, 'M-14,-837 h28 l4,90 h-36z', WHITE); P(g, 'M-88,-708 Q0,-740 88,-708 L96,-744 Q0,-780 -96,-744z', '#bfe6fb', { stroke: STEEL2, 'stroke-width': 3, 'stroke-linejoin': 'round' }); return {}; } });
T({ key: 'muffler', name: 'Muffler', words: ['muffler', 'scarf', 'stole'], wear: 'body',
  make: g => { const c = '#1f8f84', d = shade(c, .7); P(g, 'M-58,-500 l-12,150 h48 l8,-150z', c, O(c)); L(g, 'M-67,-374 h46 M-66,-392 h46', '#f4efe6', 6, { 'stroke-linecap': 'butt' }); L(g, 'M-64,-350 v16 M-52,-350 v16 M-40,-350 v16 M-28,-350 v16', d, 4);
    P(g, 'M-78,-566 Q-40,-526 0,-526 Q40,-526 78,-566 L96,-528 Q56,-468 0,-468 Q-56,-468 -96,-528z', c, O(c)); L(g, 'M-70,-528 Q0,-474 70,-528', d, 3); return {}; } });
T({ key: 'tie', name: 'Tie', words: ['tie', 'necktie'], wear: 'body',
  make: g => { const c = '#c81d3a'; for (const s of [-1, 1]) P(g, `M${s * 22},-534 L${s * 64},-552 L${s * 50},-500z`, WHITE, { stroke: '#a9a294', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    P(g, 'M-11,-508 h22 l12,144 l-23,28 l-23,-28z', c, O(c)); L(g, 'M-13,-470 l26,-17 M-16,-430 l32,-21 M-19,-390 l38,-25', shade(c, .68), 5, { 'stroke-linecap': 'butt' });
    P(g, 'M-16,-534 h32 l-6,28 h-20z', shade(c, .85), O(c)); return {}; } });
T({ key: 'stethoscope', name: 'Stethoscope', words: ['stethoscope', 'stetho', 'stethescope'], wear: 'body',
  make: g => { const d = '#2b2f3a'; L(g, 'M-46,-548 Q-62,-480 -52,-430 M46,-548 Q62,-470 44,-410', d, 9);
    L(g, 'M-52,-430 L-68,-384 M-52,-430 L-36,-384', '#aeb6c2', 6); C(g, -68, -380, 8, d); C(g, -36, -380, 8, d);
    C(g, 44, -392, 22, '#cfd6e0', { stroke: STEEL2, 'stroke-width': 5 }); C(g, 44, -392, 9, STEEL2); return {}; } });
T({ key: 'idcard', name: 'ID card', words: ['id card', 'id', 'icard', 'identity card', 'lanyard', 'badge'], wear: 'body',
  make: g => { L(g, 'M-46,-548 L0,-424 L46,-548', '#1f5fd0', 9); R(g, -9, -434, 18, 18, 3, '#2b2f3a');
    R(g, -36, -420, 72, 96, 7, WHITE, { stroke: '#8a909c', 'stroke-width': 3 }); P(g, 'M-36,-398 v-15 q0,-7 7,-7 h58 q7,0 7,7 v15z', '#1f5fd0');
    R(g, -26, -390, 28, 34, 3, '#bfe6fb'); C(g, -12, -378, 8, '#c68a5e'); P(g, 'M-24,-356 q0,-14 12,-14 q12,0 12,14z', '#2b2f3a');
    L(g, 'M10,-384 h18 M10,-370 h18 M-26,-342 h52', '#8a909c', 4); return {}; } });
T({ key: 'medal', name: 'Medal', words: ['medal', 'medals', 'gold medal'], wear: 'body',
  make: g => { L(g, 'M-44,-548 L0,-420 L44,-548', '#d7263d', 20, { 'stroke-linecap': 'butt' }); L(g, 'M-44,-548 L0,-420 L44,-548', WHITE, 6, { 'stroke-linecap': 'butt' });
    C(g, 0, -398, 34, '#f2b91e', O('#f2b91e', 4)); C(g, 0, -398, 24, 'none', { stroke: '#fff1a8', 'stroke-width': 3 }); P(g, star(0, -398, 16), WHITE); return {}; } });
T({ key: 'mask', name: 'Mask', words: ['mask', 'face mask', 'medical mask', 'surgical mask'], wear: 'face',
  make: g => { const c = '#8fd3e8'; L(g, 'M-72,-616 Q-98,-630 -98,-652 M72,-616 Q98,-630 98,-652 M-68,-588 Q-100,-600 -100,-640 M68,-588 Q100,-600 100,-640', WHITE, 4);
    P(g, 'M-74,-622 Q0,-638 74,-622 L70,-584 Q0,-556 -70,-584z', c, O(c)); L(g, 'M-66,-608 Q0,-622 66,-608 M-66,-594 Q0,-604 66,-594', shade(c, .7), 2.5); return {}; } });

// ======================= on the ground beside the person =======================
T({ key: 'suitcase', name: 'Suitcase', words: ['suitcase', 'luggage', 'trolley bag', 'trolley', 'attachi', 'saamaan', 'saman'], seen: 'सूटकेस|अटैची|ट्रॉली', ground: true, offset: 235,
  make: g => { const c = '#e76f2f'; L(g, 'M-28,-270 V-356 H28 V-270', '#6f7a86', 8); R(g, -36, -368, 72, 18, 9, '#2b2f3a'); for (const x of [-48, 48]) C(g, x, -13, 14, '#2b2f3a');
    R(g, -78, -276, 156, 258, 22, c, O(c, 4)); L(g, 'M-40,-250 V-44 M0,-250 V-44 M40,-250 V-44', shade(c, .78), 6); R(g, -24, -288, 48, 16, 6, '#2b2f3a'); return {}; } });
T({ key: 'bucket', name: 'Bucket', words: ['bucket', 'balti', 'baalti'], seen: 'बाल्टी', ground: true, offset: 245,
  make: g => { const c = RED; L(g, 'M-76,-156 Q0,-268 76,-156', '#8a909c', 8); P(g, 'M-80,-158 h160 l-18,150 q0,8 -10,8 h-104 q-10,0 -10,-8z', c, O(c, 4));
    E(g, 0, -158, 80, 17, shade(c, .72), O(c, 4)); E(g, 0, -156, 68, 11, '#7fc4f0'); P(g, 'M-56,-134 l10,116 h14 l-6,-116z', WHITE, { opacity: .3 }); return {}; } });
T({ key: 'bicycle', name: 'Bicycle', words: ['bicycle', 'cycle', 'saikil', 'cycal'], seen: 'साइकिल|साईकिल', ground: true, offset: 425,
  make: g => { const d = DARK, c = RED, W = 104;
    for (const x of [-150, 150]) { C(g, x, -W, W - 8, 'none', { stroke: d, 'stroke-width': 14 }); C(g, x, -W, W - 19, 'none', { stroke: '#aeb6c2', 'stroke-width': 4 }); L(g, `M${x - 84},${-W} h168 M${x},${-W - 84} v168 M${x - 60},${-W - 60} l120,120 M${x - 60},${-W + 60} l120,-120`, '#aeb6c2', 2); C(g, x, -W, 10, d); }
    L(g, 'M-150,-104 L-20,-104 L-54,-262 L-150,-104 M-54,-262 L105,-262 L-20,-104 M96,-296 L150,-104', c, 12);
    L(g, 'M-54,-262 L-60,-292', d, 8); L(g, 'M-92,-296 h66', d, 15); L(g, 'M96,-296 L92,-322 M64,-326 h52', d, 10);
    C(g, -20, -104, 20, d); L(g, 'M-20,-104 L8,-66 M-6,-64 h28', d, 7); return {}; } });
T({ key: 'scooter', name: 'Scooter', words: ['scooter', 'scooty', 'activa', 'bike'], seen: 'स्कूटर|स्कूटी', ground: true, offset: 370,
  make: g => { const c = '#1fa89a', d = DARK;
    for (const x of [-122, 128]) { C(g, x, -54, 54, d); C(g, x, -54, 26, '#aeb6c2'); C(g, x, -54, 9, d); }
    L(g, 'M106,-268 L96,-320', d, 10); L(g, 'M66,-324 h56', d, 13); L(g, 'M92,-324 L82,-364', d, 5); E(g, 78, -372, 17, 12, d);
    P(g, 'M-206,-150 Q-206,-206 -150,-210 L-28,-210 Q-12,-150 -4,-92 L-86,-80 Q-180,-84 -206,-150z', c, O(c, 4)); P(g, 'M-198,-212 Q-110,-246 -22,-216 L-28,-200 H-192z', d);
    R(g, -14, -106, 104, 22, 8, STEEL2); P(g, 'M66,-92 L92,-276 Q110,-290 130,-276 L150,-112 Q112,-80 66,-92z', c, O(c, 4)); P(g, 'M70,-104 Q128,-152 188,-96 L170,-84 Q128,-120 88,-84z', shade(c, .7));
    C(g, 126, -246, 17, '#fff1a8', { stroke: d, 'stroke-width': 3 }); R(g, -214, -178, 12, 24, 4, RED); return {}; } });
T({ key: 'dog', name: 'Dog', words: ['dog', 'puppy', 'kutta', 'doggy', 'doggie'], seen: 'कुत्ता|कुत्ते|पिल्ला|पिल्ले|डॉगी', ground: true, offset: 250,
  tick: (o, t) => o.tail.setAttribute('transform', `rotate(${(20 * Math.sin(t * 10)).toFixed(1)} 44 -46)`),
  make: g => { const c = '#d9984a', l = '#f6e2c0', e = '#8a5524', d = DARK, o = O(c), tail = L(g, 'M44,-46 Q104,-60 108,-128', c, 22);
    for (const x of [-56, 56]) E(g, x, -14, 32, 17, c, o);
    E(g, 0, -92, 72, 92, c, o); E(g, 0, -80, 36, 60, l); for (const x of [-22, 22]) R(g, x - 15, -112, 30, 112, 14, c, o);
    C(g, 0, -212, 62, c, o); for (const s of [-1, 1]) P(g, `M${s * 40},-266 Q${s * 106},-262 ${s * 96},-168 Q${s * 66},-176 ${s * 48},-218z`, e);
    E(g, 0, -190, 32, 24, l); E(g, 0, -202, 11, 8, d); for (const x of [-24, 24]) C(g, x, -226, 7.5, d); P(g, 'M-9,-180 h18 v10 q0,10 -9,10 q-9,0 -9,-10z', '#ff6b8a');
    L(g, 'M-44,-152 Q0,-134 44,-152', RED, 12); C(g, 0, -138, 9, GOLD); return { tail }; } });
T({ key: 'cat', name: 'Cat', words: ['cat', 'kitten', 'kitty', 'billi'], seen: 'बिल्ली', ground: true, offset: 230, scale: .85,
  make: g => { const c = '#7d8597', d = DARK, o = O(c); L(g, 'M40,-24 Q122,-10 112,-86', c, 20);
    P(g, 'M-58,0 Q-74,-100 -30,-150 h60 Q74,-100 58,0z', c, o); P(g, 'M-24,-20 Q-30,-100 0,-130 Q30,-100 24,-20z', WHITE);
    for (const x of [-22, 22]) E(g, x, -8, 20, 12, WHITE, { stroke: shade(c, .62), 'stroke-width': 3 });
    for (const s of [-1, 1]) { P(g, `M${s * 58},-200 L${s * 52},-264 L${s * 12},-226z`, c, o); P(g, `M${s * 48},-214 L${s * 46},-246 L${s * 26},-226z`, '#ffb3c1'); }
    E(g, 0, -182, 62, 50, c, o); for (const x of [-26, 26]) { E(g, x, -188, 11, 13, '#c8ec5a'); E(g, x, -188, 4, 11, d); }
    P(g, 'M-7,-170 h14 l-7,8z', '#ff8fab'); L(g, 'M0,-162 v6 M0,-156 q-8,8 -14,2 M0,-156 q8,8 14,2', d, 2.5);
    L(g, 'M-34,-166 l-46,-8 M-34,-158 l-46,6 M34,-166 l46,-8 M34,-158 l46,6', d, 2); return {}; } });
T({ key: 'plant', name: 'Plant pot', words: ['plant pot', 'flower pot', 'plant', 'gamla', 'paudha'], seen: 'गमला|गमले|पौधा|पौधे', ground: true, offset: 262,
  make: g => { const c = '#c8643c', a = '#3f9a5a', b = '#2f7d48';
    for (const s of [-1, 1]) { P(g, `M0,-124 Q${s * 100},-150 ${s * 138},-216 Q${s * 60},-222 0,-124z`, b); P(g, `M0,-124 Q${s * 76},-200 ${s * 92},-298 Q${s * 14},-250 0,-124z`, a, O(a)); }
    P(g, 'M0,-124 Q-40,-250 0,-348 Q40,-250 0,-124z', b, O(b)); L(g, 'M0,-130 V-320', shade(b, .75), 3);
    P(g, 'M-58,-112 h116 l-14,112 h-88z', c, O(c, 4)); R(g, -68, -132, 136, 26, 7, shade(c, 1.12), O(c, 4)); return {}; } });
})();
