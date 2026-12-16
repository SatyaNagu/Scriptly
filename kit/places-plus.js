// Scriptly: a fifth set of places. Same rules as kit/sets.js: everything stands behind the floor line (y 860),
// people stand in front, and the wall behind the heads (y 480 to 700) stays calm so faces read clearly.
(function () {
const P = def => Story.place(def);
const rect = (g, x, y, w, h, fill, extra) => el('rect', Object.assign({ x, y, width: w, height: h, fill }, extra || {}), g);
const path = (g, d, fill, extra) => el('path', Object.assign({ d, fill }, extra || {}), g);
const dot = (g, cx, cy, r, fill, extra) => el('circle', Object.assign({ cx, cy, r, fill }, extra || {}), g);
const wall = (g, c1, c2) => rect(g, 0, 0, W, FLOOR, grad([c1, c2]));
const night = L => L === 'night';
const label = (g, x, y, s, size, fill, bg) => { if (bg) rect(g, x - s.length * size * .33 - 24, y - size - 8, s.length * size * .66 + 48, size + 30, bg, { rx: 10 }); el('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-family': 'Figtree, sans-serif', 'font-weight': 800, 'font-size': size, fill, 'letter-spacing': 2 }, g).textContent = s; };
function shelves(g, x, y, w, rows, colors) { for (let r = 0; r < rows; r++) { rect(g, x, y + r * 110 + 90, w, 12, '#8a5a3c'); for (let i = 0; i * 46 < w - 20; i++) rect(g, x + 10 + i * 46, y + r * 110 + 30, 36, 60, colors[(i + r) % colors.length], { rx: 8 }); } }
function crenel(g, x, y, w, c) { for (let i = 0; i * 60 < w; i++) rect(g, x + i * 60, y - 40, 36, 42, c); }
function shopFront(g, L, seed, awn) { const up = sky(g, 0, 0, W, 760, L, seed); rect(g, 0, 700, W, 160, night(L) ? '#3b4258' : '#cfc3ad');
  for (let i = 0; i < 14; i++) rect(g, i * 140, 90, 140, 60, i % 2 ? awn : '#fff', { opacity: .95 }); path(g, `M0,150 ${Array.from({ length: 28 }, (_, i) => `q35,${i % 2 ? -26 : 26} 70,0`).join(' ')} V150Z`, awn); return up; }

P({ key: 'fort', name: 'Fort', words: ['fort', 'qila', 'kila', 'old fort', 'castle', 'kile', 'किला', 'क़िला'], glow: '#d9a45a', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}; const up = sky(g, 0, 0, W, 760, L, 151); const c = night(L) ? '#6a5a50' : '#c9935a', c2 = night(L) ? '#5a4a42' : '#b07a48';
    rect(g, 0, 330, W, 530, c); crenel(g, 0, 330, W, c); for (const x of [160, 860, 1560]) { rect(g, x, 200, 220, 660, c2); crenel(g, x, 200, 220, c2); dot(g, x + 110, 330, 30, '#3a2a22'); }
    path(g, 'M820,860 V560 Q960,420 1100,560 V860Z', '#3a2a22'); path(g, 'M850,860 V575 Q960,460 1070,575 V860Z', night(L) ? '#151a30' : '#5a3d2b');
    for (let r = 0; r < 6; r++) for (let i = 0; i < 24; i++) rect(g, i * 84 + (r % 2) * 42, 400 + r * 76, 80, 4, '#000', { opacity: .08 }); floorBand(g, ['#d8c3a0', '#c2a87e'], '#000', .08);
    R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'palace', name: 'Palace', words: ['palace', 'mahal', 'rajmahal', 'royal palace', 'haveli palace', 'mehel', 'महल', 'राजमहल'], glow: '#f2c14e', seat: 'armchair',
  build(g, mood) { const R = {}; wall(g, '#f6e3c4', '#ecd0a4');
    for (const x of [140, 760, 1380]) { path(g, `M${x},860 V300 Q${x + 200},120 ${x + 400},300 V860Z`, '#e8c48a'); path(g, `M${x + 40},860 V320 Q${x + 200},170 ${x + 360},320 V860Z`, '#f9ecd2'); }
    for (const x of [340, 960, 1580]) { dot(g, x, 200, 38, '#f2c14e'); path(g, `M${x},120 v-50`, 'none', { stroke: '#e0b03a', 'stroke-width': 6 }); for (let i = 0; i < 6; i++) dot(g, x - 60 + i * 24, 250, 6, '#d93a3a'); }
    rect(g, 0, 740, W, 120, '#b82a3a'); for (let i = 0; i < 40; i++) path(g, `M${i * 50},740 l25,22 l25,-22`, 'none', { stroke: '#f2c14e', 'stroke-width': 4 });
    for (const x of [560, 1360]) { rect(g, x - 18, 380, 36, 360, '#e0b03a'); dot(g, x, 370, 30, '#f2c14e'); }
    floorBand(g, ['#e9d9bd', '#d6c29e'], '#b08a5a', .15); R.people = el('g', {}, g); return R; } });

