// Scriptly: a third set of places. Same rules as kit/sets.js: everything stands behind the floor line (y 860),
// people stand in front, and the wall behind the heads (y 480 to 700) stays calm so faces read clearly.
(function () {
const wall = (g, c1, c2) => el('rect', { x: 0, y: 0, width: W, height: FLOOR, fill: grad([c1, c2]) }, g);
const tiles = (g, x, y, w, h, s, c, op = .5) => { for (let r = 0; r * s < h; r++) for (let q = 0; q * s < w; q++) el('rect', { x: x + q * s, y: y + r * s, width: s - 4, height: s - 4, rx: 3, fill: c, opacity: op }, g); };
const lit = L => L === 'night' || L === 'evening';
// a building front with a sky above it: the shared start of the places of worship
function front(g, L, seed, ground) { const up = sky(g, 0, 0, W, 760, L, seed), gr = ground || ['#d8cdb8', '#c2b59d'];
  // the courtyard between the building and where people stand: a low boundary wall with a little grass, so there is no gap under the sky
  el('rect', { x: 0, y: 700, width: W, height: 170, fill: L === 'night' ? '#3b4258' : '#cfc3ad' }, g); el('rect', { x: 0, y: 700, width: W, height: 14, fill: L === 'night' ? '#4a5270' : '#e3d8c4' }, g);
  el('rect', { x: 0, y: 830, width: W, height: 34, fill: L === 'night' ? '#1f4a3a' : '#7fb77e' }, g);
  floorBand(g, gr, '#000', .08); return up; }
function steps(g, x, w, y, n, c) { for (let i = 0; i < n; i++) el('rect', { x: x - i * 16, y: y + i * 22, width: w + i * 32, height: 24, fill: shade(c, 1 - i * .05) }, g); }
function dome(g, cx, cy, r, c, tip) { el('path', { d: `M${cx - r},${cy} Q${cx - r},${cy - r * 1.35} ${cx},${cy - r * 1.6} Q${cx + r},${cy - r * 1.35} ${cx + r},${cy}Z`, fill: c }, g);
  if (tip) { el('rect', { x: cx - 4, y: cy - r * 1.6 - 50, width: 8, height: 52, fill: tip }, g); el('circle', { cx, cy: cy - r * 1.6 - 54, r: 9, fill: tip }, g); } }

Story.place({ key: 'bathroom', name: 'Bathroom', words: ['bathroom', 'washroom', 'toilet', 'bath room', 'restroom', 'gusalkhana', 'snan ghar', 'बाथरूम', 'गुसलख़ाना'], glow: '#9cc3e6', seat: 'stool',
  build(g, mood) { const L = lightOf(mood), R = {};
    wall(g, '#e9f3f7', '#d6e8ee'); tiles(g, 0, 0, W, FLOOR, 96, '#ffffff', .55); el('rect', { x: 0, y: 560, width: W, height: 300, fill: '#9cc3e6', opacity: .35 }, g);
    const up = windowPane(g, 1440, 140, 260, 200, L, 31);
    el('rect', { x: 330, y: 170, width: 300, height: 380, rx: 150, fill: '#cfe6f2', stroke: '#b7c6cf', 'stroke-width': 14 }, g); el('path', { d: 'M380,240 l60,-40 M380,300 l120,-80', stroke: '#fff', 'stroke-width': 10, opacity: .6 }, g);
    el('rect', { x: 300, y: 600, width: 360, height: 60, rx: 20, fill: '#f6fbfd', stroke: '#c9d6dc', 'stroke-width': 4 }, g); el('path', { d: 'M440,660 h80 l-10,200 h-60z', fill: '#e6eef2' }, g);
    el('path', { d: 'M480,600 v-40 h40', stroke: '#8f97a8', 'stroke-width': 12, fill: 'none', 'stroke-linecap': 'round' }, g);
    el('rect', { x: 1780, y: 300, width: 34, height: 380, fill: '#8f97a8' }, g); el('ellipse', { cx: 1797, cy: 300, rx: 70, ry: 20, fill: '#8f97a8' }, g);
    const drops = [0, 1, 2, 3, 4].map(i => el('path', { stroke: '#9cc3e6', 'stroke-width': 4, 'stroke-linecap': 'round' }, g));
    el('path', { d: 'M1600,860 l20,-150 h130 l20,150z', fill: '#2f6fd6' }, g); el('ellipse', { cx: 1685, cy: 712, rx: 66, ry: 14, fill: '#3d7fe0' }, g); el('path', { d: 'M1625,712 q60,-70 120,0', fill: 'none', stroke: '#23262f', 'stroke-width': 6 }, g);
    el('rect', { x: 1500, y: 760, width: 70, height: 100, rx: 12, fill: '#f28c38' }, g); el('path', { d: 'M1570,780 q30,10 0,40', fill: 'none', stroke: '#f28c38', 'stroke-width': 10 }, g);
    el('rect', { x: 760, y: 360, width: 300, height: 16, rx: 6, fill: '#c9d6dc' }, g); for (let i = 0; i < 3; i++) el('rect', { x: 790 + i * 90, y: 290, width: 50, height: 70, rx: 10, fill: ['#f6c7d4', '#ffd98a', '#7fd6c2'][i] }, g);
    el('path', { d: 'M780,420 v220', stroke: '#c9d6dc', 'stroke-width': 8 }, g); el('rect', { x: 760, y: 420, width: 110, height: 200, rx: 8, fill: '#ff8fa3', opacity: .85 }, g);
    floorBand(g, ['#c9dde6', '#b3cad6'], '#fff', .4);
    R.people = el('g', {}, g);
    R.update = t => { up(t); drops.forEach((d, i) => { const f = (t * 1.6 + i * .2) % 1; d.setAttribute('d', `M${1760 + i * 18},${330 + f * 300} v24`); d.setAttribute('opacity', 1 - f); }); };
    return R; } });

Story.place({ key: 'pooja', name: 'Pooja room', words: ['pooja room', 'puja room', 'mandir at home', 'ghar ka mandir', 'pooja ghar', 'puja ghar', 'thakur ji', 'पूजा घर', 'पूजा का कमरा'], glow: '#f2a541', seat: 'stool',
  build(g, mood) { const R = {};
    wall(g, '#f7e2c0', '#efcf9d'); el('rect', { x: 0, y: 760, width: W, height: 100, fill: '#e3b87a' }, g);
    // the small mandir on the wall, with idols as simple shapes and a lit diya
    el('rect', { x: 690, y: 150, width: 540, height: 420, rx: 20, fill: '#b5653f' }, g); el('path', { d: 'M660,170 L960,40 L1260,170Z', fill: '#d9822b' }, g); el('circle', { cx: 960, cy: 60, r: 18, fill: '#f2c14e' }, g);
    el('rect', { x: 730, y: 200, width: 460, height: 330, rx: 12, fill: '#ffe9b8' }, g); el('rect', { x: 730, y: 470, width: 460, height: 60, fill: '#d93a3a' }, g);
    for (const [x, c] of [[830, '#2f6fd6'], [960, '#f28c38'], [1090, '#3f8f5a']]) { el('ellipse', { cx: x, cy: 440, rx: 46, ry: 34, fill: c }, g); el('circle', { cx: x, cy: 370, r: 36, fill: c }, g); el('path', { d: `M${x - 40},350 l40,-50 l40,50z`, fill: '#f2c14e' }, g); }
    const glow = el('circle', { cx: 960, cy: 600, r: 140, fill: radial('#ffd98a', .7, .25) }, g);
    el('path', { d: 'M920,610 q40,40 80,0 l-10,20 h-60z', fill: '#c9773a' }, g); const flame = el('path', { fill: '#ffb03a' }, g);
    // marigold strings and a bell
    for (const x of [700, 1220]) { for (let i = 0; i < 9; i++) el('circle', { cx: x, cy: 180 + i * 40, r: 16, fill: i % 2 ? '#f28c38' : '#ffd34d' }, g); }
    let d = 'M690,170'; for (let i = 1; i <= 6; i++) d += ` Q${690 + (i - .5) * 90},${215} ${690 + i * 90},170`; el('path', { d, fill: 'none', stroke: '#f28c38', 'stroke-width': 14, 'stroke-dasharray': '2 26', 'stroke-linecap': 'round' }, g);
    const bell = el('g', {}, g); el('path', { d: 'M-30,40 q30,-80 60,0z', fill: '#e0b03a' }, bell); el('circle', { cx: 0, cy: 44, r: 8, fill: '#a87a2a' }, bell); el('path', { d: 'M0,-40 v40', stroke: '#8a5a3c', 'stroke-width': 4 }, bell);
    el('rect', { x: 260, y: 300, width: 220, height: 260, rx: 10, fill: '#8a5a3c' }, g); el('rect', { x: 280, y: 320, width: 180, height: 220, fill: radial('#ffd98a', .5, .3) }, g); el('circle', { cx: 370, cy: 410, r: 56, fill: '#f2c14e', opacity: .8 }, g);
    floorBand(g, ['#d9b48a', '#c49c6e'], '#000', .08);
    // a rangoli on the floor, flat
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; el('ellipse', { cx: 960 + Math.cos(a) * 70, cy: 960 + Math.sin(a) * 18, rx: 34, ry: 10, fill: ['#d93a3a', '#f2c14e', '#3f8f5a', '#2f6fd6'][i % 4], opacity: .8 }, g); }
    el('ellipse', { cx: 960, cy: 960, rx: 30, ry: 9, fill: '#fff' }, g);
    R.people = el('g', {}, g);
    R.update = t => { flame.setAttribute('d', `M960,612 q${-14 + 3 * Math.sin(t * 13)},-24 0,${-48 - 6 * Math.sin(t * 9)} q${14 + 3 * Math.sin(t * 11)},24 0,48z`); glow.setAttribute('opacity', .8 + .2 * Math.sin(t * 7)); bell.setAttribute('transform', `translate(1320,150) rotate(${Math.sin(t * 2) * 6})`); };
    return R; } });

Story.place({ key: 'stairs', name: 'Stairs', words: ['stairs', 'staircase', 'steps', 'seedhi', 'seedhiyan', 'sidhi', 'landing', 'building stairs', 'सीढ़ी', 'सीढ़ियाँ'], glow: '#cbb497', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {};
    wall(g, '#efe6d6', '#e1d4bd'); el('rect', { x: 0, y: 600, width: W, height: 260, fill: '#c9b89a', opacity: .5 }, g);
    const up = windowPane(g, 860, 120, 220, 300, L, 37); lampGlow(g, 400, 160, 260, lit(L)); el('rect', { x: 380, y: 120, width: 40, height: 50, rx: 8, fill: lit(L) ? '#fff1c4' : '#e3e7ee' }, g);
    // the stairs going up behind them, from the right
    for (let i = 0; i < 9; i++) { const x = 1240 - i * 0 + i * 70, y = 840 - i * 70; el('rect', { x, y, width: 680, height: 70, fill: shade('#b39a7d', 1 - i * .02) }, g); el('rect', { x, y, width: 680, height: 10, fill: '#d8c3a5' }, g); }
    el('path', { d: 'M1220,700 L1860,60', stroke: '#5a3d2b', 'stroke-width': 14, 'stroke-linecap': 'round' }, g); for (let i = 0; i < 9; i++) el('path', { d: `M${1250 + i * 70},${670 - i * 70} v120`, stroke: '#5a3d2b', 'stroke-width': 6 }, g);
    el('rect', { x: 140, y: 380, width: 220, height: 160, rx: 8, fill: '#8a5a3c' }, g); el('rect', { x: 160, y: 400, width: 180, height: 120, fill: '#f4efe6' }, g); txt(g, 250, 470, 'FLAT 3B', { 'text-anchor': 'middle', 'font-size': 32, fill: '#5a3d2b' }, g);
    el('rect', { x: 120, y: 560, width: 300, height: 300, rx: 6, fill: '#7a5137' }, g); el('circle', { cx: 380, cy: 720, r: 10, fill: '#f2c14e' }, g); el('rect', { x: 150, y: 590, width: 240, height: 120, rx: 6, fill: '#000', opacity: .1 }, g);
    plant(g, 560, 860, .8, '#b5653f');
    floorBand(g, ['#c9b89a', '#b5a283'], '#000', .08);
    R.people = el('g', {}, g); R.update = up; return R; } });