P({ key: 'monument', name: 'Monument', words: ['monument', 'taj mahal', 'taj', 'white monument', 'marble monument', 'maqbara', 'mausoleum', 'heritage', 'heritage site', 'smarak', 'स्मारक', 'मक़बरा'], glow: '#e9eef6', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}; const up = sky(g, 0, 0, W, 760, L, 161); const m = night(L) ? '#c8cde0' : '#f7f5f0';
    rect(g, 560, 420, 800, 330, m); path(g, 'M700,420 Q700,180 960,140 Q1220,180 1220,420Z', m); rect(g, 950, 60, 20, 90, '#d9c8a0'); dot(g, 960, 60, 14, '#d9c8a0');
    path(g, 'M880,750 V540 Q960,460 1040,540 V750Z', night(L) ? '#4a5270' : '#d6d0c4'); for (const x of [640, 1220]) path(g, `M${x},750 V600 Q${x + 30},560 ${x + 60},600 V750Z`, '#d6d0c4');
    for (const x of [420, 1500]) { rect(g, x, 250, 40, 500, m); dot(g, x + 20, 240, 30, m); }
    rect(g, 0, 750, W, 110, night(L) ? '#2a3a5a' : '#9cc3e6'); rect(g, 0, 750, W, 8, '#fff', { opacity: .5 }); floorBand(g, ['#e6dfd2', '#cfc6b6'], '#000', .06);
    R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'viewpoint', name: 'Viewpoint', words: ['viewpoint', 'view point', 'hill top', 'hilltop', 'cliff', 'valley view', 'lookout', 'sunset point', 'pahadi ki choti', 'चोटी'], glow: '#f2a774', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}; const up = sky(g, 0, 0, W, 760, L, 171);
    path(g, 'M0,560 Q240,420 520,520 Q800,620 1100,470 Q1400,330 1920,500 V760 H0Z', night(L) ? '#2a3360' : '#8fb0d6', { opacity: .8 });
    path(g, 'M0,640 Q300,540 640,620 Q980,700 1320,580 Q1640,480 1920,600 V760 H0Z', night(L) ? '#1f3a33' : '#6f9e7a');
    for (let i = 0; i < 4; i++) path(g, `M${200 + i * 480},${700 - i * 10} q60,-30 120,0`, 'none', { stroke: '#fff', 'stroke-width': 6, opacity: .5 });
    rect(g, 0, 700, W, 160, night(L) ? '#3a3f55' : '#a3a8b1'); rect(g, 0, 640, W, 14, '#6a4430', { rx: 6 }); for (let x = 20; x < W; x += 120) rect(g, x, 640, 14, 80, '#6a4430');
    floorBand(g, ['#9aa1ad', '#7f8693'], '#000', .1); R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'railtrack', name: 'Railway track', words: ['railway track', 'rail track', 'railway line', 'patri', 'railway crossing', 'level crossing', 'tracks', 'rail line', 'पटरी', 'रेलवे लाइन'], glow: '#c9a46a', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}; const up = sky(g, 0, 0, W, 700, L, 181);
    path(g, 'M0,600 Q480,520 960,580 Q1440,640 1920,560 V700 H0Z', night(L) ? '#1f3a33' : '#7fa87a'); rect(g, 0, 660, W, 200, night(L) ? '#4a4440' : '#b8a68a');
    for (let x = -40; x < W; x += 70) rect(g, x, 700, 46, 140, '#6a4430', { transform: `skewX(-6)` }); rect(g, 0, 728, W, 14, '#9aa0b0'); rect(g, 0, 800, W, 14, '#9aa0b0');
    for (const x of [300, 1500]) { rect(g, x, 380, 16, 330, '#3a3f55'); path(g, `M${x - 40},400 l96,40 M${x - 40},440 l96,-40`, 'none', { stroke: '#d93a3a', 'stroke-width': 14 }); }
    const sig = dot(g, 1520, 360, 18, '#d93a3a'); rect(g, 1505, 340, 30, 60, '#23262f', { rx: 8, opacity: .0 });
    for (let i = 0; i < 9; i++) path(g, `M${120 + i * 220},610 v-50`, 'none', { stroke: '#4a4f5a', 'stroke-width': 6 }); path(g, 'M0,575 Q960,545 1920,575', 'none', { stroke: '#4a4f5a', 'stroke-width': 3 });
    floorBand(g, ['#a89a80', '#8f8268'], '#000', .1); R.people = el('g', {}, g); R.update = t => { up(t); sig.setAttribute('opacity', Math.floor(t * 2) % 2 ? 1 : .35); }; return R; } });

P({ key: 'teagarden', name: 'Tea garden', words: ['tea garden', 'tea estate', 'chai bagan', 'tea plantation', 'plantation', 'munnar', 'assam garden', 'चाय बागान'], glow: '#5fae6a', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}; const up = sky(g, 0, 0, W, 620, L, 191);
    path(g, 'M0,460 Q360,340 760,420 Q1160,500 1520,380 Q1760,300 1920,360 V760 H0Z', night(L) ? '#1d3a2c' : '#4f9a5a');
    for (let r = 0; r < 6; r++) { const y = 470 + r * 58; path(g, `M0,${y} ${Array.from({ length: 16 }, (_, i) => `q${60},${-28} 120,0`).join(' ')} V${y + 40} H0Z`, r % 2 ? (night(L) ? '#24473a' : '#3f8a4a') : (night(L) ? '#2a5040' : '#5fae6a')); }
    for (const x of [260, 1680]) { path(g, `M${x},800 v-300`, 'none', { stroke: '#6a4430', 'stroke-width': 20 }); dot(g, x, 470, 110, night(L) ? '#1f3a33' : '#3f7f4a'); }
    rect(g, 0, 800, W, 60, '#a8855a'); floorBand(g, ['#b89870', '#9c7c56'], '#000', .08); R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'sweetshop', name: 'Sweet shop', words: ['sweet shop', 'mithai shop', 'mithai ki dukaan', 'halwai', 'mithai dukan', 'sweets shop', 'confectionery', 'मिठाई की दुकान', 'हलवाई'], glow: '#f2a541', seat: 'stool',
  build(g, mood) { const R = {}; const up = shopFront(g, lightOf(mood), 201, '#d93a3a'); label(g, 960, 215, 'MITHAI', 50, '#fff', '#b82a2a');
    rect(g, 180, 250, 1560, 460, '#fff6e6'); for (let r = 0; r < 3; r++) { rect(g, 220, 300 + r * 130, 1480, 14, '#e0b03a'); for (let i = 0; i < 16; i++) { const x = 250 + i * 92, y = 280 + r * 130;
      if ((i + r) % 3 === 0) { for (let k = 0; k < 4; k++) dot(g, x + 20 + (k % 2) * 22, y + 10 - Math.floor(k / 2) * 16, 12, '#f2a541'); } else if ((i + r) % 3 === 1) { rect(g, x, y - 20, 56, 30, '#f6c7d4', { rx: 6 }); rect(g, x, y - 26, 56, 8, '#c0c0c0'); } else { path(g, `M${x + 28},${y - 30} q-26,10 -14,26 q14,10 28,0 q12,-16 -14,-26z`, '#f28c38'); } } }
    rect(g, 140, 700, 1640, 160, '#e9dcc3'); rect(g, 140, 700, 1640, 18, '#c9a46a'); floorBand(g, ['#d9c8a8', '#c2ad88'], '#000', .08); R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'bakery', name: 'Bakery', words: ['bakery', 'cake shop', 'pastry shop', 'cake wala', 'bakers', 'बेकरी', 'केक की दुकान'], glow: '#f6c7d4', seat: 'chair',
  build(g, mood) { const R = {}; wall(g, '#fbe4ec', '#f6d0dc'); for (let i = 0; i < 20; i++) rect(g, i * 96, 0, 48, FLOOR, '#fff', { opacity: .35 }); label(g, 960, 110, 'BAKERY', 64, '#b8456a', '#fff');
    rect(g, 160, 380, 1600, 330, '#ffffff', { rx: 18, opacity: .85 }); for (let i = 0; i < 6; i++) { const x = 300 + i * 260; rect(g, x - 70, 560, 140, 90, '#f6e2c0', { rx: 10 }); rect(g, x - 70, 540, 140, 30, ['#ff8fa3', '#f2d16b', '#b4a5ff', '#7fd6c2', '#fff', '#ff8fa3'][i], { rx: 10 }); dot(g, x, 528, 12, '#d93a3a'); }
    for (let i = 0; i < 8; i++) { const x = 240 + i * 205; path(g, `M${x},470 l30,-50 l30,50z`, '#e0b07a'); }
    rect(g, 120, 710, 1680, 150, '#f6d0dc'); rect(g, 120, 710, 1680, 16, '#e8a5b8'); floorBand(g, ['#f4e6ea', '#e6d0d8'], '#b8456a', .06); R.people = el('g', {}, g); return R; } });

P({ key: 'flowershop', name: 'Flower shop', words: ['flower shop', 'florist', 'phool ki dukaan', 'phoolwala', 'flower market', 'phool mandi', 'फूलों की दुकान', 'फूल वाला'], glow: '#ff8fa3', seat: 'stool',
  build(g, mood) { const R = {}; const up = shopFront(g, lightOf(mood), 211, '#3f8f5a'); label(g, 960, 215, 'PHOOL', 50, '#fff', '#2f6f45');
    rect(g, 160, 250, 1600, 460, '#f4efe6'); for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const x = 230 + i * 128, y = 330 + r * 130, c = ['#ff4f7b', '#f2c14e', '#ffffff', '#b45cff', '#f28c38'][(i + r) % 5];
      path(g, `M${x - 40},${y + 70} l12,-60 h56 l12,60z`, '#b5653f'); for (let k = 0; k < 5; k++) dot(g, x - 24 + k * 12, y + 4 - (k % 2) * 16, 14, c); path(g, `M${x - 20},${y + 14} l-12,-10 M${x + 20},${y + 14} l12,-10`, 'none', { stroke: '#3f8f5a', 'stroke-width': 6 }); }
    rect(g, 140, 700, 1640, 160, '#e2d6c0'); floorBand(g, ['#d9ccb2', '#c4b598'], '#000', .08); R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'chaatstall', name: 'Chaat stall', words: ['chaat stall', 'chaat', 'pani puri', 'golgappa', 'gol gappe', 'puchka', 'street food', 'chaat wala', 'bhel puri', 'chaat corner', 'गोलगप्पे', 'चाट', 'पानी पूरी'], glow: '#f28c38', seat: 'stool',
  build(g, mood) { const L = lightOf(mood), R = {}; const up = sky(g, 0, 0, W, 760, L, 221); rect(g, 0, 640, W, 220, night(L) ? '#3b4258' : '#c8bfae');
    rect(g, 560, 420, 800, 300, '#d93a3a', { rx: 16 }); rect(g, 560, 420, 800, 40, '#f2c14e'); label(g, 960, 520, 'CHAAT', 60, '#fff'); for (const x of [600, 1310]) rect(g, x, 200, 14, 230, '#3a3f55');
    path(g, 'M540,210 H1380 L1340,150 H580Z', '#f2c14e'); for (let i = 0; i < 12; i++) path(g, `M${560 + i * 70},210 q35,30 70,0`, '#d93a3a');
    for (let i = 0; i < 4; i++) { dot(g, 700 + i * 160, 410, 46, '#c8ccd6'); for (let k = 0; k < 5; k++) dot(g, 680 + i * 160 + (k % 3) * 16, 400 - Math.floor(k / 3) * 14, 11, '#e0b07a'); }
    const bulbs = [0, 1, 2, 3, 4, 5, 6, 7].map(i => dot(g, 620 + i * 96, 230, 9, '#fff1a8'));
    floorBand(g, ['#bfb4a0', '#a89c86'], '#000', .1); R.people = el('g', {}, g); R.update = t => { up(t); bulbs.forEach((b, i) => b.setAttribute('opacity', .5 + .5 * Math.sin(t * 4 + i))); }; return R; } });

P({ key: 'mehendi', name: 'Mehendi / Haldi', words: ['mehendi', 'mehndi', 'haldi', 'haldi ceremony', 'mehendi function', 'mehndi night', 'sangeet night', 'ladies sangeet', 'मेहंदी', 'हल्दी'], glow: '#f2c14e', seat: 'stool',
  build(g, mood) { const R = {}; wall(g, '#fff4c4', '#ffe08a');
    for (let i = 0; i < 14; i++) { path(g, `M${i * 140 + 70},0 V${200 + (i % 3) * 40}`, 'none', { stroke: '#f28c38', 'stroke-width': 10 }); for (let k = 0; k < 6; k++) dot(g, i * 140 + 70, 30 + k * 32, 14, k % 2 ? '#f2c14e' : '#f28c38'); }
    for (let i = 0; i < 10; i++) path(g, `M${i * 200},300 q100,80 200,0`, 'none', { stroke: '#3f8f5a', 'stroke-width': 8 });
    rect(g, 700, 420, 520, 320, '#f28c38', { rx: 30 }); rect(g, 730, 450, 460, 260, '#ffd34d', { rx: 24 }); for (let i = 0; i < 6; i++) dot(g, 760 + i * 80, 460, 22, '#ff4f7b');
    for (const x of [300, 1620]) { path(g, `M${x - 60},740 h120 l-20,-90 h-80z`, '#b5653f'); for (let k = 0; k < 7; k++) dot(g, x - 40 + (k % 4) * 26, 620 - Math.floor(k / 4) * 26, 16, '#f2c14e'); }
    rect(g, 0, 740, W, 120, '#f6c75a'); floorBand(g, ['#f2c14e', '#e0aa30'], '#a87a20', .12); R.people = el('g', {}, g); return R; } });

P({ key: 'postoffice', name: 'Post office', words: ['post office', 'dak ghar', 'daak ghar', 'post', 'courier', 'letter box', 'post box', 'डाकघर', 'पोस्ट ऑफिस'], glow: '#d93a3a', seat: 'bench',
  build(g, mood) { const R = {}; wall(g, '#f1e3c8', '#e3cfa8'); label(g, 960, 110, 'POST OFFICE', 58, '#fff', '#b82a2a');
    rect(g, 220, 260, 1480, 440, '#c9a46a'); for (let i = 0; i < 4; i++) { const x = 300 + i * 360; rect(g, x, 300, 280, 220, '#e9f3f7', { opacity: .8 }); rect(g, x, 300, 280, 14, '#8a5a3c'); rect(g, x + 100, 470, 80, 50, '#3a3f55'); }
    rect(g, 1500, 520, 120, 220, '#d93a3a', { rx: 40 }); rect(g, 1520, 580, 80, 14, '#23262f'); path(g, 'M1500,560 Q1560,500 1620,560', '#b82a2a');
    for (let i = 0; i < 10; i++) rect(g, 330 + i * 36, 560, 28, 20, ['#fff', '#f6c7d4', '#cfe6f5'][i % 3], { transform: `rotate(${(i % 3 - 1) * 8} ${344 + i * 36} 570)` });
    rect(g, 200, 700, 1520, 160, '#8a5a3c'); floorBand(g, ['#cbbfa6', '#b3a68a'], '#000', .08); R.people = el('g', {}, g); return R; } });