Story.place({ key: 'car', name: 'Inside a car', words: ['inside car', 'inside the car', 'in the car', 'car', 'car ke andar', 'gaadi', 'gadi', 'gaadi mein', 'taxi', 'cab', 'long drive', 'drive', 'कार', 'गाड़ी', 'टैक्सी'], glow: '#7fa7c9', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {};
    // the windscreen with the road running towards it, and the car's inside around it
    const up = sky(g, 0, 0, W, 560, L, 41); const dark = L === 'night';
    el('rect', { x: 0, y: 470, width: W, height: 200, fill: dark ? '#1f3a2e' : '#7fb77e' }, g); el('path', { d: 'M820,470 L1100,470 L1700,700 L220,700Z', fill: dark ? '#2b2d3d' : '#6b6f7e' }, g);
    const marks = [0, 1, 2, 3, 4].map(() => el('path', { stroke: '#f4efe6', 'stroke-width': 8, 'stroke-linecap': 'round' }, g)), trees = [0, 1, 2, 3].map(() => el('g', {}, g));
    trees.forEach(tg => { el('rect', { x: -6, y: -60, width: 12, height: 60, fill: '#5a4334' }, tg); el('circle', { cx: 0, cy: -80, r: 40, fill: dark ? '#1f4a3a' : '#4f9a63' }, tg); });
    el('path', { d: `M0,0 H${W} V700 Q1500,560 960,560 Q420,560 0,700Z`, fill: 'none' }, g);
    el('path', { d: `M0,0 H${W} V180 Q1600,110 960,110 Q320,110 0,180Z`, fill: '#2a2d3a' }, g); el('path', { d: 'M0,180 Q320,110 960,110 Q1600,110 1920,180 L1920,0 L0,0Z', fill: '#2a2d3a' }, g);
    for (const s of [-1, 1]) el('path', { d: s < 0 ? 'M0,120 L180,140 L120,700 L0,720Z' : 'M1920,120 L1740,140 L1800,700 L1920,720Z', fill: '#2a2d3a' }, g);
    el('rect', { x: 860, y: 140, width: 200, height: 60, rx: 14, fill: '#3a3f55' }, g); el('rect', { x: 870, y: 148, width: 180, height: 44, rx: 10, fill: dark ? '#4a5a7a' : '#9cc3e6', opacity: .8 }, g);
    const charm = el('g', {}, g); el('path', { d: 'M0,0 v70', stroke: '#e0b03a', 'stroke-width': 3 }, charm); el('path', { d: HEART, fill: '#ff4f7b', transform: 'translate(0,92) scale(.5)' }, charm);
    // the dashboard and the two front seats behind the people, seen from the back seat
    el('path', { d: 'M0,640 Q960,560 1920,640 L1920,860 L0,860Z', fill: '#3a3f55' }, g); el('path', { d: 'M0,640 Q960,560 1920,640', stroke: '#51587a', 'stroke-width': 10, fill: 'none' }, g);
    el('circle', { cx: 560, cy: 640, r: 90, fill: 'none', stroke: '#23262f', 'stroke-width': 22 }, g); el('rect', { x: 1300, y: 620, width: 200, height: 60, rx: 10, fill: '#23262f' }, g); el('rect', { x: 1312, y: 630, width: 176, height: 40, rx: 6, fill: '#3f8f7a', opacity: .8 }, g);
    for (const x of [470, 1450]) { el('rect', { x: x - 170, y: 560, width: 340, height: 300, rx: 60, fill: '#5a4334' }, g); el('rect', { x: x - 110, y: 470, width: 220, height: 110, rx: 40, fill: '#6a5040' }, g); }
    floorBand(g, ['#2f3242', '#262836'], '#000', .2);
    R.people = el('g', {}, g);
    R.update = t => { up(t); marks.forEach((m, i) => { const f = (t * .8 + i / 5) % 1, e = f * f, y = 470 + e * 230, w = 4 + e * 60; m.setAttribute('d', `M${960 - w * .1},${y} L${960 + w * .1},${y + 6 + e * 30}`); m.setAttribute('stroke-width', 3 + e * 10); });
      trees.forEach((tg, i) => { const f = (t * .5 + i / 4) % 1, e = f * f, side = i % 2 ? 1 : -1; tg.setAttribute('transform', `translate(${960 + side * (180 + e * 900)},${470 + e * 140}) scale(${.3 + e * 1.8})`); tg.setAttribute('opacity', Math.min(1, f * 4) * (1 - Math.max(0, f - .85) / .15)); });
      charm.setAttribute('transform', `translate(960,200) rotate(${Math.sin(t * 2.4) * 8})`); };
    return R; } });

Story.place({ key: 'auto', name: 'Auto rickshaw', words: ['auto rickshaw', 'auto', 'rickshaw', 'tuk tuk', 'autowala', 'auto wala', 'auto stand', 'ऑटो', 'रिक्शा'], glow: '#f2c14e', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, dark = L === 'night'; const up = sky(g, 0, 0, W, 560, L, 43);
    const r = rnd(43); let x = -40; while (x < W) { const w = 180 + r() * 200, h = 220 + r() * 220; el('rect', { x, y: 560 - h, width: w, height: h + 200, fill: dark ? '#2b2d4f' : L === 'evening' ? '#b0705f' : '#c9a98a', opacity: .9 }, g);
      for (let yy = 560 - h + 30; yy < 520; yy += 54) for (let xx = x + 22; xx < x + w - 30; xx += 46) el('rect', { x: xx, y: yy, width: 22, height: 30, fill: dark ? '#ffd98a' : '#f4efe6', opacity: dark ? (r() > .4 ? .9 : .2) : .6 }, g); x += w + 6; }
    el('rect', { x: 0, y: 560, width: W, height: 300, fill: grad(dark ? ['#2b2d3d', '#23252f'] : ['#6b6f7e', '#5b5f6e']) }, g);
    // a parked auto rickshaw behind them, side on
    const a = el('g', { transform: 'translate(660,840)' }, g);
    el('path', { d: 'M0,-60 L0,-300 Q10,-380 120,-390 L520,-390 Q600,-380 610,-300 L620,-60Z', fill: '#2f8f4e' }, a); el('path', { d: 'M-10,-300 Q0,-400 130,-410 L510,-410 Q620,-400 620,-300Z', fill: '#23262f' }, a);
    el('path', { d: 'M40,-290 L40,-160 L250,-160 L250,-290Z', fill: dark ? '#36406a' : '#cfe6f5', opacity: .7 }, a); el('path', { d: 'M300,-290 L560,-290 L580,-160 L300,-160Z', fill: '#1c1f2a', opacity: .85 }, a);
    el('rect', { x: 0, y: -160, width: 620, height: 100, fill: '#f2c14e' }, a); el('rect', { x: 0, y: -170, width: 620, height: 14, fill: '#23262f' }, a);
    for (const cx of [120, 520]) { el('circle', { cx, cy: -40, r: 56, fill: '#23262f' }, a); el('circle', { cx, cy: -40, r: 22, fill: '#c8ccd6' }, a); }
    el('rect', { x: 60, y: -150, width: 100, height: 40, rx: 6, fill: '#fff' }, a); txt(a, 110, -122, 'MH 02', { 'text-anchor': 'middle', 'font-size': 24, fill: '#23262f' }, a);
    el('path', { d: 'M600,-110 h40', stroke: '#c8ccd6', 'stroke-width': 10 }, a); lampGlow(a, 640, -110, 90, dark || L === 'evening', '#fff1c4');
    lampGlow(g, 1680, 260, 300, dark || L === 'evening'); el('rect', { x: 1672, y: 260, width: 16, height: 600, fill: '#23262f' }, g); el('rect', { x: 1650, y: 230, width: 60, height: 40, rx: 10, fill: dark ? '#fff1c4' : '#d7dbe6' }, g);
    floorBand(g, dark ? ['#4a4c5f', '#3b3d4e'] : ['#a9a49b', '#928d84'], '#000', .1);
    R.people = el('g', {}, g); R.update = up; return R; } });