P({ key: 'nursery', name: "Kids' room", words: ['kids room', "kid's room", 'children room', 'nursery', 'baby room', 'bachon ka kamra', 'playroom', 'play room', 'बच्चों का कमरा'], glow: '#9cc3e6', seat: 'stool',
  build(g, mood) { const L = lightOf(mood), R = {}; wall(g, '#dff1fb', '#cfe6f5'); for (let i = 0; i < 30; i++) dot(g, (i * 263) % W, 60 + (i * 97) % 380, 10, ['#f2c14e', '#ff8fa3', '#7fd6c2'][i % 3], { opacity: .6 });
    const up = windowPane(g, 1300, 160, 300, 240, L, 231);
    rect(g, 200, 520, 520, 220, '#ffd34d', { rx: 20 }); rect(g, 200, 470, 30, 270, '#f28c38'); rect(g, 690, 470, 30, 270, '#f28c38'); for (let i = 0; i < 8; i++) rect(g, 250 + i * 56, 480, 14, 120, '#f28c38');
    for (let i = 0; i < 5; i++) { const x = 900 + i * 90; rect(g, x, 690 - (i % 2) * 60, 70, 70, ['#d93a3a', '#2f6fd6', '#3f8f5a', '#f2c14e', '#b45cff'][i], { rx: 8 }); }
    dot(g, 1460, 640, 70, '#c98a5a'); dot(g, 1410, 585, 26, '#c98a5a'); dot(g, 1510, 585, 26, '#c98a5a'); dot(g, 1460, 650, 34, '#e0b07a');
    floorBand(g, ['#b8dff0', '#9ccce6'], '#fff', .3); R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'icecream', name: 'Ice-cream parlour', words: ['ice cream parlour', 'ice cream parlor', 'ice cream shop', 'icecream parlour', 'kulfi shop', 'gelato', 'dessert shop', 'आइसक्रीम पार्लर'], glow: '#f6c7d4', seat: 'stool',
  build(g, mood) { const R = {}; wall(g, '#fde8f0', '#fbd9e6'); for (let i = 0; i < 20; i++) rect(g, i * 96, 0, 48, 360, '#ffffff', { opacity: .45 }); label(g, 960, 120, 'ICE CREAM', 60, '#fff', '#e8577e');
    rect(g, 220, 420, 1480, 300, '#ffffff', { rx: 20 }); rect(g, 220, 420, 1480, 26, '#7fd6c2', { rx: 12 }); for (let i = 0; i < 10; i++) { const x = 300 + i * 140, c = ['#ff8fa3', '#f2d16b', '#7fd6c2', '#b4a5ff', '#f6efe0', '#8a5a3c'][i % 6];
      rect(g, x - 50, 480, 100, 70, '#dfe9ee', { rx: 10 }); path(g, `M${x - 44},500 q22,-30 44,0 q22,-30 44,0 v40 h-88z`, c); }
    for (const x of [420, 960, 1500]) { path(g, `M${x - 26},640 l26,70 l26,-70z`, '#e0b07a'); dot(g, x, 628, 30, '#ff8fa3'); dot(g, x - 10, 604, 22, '#fff'); }
    floorBand(g, ['#f2d6e0', '#e6c2d0'], '#fff', .3); R.people = el('g', {}, g); return R; } });

P({ key: 'giftshop', name: 'Gift shop', words: ['gift shop', 'gift store', 'gift gallery', 'card shop', 'archies', 'tohfa shop', 'gifts shop', 'गिफ्ट शॉप'], glow: '#ff8fa3', seat: 'stool',
  build(g, mood) { const R = {}; wall(g, '#fff1f4', '#ffe0e8'); label(g, 960, 110, 'GIFTS', 60, '#fff', '#d93a6a');
    shelves(g, 180, 200, 700, 4, ['#ff8fa3', '#f2c14e', '#7fd6c2', '#b4a5ff', '#ff6b6b']); shelves(g, 1040, 200, 700, 4, ['#f6c7d4', '#9cc3e6', '#f2d16b', '#ff8fa3']);
    for (let i = 0; i < 6; i++) { const x = 300 + i * 260; rect(g, x - 50, 640, 100, 80, ['#d93a6a', '#2f6fd6', '#3f8f5a'][i % 3], { rx: 6 }); rect(g, x - 6, 640, 12, 80, '#f2c14e'); path(g, `M${x},640 q-30,-34 -40,-6 q20,10 40,6 q30,-34 40,-6 q-20,10 -40,6z`, '#f2c14e'); }
    for (let i = 0; i < 8; i++) { const x = 160 + i * 230; path(g, `M${x},140 v40`, 'none', { stroke: '#c9b089', 'stroke-width': 3 }); path(g, HEART, '#ff4f7b', { transform: `translate(${x},${200}) scale(.7)` }); }
    floorBand(g, ['#f0dbe0', '#e2c6ce'], '#fff', .3); R.people = el('g', {}, g); return R; } });

P({ key: 'meetingroom', name: 'Meeting room', words: ['meeting room', 'conference room', 'board room', 'boardroom', 'meeting', 'office meeting', 'cabin', 'boss cabin', 'interview room', 'मीटिंग रूम'], glow: '#9cc3e6', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}; wall(g, '#e9eef4', '#d8e0ea'); const up = windowPane(g, 1320, 130, 420, 300, L, 241);
    rect(g, 200, 140, 700, 400, '#ffffff', { rx: 10, stroke: '#b8c4d2', 'stroke-width': 12 }); for (let i = 0; i < 5; i++) rect(g, 280 + i * 110, 460 - i * 50 - 60, 70, 60 + i * 50, ['#2f6fd6', '#3f8f5a', '#f2c14e', '#d93a3a', '#b45cff'][i]);
    path(g, 'M260,250 L420,300 L560,220 L760,180', 'none', { stroke: '#d93a3a', 'stroke-width': 8 }); rect(g, 180, 700, 1560, 40, '#5a3d2b', { rx: 10 }); for (let i = 0; i < 7; i++) rect(g, 260 + i * 210, 640, 90, 60, '#3a3f55', { rx: 14 });
    floorBand(g, ['#9aa4b2', '#808a98'], '#000', .08); R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'examhall', name: 'Exam hall', words: ['exam hall', 'examination hall', 'exam', 'exam room', 'pariksha hall', 'board exam', 'test hall', 'परीक्षा हॉल'], glow: '#c9d6e3', seat: 'chair',
  build(g, mood) { const R = {}; wall(g, '#eef0e6', '#e0e3d4'); rect(g, 560, 110, 800, 300, '#2f4a3a', { rx: 8 }); rect(g, 550, 100, 820, 320, 'none', { stroke: '#8a5a3c', 'stroke-width': 16, rx: 10 });
    el('text', { x: 960, y: 230, 'text-anchor': 'middle', 'font-family': 'Figtree, sans-serif', 'font-weight': 700, 'font-size': 56, fill: '#f4f4ea' }, g).textContent = 'EXAM · 3 HOURS'; el('text', { x: 960, y: 320, 'text-anchor': 'middle', 'font-family': 'Figtree, sans-serif', 'font-size': 36, fill: '#cfe0d0' }, g).textContent = 'Silence please';
    const clock = el('g', { transform: 'translate(1640,220)' }, g); dot(clock, 0, 0, 80, '#fff', { stroke: '#3a3f55', 'stroke-width': 10 }); const hand = path(clock, 'M0,0 V-60', 'none', { stroke: '#d93a3a', 'stroke-width': 6, 'stroke-linecap': 'round' }); path(clock, 'M0,0 L40,0', 'none', { stroke: '#23262f', 'stroke-width': 8 });
    for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const x = 160 + i * 260 + r * 130, y = 600 + r * 70; rect(g, x, y, 170, 22, '#a87a50', { rx: 6 }); rect(g, x + 30, y - 6, 60, 8, '#fff'); }
    floorBand(g, ['#c9c4b0', '#b3ad98'], '#000', .08); R.people = el('g', {}, g); R.update = t => hand.setAttribute('transform', `rotate(${(t * 30) % 360})`); return R; } });