Story.place({ key: 'metro', name: 'Metro', words: ['metro', 'metro train', 'inside metro', 'metro coach', 'subway', 'underground', 'local', 'mumbai local', 'मेट्रो', 'लोकल'], glow: '#7fb4e8', seat: 'bench',
  build(g, mood) { const R = {};
    wall(g, '#e6ecf2', '#d3dce6'); el('rect', { x: 0, y: 0, width: W, height: 70, fill: '#c8d2de' }, g); for (let i = 0; i < 6; i++) el('rect', { x: 120 + i * 300, y: 22, width: 200, height: 22, rx: 11, fill: '#fff' }, g);
    // windows onto the dark tunnel, with lights going past
    const lights = []; for (let i = 0; i < 3; i++) { const wx = 160 + i * 580; el('rect', { x: wx, y: 160, width: 420, height: 260, rx: 40, fill: '#0f1424' }, g); el('rect', { x: wx, y: 160, width: 420, height: 260, rx: 40, fill: 'none', stroke: '#b7c2cf', 'stroke-width': 14 }, g);
      for (let j = 0; j < 3; j++) lights.push({ e: el('rect', { y: 210 + j * 70, height: 10, rx: 5, fill: '#ffd98a' }, g), x0: wx + 20, w: 380, p: (i * 3 + j) * .37 }); }
    el('rect', { x: 0, y: 480, width: W, height: 40, fill: '#2f6fd6' }, g); el('rect', { x: 120, y: 480, width: 620, height: 30, rx: 8, fill: '#fff' }, g);
    for (let i = 0; i < 6; i++) { el('circle', { cx: 170 + i * 110, cy: 495, r: 9, fill: i === 3 ? '#d93a3a' : '#2f6fd6' }, g); } el('path', { d: 'M170,495 H720', stroke: '#2f6fd6', 'stroke-width': 4 }, g);
    for (const x of [140, 600, 1060, 1520]) { el('path', { d: `M${x},90 v120 M${x + 260},90 v120 M${x},95 H${x + 260}`, stroke: '#a8b3c0', 'stroke-width': 8 }, g); for (let k = 0; k < 4; k++) el('path', { d: `M${x + 30 + k * 66},95 v40 a14,14 0 1 0 0.1,0`, stroke: '#8f97a8', 'stroke-width': 5, fill: 'none' }, g); }
    for (const x of [100, 1300]) { el('rect', { x, y: 640, width: 520, height: 70, rx: 18, fill: '#f28c38' }, g); el('rect', { x, y: 560, width: 520, height: 90, rx: 18, fill: '#f6a05a' }, g); }
    el('rect', { x: 860, y: 520, width: 200, height: 340, rx: 10, fill: '#b7c2cf' }, g); el('path', { d: 'M960,520 v340', stroke: '#8f97a8', 'stroke-width': 6 }, g); el('rect', { x: 870, y: 560, width: 80, height: 160, rx: 8, fill: '#0f1424', opacity: .8 }, g); el('rect', { x: 970, y: 560, width: 80, height: 160, rx: 8, fill: '#0f1424', opacity: .8 }, g);
    floorBand(g, ['#9aa4b2', '#868f9c'], '#000', .12);
    R.people = el('g', {}, g);
    R.update = t => lights.forEach(o => { const f = ((t * 1.3 + o.p) % 1), x = o.x0 + o.w * (1 - f), w = Math.min(120, o.x0 + o.w - x); o.e.setAttribute('x', x); o.e.setAttribute('width', Math.max(0, w)); });
    return R; } });

Story.place({ key: 'salon', name: 'Salon', words: ['salon', 'parlour', 'parlor', 'beauty parlour', 'beauty parlor', 'barber', 'barber shop', 'hair salon', 'naai', 'spa', 'पार्लर', 'सैलून'], glow: '#f6a5c6', seat: 'chair',
  build(g, mood) { const R = {};
    wall(g, '#fde9ef', '#f6d3df'); el('rect', { x: 0, y: 620, width: W, height: 240, fill: '#e8b9cb', opacity: .5 }, g);
    for (const x of [200, 760, 1320]) { el('rect', { x, y: 160, width: 400, height: 440, rx: 30, fill: '#cfe6f2', stroke: '#e0b03a', 'stroke-width': 12 }, g); el('path', { d: `M${x + 60},${220} l70,-50 M${x + 60},${300} l150,-110`, stroke: '#fff', 'stroke-width': 10, opacity: .6 }, g);
      for (let i = 0; i < 6; i++) { el('circle', { cx: x + 30 + i * 68, cy: 150, r: 12, fill: '#fff8e0' }, g); el('circle', { cx: x + 30 + i * 68, cy: 150, r: 26, fill: radial('#fff1c4', .6, .2) }, g); }
      el('rect', { x: x + 40, y: 620, width: 320, height: 26, rx: 10, fill: '#f4efe6' }, g); for (let i = 0; i < 4; i++) el('rect', { x: x + 70 + i * 70, y: 570 + (i % 2) * 10, width: 34, height: 50 - (i % 2) * 10, rx: 8, fill: ['#ff8fa3', '#7fd6c2', '#ffd98a', '#b4a5ff'][i] }, g); }
    el('rect', { x: 1780, y: 300, width: 40, height: 400, rx: 20, fill: '#fff' }, g); for (let i = 0; i < 6; i++) el('path', { d: `M1780,${320 + i * 64} l40,30`, stroke: '#d93a3a', 'stroke-width': 14 }, g);
    floorBand(g, ['#e9d6de', '#d8c0ca'], '#fff', .4);
    for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) el('path', { d: `M${i * 200 - j * 80},${FLOOR + j * 110} h200 l-80,110 h-200z`, fill: '#fff', opacity: .25 }, g);
    R.people = el('g', {}, g); return R; } });

Story.place({ key: 'jewellery', name: 'Jewellery shop', words: ['jewellery shop', 'jewelry shop', 'jewellers', 'jewelers', 'jewellery', 'jewelry', 'sunar', 'sunaar', 'gold shop', 'tanishq', 'ज्वैलर्स', 'सुनार'], glow: '#e0b03a', seat: 'stool',
  build(g, mood) { const R = {};
    wall(g, '#6b1f2e', '#4f1622'); for (let i = 0; i < 14; i++) el('path', { d: `M${i * 150},0 v860`, stroke: '#e0b03a', 'stroke-width': 3, opacity: .25 }, g);
    for (const x of [300, 960, 1620]) { el('circle', { cx: x, cy: 70, r: 200, fill: radial('#fff1c4', .45, .2) }, g); el('path', { d: `M${x},0 v50`, stroke: '#e0b03a', 'stroke-width': 4 }, g); el('circle', { cx: x, cy: 70, r: 26, fill: '#fff8e0' }, g); }
    // glass cases along the back with gold on red velvet
    for (const [x, w] of [[120, 760], [1040, 760]]) { el('rect', { x, y: 230, width: w, height: 300, rx: 12, fill: '#2a0d14' }, g); el('rect', { x: x + 16, y: 246, width: w - 32, height: 268, rx: 8, fill: '#9a2a3e' }, g);
      for (let i = 0; i < 5; i++) { const cx = x + 90 + i * (w - 180) / 4; el('path', { d: `M${cx - 50},300 Q${cx},420 ${cx + 50},300`, fill: 'none', stroke: '#f2c14e', 'stroke-width': 10 }, g); el('circle', { cx, cy: 400, r: 14, fill: '#d93a3a', stroke: '#f2c14e', 'stroke-width': 4 }, g);
        el('circle', { cx: cx - 30, cy: 470, r: 22, fill: 'none', stroke: '#f2c14e', 'stroke-width': 7 }, g); el('circle', { cx: cx + 30, cy: 470, r: 22, fill: 'none', stroke: '#f2c14e', 'stroke-width': 7 }, g); }
      el('rect', { x, y: 230, width: w, height: 300, rx: 12, fill: '#fff', opacity: .08 }, g); }
    el('rect', { x: 0, y: 640, width: W, height: 220, fill: '#3a0f19' }, g); el('rect', { x: 0, y: 630, width: W, height: 20, fill: '#e0b03a' }, g); el('rect', { x: 0, y: 650, width: W, height: 90, fill: '#fff', opacity: .07 }, g);
    const sparks = [0, 1, 2, 3, 4, 5].map(i => el('path', { d: 'M0,-10 L3,-3 L10,0 L3,3 L0,10 L-3,3 L-10,0 L-3,-3Z', fill: '#fff8e0' }, g));
    floorBand(g, ['#e8d8b8', '#d4c29e'], '#000', .08);
    R.people = el('g', {}, g);
    R.update = t => sparks.forEach((s, i) => { const f = (t * .7 + i * .29) % 1; s.setAttribute('transform', `translate(${200 + i * 300},${300 + (i % 3) * 70}) scale(${Math.sin(f * Math.PI)})`); });
    return R; } });

Story.place({ key: 'mosque', name: 'Mosque', words: ['mosque', 'masjid', 'dargah', 'eid', 'मस्जिद', 'दरगाह', 'ईद'], glow: '#7fd6c2', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, up = front(g, L, 47);
    el('rect', { x: 460, y: 330, width: 1000, height: 530, fill: '#f4efe6' }, g); dome(g, 960, 330, 230, '#3f8f7a', '#e0b03a'); dome(g, 620, 360, 90, '#3f8f7a', '#e0b03a'); dome(g, 1300, 360, 90, '#3f8f7a', '#e0b03a');
    for (const x of [300, 1620]) { el('rect', { x: x - 34, y: 160, width: 68, height: 700, fill: '#f4efe6' }, g); el('rect', { x: x - 46, y: 300, width: 92, height: 20, fill: '#d9cdb8' }, g); el('rect', { x: x - 46, y: 520, width: 92, height: 20, fill: '#d9cdb8' }, g); dome(g, x, 160, 44, '#3f8f7a', '#e0b03a'); }
    el('path', { d: 'M820,860 V560 Q960,420 1100,560 V860Z', fill: '#2f6f5e' }, g); el('path', { d: 'M850,860 V575 Q960,460 1070,575 V860Z', fill: lit(L) ? '#ffd98a' : '#3a7a68', opacity: lit(L) ? .85 : 1 }, g);
    for (const x of [560, 1260]) el('path', { d: `M${x},700 V560 Q${x + 50},500 ${x + 100},560 V700Z`, fill: '#2f6f5e', opacity: .85 }, g);
    if (lit(L)) for (let i = 0; i < 26; i++) el('circle', { cx: 470 + i * 38, cy: 340, r: 6, fill: '#ffd98a' }, g);
    steps(g, 760, 400, 860 - 66, 3, '#e3d8c4');
    R.people = el('g', {}, g); R.update = up; return R; } });