P({ key: 'cloudland', name: 'Cloud land', words: ['clouds', 'cloud land', 'cloudland', 'cloud world', 'badal', 'heaven', 'swarg', 'jannat', 'sky world', 'dream world', 'fantasy', 'paradise', 'above the clouds', 'स्वर्ग', 'जन्नत'], glow: '#c9b8ff', seat: 'bench',
  build(g, mood) { const R = {}; rect(g, 0, 0, W, FLOOR, grad(['#b8a8ff', '#ffc8e0', '#fff0f6'])); for (const [c, r] of [['#ff8fa3', 0], ['#ffd34d', 26], ['#7fd6c2', 52], ['#9cc3e6', 78]]) el('path', { d: `M${300 + r},620 Q960,${-60 + r * 2} ${1620 - r},620`, fill: 'none', stroke: c, 'stroke-width': 24, opacity: .55 }, g); const stars = []; for (let i = 0; i < 40; i++) stars.push(dot(g, (i * 211) % W, (i * 97) % 500, 3 + (i % 3), '#fff'));
    const puffs = []; for (let i = 0; i < 7; i++) { const c = el('g', {}, g); for (let k = 0; k < 4; k++) el('ellipse', { cx: k * 70, cy: (k % 2) * -24, rx: 90, ry: 52, fill: '#fff', opacity: .9 }, c); puffs.push({ c, x: i * 300, y: 120 + (i % 3) * 120, sp: 10 + i * 3 }); }
    for (let i = 0; i < 12; i++) el('ellipse', { cx: i * 180, cy: 820, rx: 200, ry: 90, fill: '#ffffff' }, g); 
    floorBand(g, ['#ffffff', '#f2eaff'], '#c9b8ff', .2); R.people = el('g', {}, g);
    R.update = t => { puffs.forEach(p => p.c.setAttribute('transform', `translate(${((p.x + t * p.sp) % (W + 400)) - 300},${p.y})`)); stars.forEach((s, i) => s.setAttribute('opacity', .4 + .6 * Math.abs(Math.sin(t * 2 + i)))); }; return R; } });

P({ key: 'rooftopcafe', name: 'Rooftop café', words: ['rooftop cafe', 'rooftop café', 'rooftop restaurant', 'roof cafe', 'terrace cafe', 'sky lounge', 'छत वाला कैफ़े'], glow: '#f2a541', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}; const up = sky(g, 0, 0, W, 700, L, 251);
    for (let i = 0; i < 18; i++) rect(g, i * 110, 420 + (i * 37) % 160, 90, 300, night(L) ? '#2a3050' : '#a9b8cc'); if (night(L)) for (let i = 0; i < 60; i++) rect(g, (i * 97) % W, 460 + (i * 53) % 220, 12, 16, '#ffd98a', { opacity: .7 });
    path(g, `M0,180 ${Array.from({ length: 12 }, (_, i) => `Q${i * 160 + 80},${230} ${(i + 1) * 160},180`).join(' ')}`, 'none', { stroke: '#3a3f55', 'stroke-width': 3 }); const bulbs = []; for (let i = 0; i < 24; i++) bulbs.push(dot(g, i * 80 + 40, 200 + 14 * Math.sin(i * .4 % 3.14), 9, '#fff1a8'));
    rect(g, 0, 720, W, 140, night(L) ? '#3a3040' : '#c9b8a0'); rect(g, 0, 700, W, 30, '#8a5a3c'); for (let x = 10; x < W; x += 90) rect(g, x, 640, 12, 70, '#8a5a3c'); for (const x of [300, 1620]) { path(g, `M${x - 40},860 l10,-90 h60 l10,90z`, '#b5653f'); for (const [a, l] of [[-30, 120], [0, 150], [30, 120]]) path(g, `M${x},770 q${a},-${l * .6} ${a * 1.6},-${l}`, 'none', { stroke: '#3f8f5a', 'stroke-width': 14, 'stroke-linecap': 'round' }); }
    floorBand(g, ['#b8a088', '#9c8670'], '#000', .1); R.people = el('g', {}, g); R.update = t => { up(t); bulbs.forEach((b, i) => b.setAttribute('opacity', .6 + .4 * Math.sin(t * 3 + i))); }; return R; } });

P({ key: 'barn', name: 'Cowshed', words: ['cowshed', 'gaushala', 'barn', 'stable', 'tabela', 'cattle shed', 'farm house', 'farmhouse', 'gaushaala', 'गौशाला', 'तबेला'], glow: '#c98a4a', seat: 'stool',
  build(g, mood) { const L = lightOf(mood), R = {}; const up = sky(g, 0, 0, W, 360, L, 261);
    rect(g, 0, 300, W, 560, '#a8642a'); for (let i = 0; i < 24; i++) rect(g, i * 80, 300, 6, 560, '#8a4a20', { opacity: .5 }); path(g, 'M-40,320 L960,140 L1960,320Z', '#7a3a1a');
    rect(g, 760, 420, 400, 440, '#5a2a10'); path(g, 'M760,420 L1160,860 M1160,420 L760,860', 'none', { stroke: '#a8642a', 'stroke-width': 18 });
    for (const x of [180, 1560]) { rect(g, x, 640, 240, 220, '#e9c47a'); for (let i = 0; i < 6; i++) path(g, `M${x + 10 + i * 38},640 l14,-30`, 'none', { stroke: '#d9b05a', 'stroke-width': 6 }); }
    rect(g, 480, 780, 220, 80, '#7a5137', { rx: 8 }); el('ellipse', { cx: 590, cy: 784, rx: 100, ry: 14, fill: '#4f9ac8' }, g);
    floorBand(g, ['#b89870', '#9c7c56'], '#6a4430', .12); R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'aquarium', name: 'Aquarium', words: ['aquarium', 'fish tank', 'sea world', 'water world', 'oceanarium', 'एक्वेरियम'], glow: '#4fb2e6', seat: 'bench',
  build(g, mood) { const R = {}; rect(g, 0, 0, W, FLOOR, grad(['#0f3a6a', '#1f6aa8', '#3f9ad0'])); const fish = [];
    for (let i = 0; i < 9; i++) { const f = el('g', {}, g), c = ['#f28c38', '#f2c14e', '#ff8fa3', '#7fd6c2', '#b45cff'][i % 5], sz = .7 + (i % 3) * .4; el('ellipse', { cx: 0, cy: 0, rx: 34 * sz, ry: 20 * sz, fill: c }, f); path(f, `M${-30 * sz},0 l${-24 * sz},${-16 * sz} v${32 * sz}z`, c); dot(f, 16 * sz, -4 * sz, 4 * sz, '#fff'); fish.push({ f, x: (i * 263) % W, y: 120 + (i * 97) % 500, sp: 40 + i * 9, d: i % 2 ? 1 : -1 }); }
    for (let i = 0; i < 9; i++) path(g, `M${100 + i * 220},860 q-20,-120 10,-240 q20,-60 -10,-120`, 'none', { stroke: '#3f8f5a', 'stroke-width': 18, 'stroke-linecap': 'round' });
    const bubbles = []; for (let i = 0; i < 18; i++) bubbles.push(dot(g, (i * 113) % W, 0, 6 + i % 5, '#ffffff', { opacity: .5 }));
    rect(g, 0, 0, W, 40, '#23262f'); for (let x = 0; x < W; x += 480) rect(g, x, 0, 16, FLOOR, '#23262f');
    floorBand(g, ['#3a3f55', '#2a2f40'], '#4fb2e6', .2); R.people = el('g', {}, g);
    R.update = t => { fish.forEach(o => { const x = ((o.x + o.d * t * o.sp) % (W + 200) + W + 200) % (W + 200) - 100; o.f.setAttribute('transform', `translate(${x.toFixed(0)},${(o.y + 12 * Math.sin(t + o.x)).toFixed(0)}) scale(${o.d},1)`); });
      bubbles.forEach((b, i) => b.setAttribute('cy', (FLOOR - ((t * 60 + i * 47) % FLOOR)).toFixed(0))); }; return R; } });

P({ key: 'circus', name: 'Circus', words: ['circus', 'circus tent', 'big top', 'tamasha', 'show tent', 'सर्कस'], glow: '#d93a3a', seat: 'bench',
  build(g, mood) { const R = {}; rect(g, 0, 0, W, FLOOR, '#2a1630'); for (let i = 0; i < 12; i++) path(g, `M960,-40 L${i * 175 - 80},${FLOOR} L${i * 175 + 8},${FLOOR}Z`, i % 2 ? '#d93a3a' : '#f6f3ec', { opacity: .85 });
    const spots = [0, 1].map(i => el('path', { fill: '#fff6c4', opacity: .22 }, g)); el('ellipse', { cx: 960, cy: 800, rx: 700, ry: 70, fill: '#f2c14e' }, g); el('ellipse', { cx: 960, cy: 800, rx: 640, ry: 56, fill: '#c8442a' }, g);
    for (let i = 0; i < 20; i++) dot(g, 120 + i * 88, 740 - Math.abs(10 - i) * 4, 9, ['#f2c14e', '#7fd6c2', '#ff8fa3'][i % 3]); line2(g);
    floorBand(g, ['#c8442a', '#a8341a'], '#000', .1); R.people = el('g', {}, g);
    R.update = t => spots.forEach((sp, i) => { const a = Math.sin(t * .8 + i * 2) * 500; sp.setAttribute('d', `M${i ? 1700 : 220},0 L${960 + a - 120},${FLOOR} L${960 + a + 120},${FLOOR}Z`); }); return R;
    function line2(gg) { path(gg, 'M300,200 H1620', 'none', { stroke: '#f2c14e', 'stroke-width': 6 }); dot(gg, 960, 200, 20, '#ff4f7b'); } } });

P({ key: 'underwater', name: 'Under the sea', words: ['underwater', 'under water', 'under the sea', 'sea bed', 'ocean floor', 'samundar ke neeche', 'deep sea', 'mermaid world', 'समुद्र के नीचे'], glow: '#2f8fbf', seat: 'bench',
  build(g, mood) { const R = {}; rect(g, 0, 0, W, FLOOR, grad(['#3f9ad0', '#1f6aa8', '#0f3a6a'])); const rays = []; for (let i = 0; i < 5; i++) rays.push(path(g, '', '#ffffff', { opacity: .07 }));
    const fish = []; for (let i = 0; i < 7; i++) { const f = el('g', {}, g), c = ['#f28c38', '#f2c14e', '#ff8fa3', '#7fd6c2'][i % 4]; el('ellipse', { cx: 0, cy: 0, rx: 30, ry: 18, fill: c }, f); path(f, 'M-28,0 l-20,-14 v28z', c); fish.push({ f, x: i * 290, y: 150 + (i * 83) % 420, sp: 30 + i * 8 }); }
    path(g, 'M0,760 Q200,700 420,750 Q700,800 960,740 Q1300,690 1600,760 Q1800,800 1920,750 V860 H0Z', '#d9c08a'); for (const [x, c] of [[240, '#ff6b8a'], [520, '#f28c38'], [1400, '#b45cff'], [1700, '#ff6b8a']]) for (let k = 0; k < 4; k++) path(g, `M${x},760 q${-30 + k * 20},-60 ${-20 + k * 14},-${100 + k * 20}`, 'none', { stroke: c, 'stroke-width': 16, 'stroke-linecap': 'round' });
    path(g, 'M1080,760 l40,-60 l40,60z', '#f6c7d4'); dot(g, 1120, 700, 14, '#fff'); floorBand(g, ['#d9c08a', '#c4a870'], '#fff', .15); R.people = el('g', {}, g);
    R.update = t => { rays.forEach((r, i) => { const x = 200 + i * 380 + 60 * Math.sin(t * .4 + i); r.setAttribute('d', `M${x},0 L${x + 140},0 L${x + 260},${FLOOR} L${x + 20},${FLOOR}Z`); }); fish.forEach(o => o.f.setAttribute('transform', `translate(${(((o.x + t * o.sp) % (W + 200)) - 100).toFixed(0)},${(o.y + 10 * Math.sin(t * 1.3 + o.x)).toFixed(0)})`)); }; return R; } });

P({ key: 'pharmacy', name: 'Medical store', words: ['medical store', 'medical shop', 'pharmacy', 'chemist', 'chemist shop', 'dawai ki dukaan', 'drug store', 'medicine shop', 'मेडिकल स्टोर', 'दवाई की दुकान'], glow: '#3f8f5a', seat: 'stool',
  build(g, mood) { const R = {}; wall(g, '#eef6f1', '#ddeee4'); label(g, 960, 110, 'MEDICAL', 58, '#fff', '#2f8f5a'); path(g, 'M1620,60 h40 v40 h40 v40 h-40 v40 h-40 v-40 h-40 v-40 h40z', '#2f8f5a');
    shelves(g, 160, 200, 1600, 4, ['#ffffff', '#f6c7d4', '#cfe6f5', '#f2d16b', '#ff8fa3', '#7fd6c2']); rect(g, 140, 680, 1640, 180, '#e9f3ee'); rect(g, 140, 680, 1640, 18, '#2f8f5a');
    floorBand(g, ['#d6e2dc', '#bccdc4'], '#fff', .3); R.people = el('g', {}, g); return R; } });

P({ key: 'museum', name: 'Museum', words: ['museum', 'art gallery', 'art exhibition', 'sangrahalay', 'art museum', 'painting gallery', 'संग्रहालय'], glow: '#e0b03a', seat: 'bench',
  build(g, mood) { const R = {}; wall(g, '#f4efe6', '#e9e0cf'); rect(g, 0, 0, W, 80, '#d9cfbd');
    for (const [x, w, h, c1, c2] of [[200, 320, 240, '#7fb0d6', '#f2c14e'], [700, 260, 340, '#d93a3a', '#f6c7d4'], [1160, 360, 260, '#3f8f5a', '#f2d16b'], [1640, 200, 280, '#b45cff', '#7fd6c2']]) { frame(g, x, 160, w, h, c1, c2); el('ellipse', { cx: x + w / 2, cy: 150, rx: w * .6, ry: 30, fill: '#fff6c4', opacity: .5 }, g); }
    for (const x of [560, 1060, 1560]) { rect(g, x - 50, 560, 100, 300, '#e3dccb'); el('ellipse', { cx: x, cy: 520, rx: 40, ry: 50, fill: '#c8bea8' }, g); dot(g, x, 450, 30, '#c8bea8'); }
    rect(g, 0, 840, W, 20, '#b3a68a'); floorBand(g, ['#c9b896', '#b3a27e'], '#000', .08); R.people = el('g', {}, g); return R; } });

P({ key: 'footballground', name: 'Football ground', words: ['football ground', 'football field', 'football stadium', 'soccer field', 'sports day', 'athletics track', 'फ़ुटबॉल मैदान'], glow: '#5fae4a', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}; const up = sky(g, 0, 0, W, 520, L, 271); for (let r = 0; r < 5; r++) rect(g, 0, 300 + r * 50, W, 50, r % 2 ? '#5a6a8a' : '#6a7a9a');
    for (let i = 0; i < 60; i++) dot(g, (i * 97) % W, 320 + (i * 53) % 220, 10, ['#d93a3a', '#f2c14e', '#2f6fd6', '#fff'][i % 4], { opacity: .8 }); rect(g, 0, 540, W, 320, '#4f9a3a'); for (let i = 0; i < 12; i++) rect(g, i * 160, 540, 80, 320, '#5fae4a');
    path(g, 'M0,700 H1920', 'none', { stroke: '#fff', 'stroke-width': 6, opacity: .8 }); el('ellipse', { cx: 960, cy: 700, rx: 260, ry: 60, fill: 'none', stroke: '#fff', 'stroke-width': 6, opacity: .8 }, g);
    for (const x of [80, 1740]) { rect(g, x, 560, 100, 12, '#fff'); rect(g, x, 560, 12, 120, '#fff'); rect(g, x + 88, 560, 12, 120, '#fff'); }
    floorBand(g, ['#4f9a3a', '#3f8a2a'], '#fff', .1); R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'lighthouse', name: 'Lighthouse', words: ['lighthouse', 'light house', 'harbour', 'harbor', 'port', 'dock', 'jetty', 'pier', 'bandargah', 'बंदरगाह'], glow: '#ffd98a', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}; const up = sky(g, 0, 0, W, 560, L, 281); rect(g, 0, 520, W, 220, night(L) ? '#1b2a55' : '#4f9fd6'); const waves = []; for (let i = 0; i < 8; i++) waves.push(path(g, '', 'none', { stroke: '#fff', 'stroke-width': 4, opacity: .4 }));
    path(g, 'M1400,560 L1440,180 L1560,180 L1600,560Z', '#f6f3ec'); for (let i = 0; i < 4; i++) path(g, `M${1405 + i * 4},${520 - i * 90} L${1595 - i * 4},${520 - i * 90} L${1592 - i * 4},${490 - i * 90} L${1408 + i * 4},${490 - i * 90}Z`, '#d93a3a');
    rect(g, 1430, 120, 140, 60, '#3a3f55'); dot(g, 1500, 150, 26, '#fff1a8'); const beam = path(g, '', '#fff6c4', { opacity: night(L) || L === 'evening' ? .3 : .12 });
    rect(g, 0, 700, W, 160, night(L) ? '#14204a' : '#3f8fc8');     rect(g, 0, 700, 1200, 40, '#8a5a3c'); for (let x = 30; x < 1200; x += 120) rect(g, x, 700, 20, 160, '#6a4430'); path(g, 'M300,640 h300 l-40,50 h-220z', '#f6f3ec'); path(g, 'M440,640 v-120 l90,100z', '#d93a3a');
    floorBand(g, ['#a8855a', '#8f6f48'], '#000', .1); R.people = el('g', {}, g);
    R.update = t => { up(t); const a = Math.sin(t * .7) * 1.2; beam.setAttribute('d', `M1500,150 L${1500 + Math.cos(a) * 1400},${150 + Math.sin(a) * 300 - 120} L${1500 + Math.cos(a) * 1400},${150 + Math.sin(a) * 300 + 120}Z`);
      waves.forEach((w, i) => { const y = 560 + i * 20, x = ((i * 300 + t * 40) % (W + 200)) - 100; w.setAttribute('d', `M${x},${y} q40,-12 80,0 t80,0`); }); }; return R; } });