Story.place({ key: 'church', name: 'Church', words: ['church', 'girja', 'girjaghar', 'chapel', 'christmas', 'चर्च', 'गिरजाघर', 'क्रिसमस'], glow: '#c9a5ff', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, up = front(g, L, 53);
    el('rect', { x: 560, y: 360, width: 800, height: 500, fill: '#e9e2d6' }, g); el('path', { d: 'M520,380 L960,140 L1400,380Z', fill: '#8a5a5a' }, g);
    el('rect', { x: 880, y: 60, width: 160, height: 320, fill: '#e9e2d6' }, g); el('path', { d: 'M860,80 L960,-60 L1060,80Z', fill: '#8a5a5a' }, g); el('path', { d: 'M960,-40 v-60 M935,-80 h50', stroke: '#e0b03a', 'stroke-width': 10 }, g);
    el('circle', { cx: 960, cy: 300, r: 70, fill: '#fff' }, g); for (let i = 0; i < 8; i++) el('path', { d: `M960,300 L${960 + 66 * Math.cos(i * Math.PI / 4)},${300 + 66 * Math.sin(i * Math.PI / 4)} A66,66 0 0 1 ${960 + 66 * Math.cos((i + 1) * Math.PI / 4)},${300 + 66 * Math.sin((i + 1) * Math.PI / 4)}Z`, fill: ['#d93a3a', '#2f6fd6', '#f2c14e', '#3f8f5a'][i % 4], opacity: lit(L) ? 1 : .8 }, g);
    el('path', { d: 'M860,860 V560 Q960,460 1060,560 V860Z', fill: '#5a3d2b' }, g); el('path', { d: 'M960,560 v300', stroke: '#3a2a22', 'stroke-width': 6 }, g);
    for (const x of [640, 1200]) { el('path', { d: `M${x},640 V500 Q${x + 40},450 ${x + 80},500 V640Z`, fill: lit(L) ? '#ffd98a' : '#9cc3e6', opacity: .85 }, g); }
    for (const x of [420, 1500]) { lampGlow(g, x, 600, 160, lit(L)); el('rect', { x: x - 6, y: 600, width: 12, height: 260, fill: '#23262f' }, g); el('rect', { x: x - 22, y: 570, width: 44, height: 36, rx: 8, fill: lit(L) ? '#fff1c4' : '#d7dbe6' }, g); }
    plant(g, 300, 862, .9, '#7a6a5a'); plant(g, 1640, 862, .9, '#7a6a5a');
    R.people = el('g', {}, g); R.update = up; return R; } });

Story.place({ key: 'gurudwara', name: 'Gurudwara', words: ['gurudwara', 'gurdwara', 'golden temple', 'langar', 'gurudwara sahib', 'गुरुद्वारा', 'लंगर'], glow: '#f2c14e', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, up = front(g, L, 59, ['#f4efe6', '#e3dccb']);
    el('rect', { x: 0, y: 690, width: W, height: 70, fill: '#5f8fc2', opacity: .7 }, g); for (let i = 0; i < 10; i++) el('path', { d: `M${i * 200},720 h120`, stroke: '#fff', 'stroke-width': 4, opacity: .5 }, g);
    el('rect', { x: 560, y: 360, width: 800, height: 330, fill: '#f8f4ea' }, g); el('rect', { x: 560, y: 360, width: 800, height: 30, fill: '#e0b03a' }, g); dome(g, 960, 360, 170, '#e0b03a', '#c99a2a');
    for (const x of [620, 780, 1140, 1300]) dome(g, x, 380, 50, '#e0b03a', '#c99a2a');
    for (let i = 0; i < 7; i++) el('path', { d: `M${610 + i * 108},690 V500 Q${640 + i * 108},460 ${670 + i * 108},500 V690Z`, fill: lit(L) ? '#ffd98a' : '#e9dcc3' }, g);
    el('rect', { x: 1600, y: 160, width: 14, height: 540, fill: '#c99a2a' }, g); const flag = el('path', { fill: '#f28c38' }, g);
    if (lit(L)) for (let i = 0; i < 20; i++) el('circle', { cx: 580 + i * 40, cy: 380, r: 6, fill: '#fff8e0' }, g);
    floorBand(g, ['#f4efe6', '#e3dccb'], '#000', .06);
    R.people = el('g', {}, g);
    R.update = t => { up(t); const w = Math.sin(t * 3) * 14; flag.setAttribute('d', `M1614,170 Q${1700},${190 + w} ${1780},${180 - w} L${1780},300 Q${1700},${310 + w} 1614,290Z`); };
    return R; } });

Story.place({ key: 'stage', name: 'Stage', words: ['stage', 'auditorium', 'annual function', 'function', 'event', 'concert', 'performance', 'drama', 'natak', 'award show', 'speech', 'मंच', 'स्टेज', 'नाटक'], glow: '#ff7a9a', seat: 'chair',
  build(g, mood) { const R = {};
    el('rect', { x: 0, y: 0, width: W, height: FLOOR, fill: '#1a1020' }, g); el('rect', { x: 300, y: 120, width: 1320, height: 740, fill: grad(['#2a1838', '#4a2450']) }, g);
    const beams = [0, 1, 2].map(i => el('path', { fill: radial('#fff1c4', .5, .3) }, g));
    for (const s of [-1, 1]) { el('path', { d: s < 0 ? 'M0,0 H420 Q360,300 400,860 H0Z' : 'M1920,0 H1500 Q1560,300 1520,860 H1920Z', fill: '#a81c3c' }, g);
      for (let i = 0; i < 6; i++) el('path', { d: s < 0 ? `M${40 + i * 60},0 Q${30 + i * 60},400 ${45 + i * 62},860` : `M${1880 - i * 60},0 Q${1890 - i * 60},400 ${1875 - i * 62},860`, stroke: '#7a1430', 'stroke-width': 8, fill: 'none' }, g); }
    el('path', { d: 'M0,0 H1920 V120 Q1440,180 960,140 Q480,180 0,120Z', fill: '#c42446' }, g); for (let i = 0; i < 12; i++) el('circle', { cx: 120 + i * 155, cy: 40, r: 14, fill: '#ffd98a' }, g);
    el('rect', { x: 700, y: 180, width: 520, height: 110, rx: 14, fill: '#f2c14e' }, g); txt(g, 960, 255, 'ANNUAL DAY', { 'text-anchor': 'middle', 'font-size': 58, fill: '#4a2450', 'letter-spacing': 6 }, g);
    el('path', { d: 'M1360,860 V540', stroke: '#23262f', 'stroke-width': 10 }, g); el('ellipse', { cx: 1360, cy: 520, rx: 22, ry: 34, fill: '#3a3f55' }, g); el('path', { d: 'M1320,860 h80', stroke: '#23262f', 'stroke-width': 14 }, g);
    floorBand(g, ['#8a5a3c', '#6a4430'], '#000', .2);
    R.people = el('g', {}, g);
    R.update = t => beams.forEach((b, i) => { const x = 600 + i * 360 + Math.sin(t * .7 + i * 2) * 120; b.setAttribute('d', `M${x - 30},0 L${x + 30},0 L${x + 260},${FLOOR + 100} L${x - 260},${FLOOR + 100}Z`); b.setAttribute('opacity', .45 + .15 * Math.sin(t * 1.3 + i)); });
    return R; } });

Story.place({ key: 'zoo', name: 'Zoo', words: ['zoo', 'chidiyaghar', 'safari', 'animal park', 'wildlife park', 'चिड़ियाघर'], glow: '#9cc76a', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, up = sky(g, 0, 0, W, 760, L, 61);
    el('path', { d: `M0,560 Q480,440 960,540 T${W},520 V${FLOOR} H0z`, fill: L === 'night' ? '#1f4a3a' : '#8cc47e' }, g);
    for (const [tx, s] of [[180, 1], [1740, .9]]) { const tg = el('g', { transform: `translate(${tx},700) scale(${s})` }, g); el('rect', { x: -14, y: -300, width: 28, height: 300, fill: '#6a4a36' }, tg); for (const [dx, dy, rr] of [[0, -340, 120], [-90, -280, 90], [90, -290, 96]]) el('circle', { cx: dx, cy: dy, r: rr, fill: '#4f9a63' }, tg); }
    // a giraffe and an elephant behind the fence
    const gir = el('g', { transform: 'translate(620,640)' }, g); el('ellipse', { cx: 0, cy: 0, rx: 110, ry: 60, fill: '#e8b04a' }, gir); for (const lx of [-70, -30, 40, 80]) el('rect', { x: lx, y: 30, width: 18, height: 150, fill: '#e8b04a' }, gir);
    const neck = el('g', {}, gir); el('path', { d: 'M60,-20 L140,-260 L176,-250 L100,-10Z', fill: '#e8b04a' }, neck); el('ellipse', { cx: 168, cy: -270, rx: 46, ry: 26, fill: '#e8b04a' }, neck); el('circle', { cx: 176, cy: -278, r: 6, fill: '#23262f' }, neck);
    for (let i = 0; i < 12; i++) el('circle', { cx: -80 + (i % 6) * 32, cy: -20 + Math.floor(i / 6) * 34, r: 12, fill: '#a8642a' }, gir);
    const ele = el('g', { transform: 'translate(1260,680)' }, g); el('ellipse', { cx: 0, cy: 0, rx: 160, ry: 110, fill: '#9aa0ac' }, ele); for (const lx of [-110, -50, 50, 110]) el('rect', { x: lx - 24, y: 50, width: 48, height: 120, rx: 14, fill: '#9aa0ac' }, ele);
    el('circle', { cx: -170, cy: -40, r: 80, fill: '#9aa0ac' }, ele); const ear = el('ellipse', { cx: -120, cy: -40, rx: 50, ry: 70, fill: '#8a909c' }, ele); const trunk = el('path', { fill: 'none', stroke: '#9aa0ac', 'stroke-width': 30, 'stroke-linecap': 'round' }, ele); el('circle', { cx: -200, cy: -60, r: 7, fill: '#23262f' }, ele);
    // the fence and the sign
    el('rect', { x: 0, y: 770, width: W, height: 14, fill: '#6a4a36' }, g); el('rect', { x: 0, y: 700, width: W, height: 12, fill: '#6a4a36' }, g); for (let i = 0; i < 25; i++) el('rect', { x: i * 80, y: 680, width: 14, height: 180, fill: '#7a5137' }, g);
    el('rect', { x: 860, y: 520, width: 200, height: 90, rx: 10, fill: '#3f8f5a' }, g); el('rect', { x: 950, y: 610, width: 20, height: 170, fill: '#6a4a36' }, g); txt(g, 960, 578, 'ZOO', { 'text-anchor': 'middle', 'font-size': 48, fill: '#fff' }, g);
    floorBand(g, ['#d8c79e', '#c2b086'], '#7a6a4a', .15);
    R.people = el('g', {}, g);
    R.update = t => { up(t); neck.setAttribute('transform', `rotate(${Math.sin(t * .8) * 4} 80 -10)`); ear.setAttribute('rx', 50 + 6 * Math.sin(t * 3)); trunk.setAttribute('d', `M-230,-20 q${-20 + 10 * Math.sin(t * 1.2)},60 ${10 * Math.sin(t)},120 q10,30 30,${20 + 10 * Math.sin(t * 1.5)}`); };
    return R; } });