P({ key: 'campsite', name: 'Campsite', words: ['campsite', 'camping', 'camp', 'bonfire', 'campfire', 'tent', 'tents', 'jungle camp', 'picnic camp', 'कैंप', 'अलाव'], glow: '#f28c38', seat: 'stool',
  build(g, mood) { const L = lightOf(mood), R = {}; const up = sky(g, 0, 0, W, 700, L, 291);
    path(g, 'M0,560 Q300,460 620,540 Q960,620 1300,500 Q1620,420 1920,520 V720 H0Z', night(L) ? '#1f3a33' : '#5f9a62'); for (let i = 0; i < 14; i++) path(g, `M${40 + i * 140},${600 + (i % 3) * 20} l50,-160 l50,160z`, night(L) ? '#173028' : '#2f6f45');
    rect(g, 0, 700, W, 160, night(L) ? '#2a3a2a' : '#8a9a5a'); for (const [x, c] of [[260, '#f28c38'], [1520, '#2f6fd6']]) { path(g, `M${x - 170},860 L${x},560 L${x + 170},860Z`, c); path(g, `M${x - 40},860 L${x},740 L${x + 40},860Z`, '#23262f'); }
    for (let i = 0; i < 5; i++) path(g, `M${880 + i * 20},860 l${80 - i * 40},-40`, 'none', { stroke: '#6a4430', 'stroke-width': 14 }); const fl = [0, 1, 2].map(i => path(g, '', ['#ff6a1a', '#ffb02e', '#ffe08a'][i]));
    el('circle', { cx: 960, cy: 800, r: 260, fill: radial('#ffb03a', .5, .2), opacity: night(L) ? 1 : .4 }, g); floorBand(g, ['#7a8a4a', '#626e3a'], '#000', .1); R.people = el('g', {}, g);
    R.update = t => { up(t); fl.forEach((f, i) => { const h = (120 - i * 32) * (1 + .15 * Math.sin(t * 9 + i)), w2 = 60 - i * 14; f.setAttribute('d', `M${960 - w2},840 Q${960 - w2 / 2},${840 - h * .6} ${960 + 8 * Math.sin(t * 6 + i)},${840 - h} Q${960 + w2 / 2},${840 - h * .6} ${960 + w2},840Z`); }); }; return R; } });

P({ key: 'space', name: 'Outer space', words: ['space', 'outer space', 'antariksh', 'moon surface', 'on the moon', 'chand par', 'galaxy', 'stars', 'universe', 'अंतरिक्ष', 'चाँद पर'], glow: '#7a6aff', seat: 'stool',
  build(g, mood) { const R = {}; rect(g, 0, 0, W, FLOOR, grad(['#05061a', '#151a4a', '#2a1a4a'])); const stars = []; for (let i = 0; i < 120; i++) stars.push(dot(g, (i * 137) % W, (i * 71) % 700, 1 + i % 3, '#fff'));
    dot(g, 1500, 220, 120, '#f2a541'); el('ellipse', { cx: 1500, cy: 220, rx: 200, ry: 36, fill: 'none', stroke: '#e0c08a', 'stroke-width': 12, transform: 'rotate(-12 1500 220)' }, g); dot(g, 300, 160, 46, '#7fb0d6');
    const rocket = el('g', {}, g); path(rocket, 'M0,-60 Q20,-30 20,30 H-20 Q-20,-30 0,-60Z', '#f6f3ec'); dot(rocket, 0, -10, 8, '#7fb0d6'); path(rocket, 'M-20,30 l-14,20 h14z M20,30 l14,20 h-14z', '#d93a3a'); const flame = path(rocket, '', '#ffb02e');
    path(g, 'M0,760 Q300,700 640,740 Q960,780 1300,720 Q1620,680 1920,740 V860 H0Z', '#c8ccd6'); for (const [x, r] of [[300, 40], [800, 26], [1300, 50], [1700, 30]]) el('ellipse', { cx: x, cy: 790, rx: r * 1.8, ry: r * .5, fill: '#9aa1ad' }, g);
    floorBand(g, ['#b8bec9', '#9aa1ad'], '#fff', .15); R.people = el('g', {}, g);
    R.update = t => { stars.forEach((s, i) => s.setAttribute('opacity', (.4 + .6 * Math.abs(Math.sin(t * 1.5 + i))).toFixed(2))); const x = ((t * 60) % (W + 300)) - 150; rocket.setAttribute('transform', `translate(${x.toFixed(0)},${(420 - x * .12).toFixed(0)}) rotate(70)`); flame.setAttribute('d', `M-10,50 Q0,${80 + 14 * Math.sin(t * 20)} 10,50Z`); }; return R; } });
// a highway across the plains: fields, trees and electric poles going by, a crash barrier, a lane line and a kilometre stone
P({ key: 'highway', name: 'Highway', words: ['highway', 'national highway', 'expressway', 'road trip', 'open road', 'long road', 'rajmarg', 'raajmarg'], glow: '#d9a441', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, dk = night(L);
    const up = sky(g, 0, 0, W, 700, L, 131);
    path(g, 'M0,560 Q240,520 480,548 Q760,580 1020,540 Q1320,500 1600,546 Q1780,570 1920,540 V700 H0Z', dk ? '#26324f' : '#9fb7cf');
    rect(g, 0, 600, W, 120, dk ? '#2b3b2a' : '#8fbf5a'); for (let i = 0; i < 9; i++) rect(g, i * 230 - 40, 610 + (i % 2) * 18, 190, 16, dk ? '#33472f' : '#a7cf6b', { rx: 8 });
    for (let i = 0; i < 7; i++) { const x = 90 + i * 290; rect(g, x - 8, 520, 16, 120, dk ? '#3a2a22' : '#7a5137'); dot(g, x, 510, 62, dk ? '#1f3324' : '#4f8f4f'); dot(g, x - 40, 540, 44, dk ? '#1c2f21' : '#5fa05a'); }
    for (let x = 140; x < W; x += 580) { rect(g, x, 420, 10, 300, dk ? '#444' : '#6b6b6b'); rect(g, x - 40, 430, 90, 8, dk ? '#444' : '#6b6b6b'); }
    path(g, `M0,442 Q290,470 580,442 Q870,470 1160,442 Q1450,470 1740,442 L1920,452`, 'none', { stroke: dk ? '#555' : '#4a4a4a', 'stroke-width': 3 });
    rect(g, 0, 720, W, 140, '#5f646c'); for (let x = 0; x < W; x += 200) rect(g, x + 30, 784, 110, 12, '#f6f3ec', { opacity: .85 });
    rect(g, 0, 700, W, 26, '#e3e7ee'); for (let x = 20; x < W; x += 160) rect(g, x, 700, 16, 90, '#c8ccd6');
    path(g, 'M1690,860 v-110 q48,-46 96,0 v110z', '#f6f3ec'); path(g, 'M1690,786 q48,-46 96,0', '#f2c14e');
    floorBand(g, ['#5f646c', '#4b4f56'], '#fff', .08);
    R.people = el('g', {}, g); R.update = t => up(t); return R; } });
})();