Story.place({ key: 'waterfall', name: 'Waterfall', words: ['waterfall', 'water fall', 'jharna', 'falls', 'jhanna', 'झरना'], glow: '#7fd0e8', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, up = sky(g, 0, 0, W, 760, L, 67), dark = L === 'night';
    const rock = dark ? '#3a3f55' : '#8a8f9c', rock2 = dark ? '#2b2f42' : '#6f7482';
    el('path', { d: 'M0,760 L0,200 Q200,140 420,220 L600,160 L760,240 L760,760Z', fill: rock }, g); el('path', { d: `M1160,760 L1160,240 L1320,170 L1520,230 Q1720,150 ${W},210 L${W},760Z`, fill: rock }, g);
    el('rect', { x: 740, y: 230, width: 440, height: 520, fill: dark ? '#4a6a9a' : '#9cd8f0' }, g);
    const streaks = []; for (let i = 0; i < 14; i++) streaks.push({ e: el('path', { stroke: '#fff', 'stroke-width': 6 + (i % 3) * 3, 'stroke-linecap': 'round', opacity: .7 }, g), x: 760 + i * 30, p: i * .23 });
    for (const [x, y, r] of [[200, 380, 120], [380, 300, 90], [1400, 330, 110], [1700, 280, 90], [560, 520, 80], [1300, 540, 80]]) el('ellipse', { cx: x, cy: y, rx: r, ry: r * .7, fill: rock2 }, g);
    for (const [x, y] of [[100, 260], [300, 200], [1560, 230], [1800, 250]]) for (let k = 0; k < 3; k++) el('circle', { cx: x + k * 40, cy: y - k * 20, r: 50, fill: dark ? '#1f4a3a' : '#4f9a63' }, g);
    el('rect', { x: 0, y: 690, width: W, height: 90, fill: dark ? '#36507a' : '#7cc5e6' }, g); const foam = [0, 1, 2, 3, 4, 5].map(i => el('ellipse', { cy: 700, fill: '#fff', opacity: .7 }, g));
    el('rect', { x: 0, y: 760, width: W, height: 100, fill: rock2 }, g); for (let i = 0; i < 20; i++) el('ellipse', { cx: 50 + i * 100, cy: 770, rx: 60, ry: 18, fill: rock }, g);
    floorBand(g, dark ? ['#4a4c5f', '#3b3d4e'] : ['#b9b0a0', '#a39a8a'], '#000', .1);
    R.people = el('g', {}, g);
    R.update = t => { up(t); streaks.forEach(s => { const f = (t * 1.4 + s.p) % 1; s.e.setAttribute('d', `M${s.x},${240 + f * 440} v${60 + f * 40}`); s.e.setAttribute('opacity', .7 * (1 - f * .6)); });
      foam.forEach((e, i) => { e.setAttribute('cx', 780 + i * 70 + Math.sin(t * 3 + i) * 10); e.setAttribute('rx', 50 + 14 * Math.sin(t * 4 + i)); e.setAttribute('ry', 16); }); };
    return R; } });

Story.place({ key: 'court', name: 'Court', words: ['court', 'courtroom', 'court room', 'adalat', 'kachehri', 'kachahri', 'judge', 'case', 'अदालत', 'कचहरी', 'कोर्ट'], glow: '#b98a5e', seat: 'bench',
  build(g, mood) { const R = {};
    wall(g, '#d9c3a0', '#c4ab86'); for (let i = 0; i < 12; i++) el('rect', { x: i * 165, y: 0, width: 150, height: 600, fill: '#b98a5e', opacity: .35 }, g);
    el('circle', { cx: 960, cy: 150, r: 80, fill: '#e0b03a' }, g); el('circle', { cx: 960, cy: 150, r: 56, fill: '#c99a2a' }, g); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; el('path', { d: `M960,150 L${960 + Math.cos(a) * 52},${150 + Math.sin(a) * 52}`, stroke: '#e0b03a', 'stroke-width': 4 }, g); }
    // the judge's raised bench, the clerk's desk and the rails, all at the back
    el('rect', { x: 560, y: 300, width: 800, height: 330, fill: '#6a4430' }, g); el('rect', { x: 540, y: 280, width: 840, height: 34, rx: 8, fill: '#8a5a3c' }, g); for (let i = 0; i < 5; i++) el('rect', { x: 600 + i * 150, y: 340, width: 120, height: 250, rx: 8, fill: '#5a3826' }, g);
    el('rect', { x: 900, y: 200, width: 120, height: 90, rx: 10, fill: '#3a2a22' }, g); el('rect', { x: 820, y: 640, width: 280, height: 120, fill: '#7a5137' }, g);
    for (const x of [60, 1460]) { el('rect', { x, y: 600, width: 400, height: 18, fill: '#8a5a3c' }, g); for (let i = 0; i < 9; i++) el('rect', { x: x + 10 + i * 46, y: 600, width: 12, height: 260, fill: '#8a5a3c' }, g); }
    el('path', { d: 'M1640,300 v160 M1600,330 h80 M1600,330 l-20,60 h40z M1680,330 l-20,60 h40z', stroke: '#c99a2a', 'stroke-width': 6, fill: 'none' }, g);
    floorBand(g, ['#a87a50', '#8a5a3c'], '#000', .12);
    R.people = el('g', {}, g); return R; } });

Story.place({ key: 'pool', name: 'Swimming pool', words: ['swimming pool', 'pool', 'pool side', 'poolside', 'swimming', 'pool party', 'स्विमिंग पूल'], glow: '#5fc6e8', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}, up = sky(g, 0, 0, W, 600, L, 71), dark = L === 'night';
    el('rect', { x: 0, y: 420, width: W, height: 180, fill: dark ? '#2b2d4f' : '#f4efe6' }, g); for (let i = 0; i < 9; i++) el('rect', { x: 60 + i * 210, y: 450, width: 150, height: 100, rx: 8, fill: dark ? '#ffd98a' : '#9cc3e6', opacity: dark ? .6 : .7 }, g);
    for (const x of [140, 1700]) { el('path', { d: `M${x},420 L${x - 120},600 H${x + 120}Z`, fill: '#e2574c' }, g); el('rect', { x: x - 6, y: 420, width: 12, height: 200, fill: '#23262f' }, g); }
    el('rect', { x: 0, y: 600, width: W, height: 260, fill: dark ? '#1f5a7a' : '#4fb6e0' }, g); el('rect', { x: 0, y: 596, width: W, height: 14, fill: '#f4efe6' }, g);
    const waves = []; for (let i = 0; i < 9; i++) waves.push(el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 5, opacity: .5, 'stroke-linecap': 'round' }, g));
    for (let i = 0; i < 4; i++) el('path', { d: `M0,${660 + i * 50} H${W}`, stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '30 40', opacity: .3 }, g);
    el('path', { d: 'M1500,860 v-200 M1560,860 v-200 M1500,700 h60 M1500,760 h60', stroke: '#c8ccd6', 'stroke-width': 8 }, g);
    floorBand(g, ['#e9e2d2', '#d6cdb8'], '#000', .06);
    R.people = el('g', {}, g);
    R.update = t => { up(t); waves.forEach((w, i) => { const x = (i * 230 + t * 40) % (W + 200) - 100, y = 630 + (i % 4) * 55; w.setAttribute('d', `M${x},${y} q20,-10 40,0 t40,0`); }); };
    return R; } });
})();
