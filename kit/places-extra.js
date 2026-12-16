// Scriptly: a fourth set of places. Same rules as kit/sets.js: everything stands behind the floor line (y 860),
// people stand in front, and the wall behind the heads (y 480 to 700) stays calm so faces read clearly.
(function () {
const P = def => Story.place(def);
const rect = (g, x, y, w, h, fill, extra) => el('rect', Object.assign({ x, y, width: w, height: h, fill }, extra || {}), g);
const wall = (g, c1, c2) => rect(g, 0, 0, W, FLOOR, grad([c1, c2]));
const bricks = (g, c, op = .18) => { for (let r = 0; r * 54 < FLOOR; r++) for (let q = -1; q * 120 < W; q++) rect(g, q * 120 + (r % 2) * 60, r * 54, 112, 46, c, { rx: 4, opacity: op }); };
const tube = (g, x, y, w) => { rect(g, x, y, w, 14, '#f4f7ff', { rx: 7 }); el('ellipse', { cx: x + w / 2, cy: y + 30, rx: w * .7, ry: 60, fill: radial('#ffffff', .25, .15) }, g); };
const night = L => L === 'night';
function tyre(g, x, y, r) { el('circle', { cx: x, cy: y, r, fill: '#23262f' }, g); el('circle', { cx: x, cy: y, r: r * .5, fill: '#5a5f6e' }, g); el('circle', { cx: x, cy: y, r: r * .2, fill: '#23262f' }, g); }
function carSide(g, x, y, s, c) { const k = el('g', { transform: `translate(${x},${y}) scale(${s})` }, g);
  el('path', { d: 'M-300,-60 L-300,-160 Q-290,-190 -250,-195 L-170,-200 L-110,-300 Q-90,-320 -50,-320 L140,-320 Q180,-320 200,-290 L260,-200 Q300,-195 310,-160 L310,-60Z', fill: c }, k);
  el('path', { d: 'M-90,-290 L-30,-290 L-30,-205 L-150,-205Z M0,-290 L130,-290 Q160,-290 175,-265 L220,-205 L0,-205Z', fill: '#cfe6f5' }, k);
  tyre(k, -180, -60, 60); tyre(k, 190, -60, 60); return k; }
function palm(g, x, y, s) { const p = el('g', { transform: `translate(${x},${y}) scale(${s})` }, g); el('path', { d: 'M0,0 Q-20,-200 30,-380', stroke: '#8a5a3c', 'stroke-width': 26, fill: 'none', 'stroke-linecap': 'round' }, p);
  for (const a of [-150, -110, -60, -20, 20]) el('path', { d: `M30,-380 q${Math.cos(a * Math.PI / 180) * 90},${Math.sin(a * Math.PI / 180) * 90 - 30} ${Math.cos(a * Math.PI / 180) * 190},${Math.sin(a * Math.PI / 180) * 190 + 40}`, stroke: '#3f8f5a', 'stroke-width': 24, fill: 'none', 'stroke-linecap': 'round' }, p); return p; }
function sea(g, y, L) { const c = night(L) ? ['#1b2a55', '#0e1838'] : L === 'evening' ? ['#f2a774', '#4f7fb0'] : L === 'rain' ? ['#6f8296', '#4f6278'] : ['#5fb2e6', '#2f7fbf']; rect(g, 0, y, W, FLOOR - y, grad(c));
  const waves = []; for (let i = 0; i < 9; i++) waves.push(el('path', { stroke: '#ffffff', 'stroke-width': 4, fill: 'none', opacity: .35, 'stroke-linecap': 'round' }, g)); return t => waves.forEach((w, i) => { const yy = y + 30 + i * (FLOOR - y - 40) / 9, x0 = ((i * 410 + t * (14 + i * 3)) % (W + 300)) - 150; w.setAttribute('d', `M${x0},${yy} q30,-10 60,0 t60,0`); }); }

P({ key: 'garage', name: 'Garage', words: ['garage', 'car garage', 'mechanic shop', 'mechanic', 'workshop', 'service centre', 'service center', 'repair shop', 'gairaj', 'गैराज', 'वर्कशॉप'], glow: '#f2a541', seat: 'stool',
  build(g, mood) { const R = {};
    wall(g, '#9aa1ad', '#7f8693'); rect(g, 0, 0, W, 90, '#5a606e');
    // a half-open shutter with the street light behind it, tools on a board, tyres and a drum
    rect(g, 560, 150, 760, 560, '#2a2f3c'); const up = sky(g, 580, 470, 720, 240, lightOf(mood), 61); for (let i = 0; i < 12; i++) rect(g, 560, 150 + i * 27, 760, 22, '#b8bec9', { opacity: .95 });
    rect(g, 540, 140, 800, 20, '#5a606e'); rect(g, 1420, 200, 380, 300, '#c9a46a', { rx: 8 });
    // a spanner, a hammer and a saw hanging on pegs
    for (const x of [1500, 1610, 1720]) el('circle', { cx: x, cy: 236, r: 7, fill: '#6a4430' }, g);
    el('path', { d: 'M1500,250 v150', stroke: '#8f97a8', 'stroke-width': 16, 'stroke-linecap': 'round' }, g); el('path', { d: 'M1478,250 a22,22 0 1 1 44,0 l-12,0 l0,-12 l-20,0 l0,12z', fill: '#8f97a8' }, g); el('circle', { cx: 1500, cy: 404, r: 14, fill: 'none', stroke: '#8f97a8', 'stroke-width': 8 }, g);
    el('path', { d: 'M1610,250 v170', stroke: '#8a5a3c', 'stroke-width': 18, 'stroke-linecap': 'round' }, g); rect(g, 1572, 236, 76, 34, '#5a606e', { rx: 6 });
    el('path', { d: 'M1700,250 h40 v40 l-12,140 h-16 l-12,-140z', fill: '#c8ccd6' }, g); rect(g, 1696, 240, 48, 30, '#d93a3a', { rx: 8 });
    rect(g, 1460, 440, 300, 34, '#5a606e', { rx: 8 }); for (let i = 0; i < 5; i++) rect(g, 1480 + i * 56, 430, 30, 14, ['#d93a3a', '#f2c14e', '#2f6fd6', '#3f8f5a', '#f28c38'][i], { rx: 4 });
    for (let i = 0; i < 3; i++) tyre(g, 260, 800 - i * 110, 70); tyre(g, 400, 800, 70);
    rect(g, 1640, 620, 140, 240, '#d93a3a', { rx: 14 }); rect(g, 1640, 680, 140, 14, '#a82a2a'); rect(g, 1640, 780, 140, 14, '#a82a2a');
    floorBand(g, ['#7d838f', '#5f6570'], '#000', .1); el('ellipse', { cx: 1200, cy: 940, rx: 140, ry: 22, fill: '#23262f', opacity: .35 }, g);
    R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'factory', name: 'Factory', words: ['factory', 'mill', 'karkhana', 'warehouse', 'godown', 'godaam', 'industry', 'फ़ैक्टरी', 'फैक्ट्री', 'कारख़ाना', 'गोदाम'], glow: '#f28c38', seat: 'stool',
  build(g, mood) { const R = {};
    wall(g, '#b07a5c', '#8f5f46'); bricks(g, '#6a3f2c', .22); rect(g, 0, 0, W, 70, '#3a3f55');
    for (const x of [300, 960, 1620]) { el('path', { d: `M${x},70 v60`, stroke: '#23262f', 'stroke-width': 6 }, g); el('path', { d: `M${x - 70},130 h140 l-30,40 h-80z`, fill: '#3a3f55' }, g); el('ellipse', { cx: x, cy: 260, rx: 200, ry: 120, fill: radial('#ffe7b0', .4, .2) }, g); }
    // machines with dials, a turning wheel, and boxes going along the belt at the back
    rect(g, 120, 360, 420, 400, '#5a7a8a', { rx: 16 }); for (let i = 0; i < 3; i++) { el('circle', { cx: 210 + i * 120, cy: 450, r: 36, fill: '#e3e7ee', stroke: '#3a3f55', 'stroke-width': 8 }, g); }
    rect(g, 200, 560, 260, 120, '#3a4d58', { rx: 10 }); const wheel = el('g', { transform: 'translate(1640,360)' }, g); el('circle', { r: 150, fill: 'none', stroke: '#3a3f55', 'stroke-width': 28 }, wheel);
    for (let i = 0; i < 6; i++) el('path', { d: `M0,0 L${Math.cos(i * Math.PI / 3) * 150},${Math.sin(i * Math.PI / 3) * 150}`, stroke: '#3a3f55', 'stroke-width': 16 }, wheel);
    rect(g, 1440, 520, 400, 260, '#5a7a8a', { rx: 16 }); rect(g, 0, 780, W, 30, '#3a3f55'); for (let x = 20; x < W; x += 60) el('circle', { cx: x, cy: 795, r: 10, fill: '#23262f' }, g);
    const boxes = [0, 1, 2, 3, 4, 5].map(() => rect(g, 0, 700, 90, 80, '#c9a46a', { rx: 6 }));
    floorBand(g, ['#6b6f78', '#4f535c'], '#000', .12);
    R.people = el('g', {}, g);
    R.update = t => { wheel.setAttribute('transform', `translate(1640,360) rotate(${t * 40})`); boxes.forEach((b, i) => b.setAttribute('x', ((i * 340 + t * 60) % (W + 200)) - 100)); }; return R; } });

P({ key: 'lab', name: 'Lab', words: ['lab', 'laboratory', 'science lab', 'chemistry lab', 'computer lab', 'research lab', 'prayogshala', 'प्रयोगशाला', 'लैब'], glow: '#7fd6c2', seat: 'stool',
  build(g, mood) { const R = {};
    wall(g, '#eef4f6', '#dce8ec'); rect(g, 0, 640, W, 220, '#c9dde3');
    rect(g, 160, 120, 560, 340, '#f8fbfc', { rx: 10, stroke: '#b7c6cf', 'stroke-width': 12 });
    for (let i = 0; i < 5; i++) el('path', { d: `M210,${180 + i * 52} q${80 + i * 20},${-20} ${200 + i * 40},0 t${120},0`, stroke: ['#2f6fd6', '#d93a3a', '#3f8f5a', '#2f6fd6', '#8e44ad'][i], 'stroke-width': 6, fill: 'none' }, g);
    // shelves of coloured bottles, a bench with flasks and a microscope
    for (let r = 0; r < 3; r++) { rect(g, 1180, 150 + r * 130, 600, 14, '#8a5a3c'); for (let i = 0; i < 7; i++) { const x = 1210 + i * 82, c = ['#ff8fa3', '#7fd6c2', '#f2c14e', '#9cc3e6', '#b4a5ff', '#7fb77e', '#f28c38'][(i + r) % 7];
      rect(g, x, 150 + r * 130 - 80, 44, 80, c, { rx: 10, opacity: .9 }); rect(g, x + 12, 150 + r * 130 - 100, 20, 22, '#c8ccd6'); } }
    rect(g, 820, 600, 1020, 40, '#f4f7f8'); const bub = [];
    for (let i = 0; i < 4; i++) { const x = 900 + i * 150; el('path', { d: `M${x - 10},480 v40 l-40,80 h100 l-40,-80 v-40z`, fill: '#dff3fb', stroke: '#9cc3e6', 'stroke-width': 4 }, g);
      el('path', { d: `M${x - 38},570 l-12,30 h100 l-12,-30z`, fill: ['#7fd6c2', '#ff8fa3', '#f2c14e', '#b4a5ff'][i] }, g); bub.push(el('circle', { cx: x, cy: 560, r: 5, fill: '#fff' }, g)); }
    rect(g, 1560, 470, 70, 130, '#3a3f55', { rx: 10 }); el('path', { d: 'M1580,470 l40,-80', stroke: '#3a3f55', 'stroke-width': 22, 'stroke-linecap': 'round' }, g); rect(g, 1530, 590, 140, 16, '#23262f');
    floorBand(g, ['#d6e2e6', '#bccdd3'], '#fff', .4);
    R.people = el('g', {}, g); R.update = t => bub.forEach((b, i) => { const f = (t * .8 + i * .27) % 1; b.setAttribute('cy', 560 - f * 70); b.setAttribute('opacity', 1 - f); }); return R; } });

P({ key: 'club', name: 'Club', words: ['club', 'nightclub', 'night club', 'disco', 'bar', 'pub', 'dance floor', 'dj', 'party club', 'क्लब', 'डिस्को', 'बार'], glow: '#b45cff', seat: 'stool',
  build(g, mood) { const R = {};
    wall(g, '#241536', '#3a1f52'); for (let i = 0; i < 14; i++) rect(g, i * 140, 0, 6, FLOOR, '#ffffff', { opacity: .04 });
    const beams = ['#ff4f7b', '#4fd6ff', '#ffd23f', '#b45cff'].map(c => el('path', { fill: c, opacity: .22 }, g));
    // the DJ desk, a mirror ball, and the bar with bottles
    rect(g, 760, 520, 400, 200, '#141019', { rx: 16 }); for (let i = 0; i < 2; i++) { el('circle', { cx: 860 + i * 200, cy: 560, r: 40, fill: '#2b2238', stroke: '#4fd6ff', 'stroke-width': 4 }, g); }
    rect(g, 780, 640, 360, 60, '#2b2238'); const eq = [0, 1, 2, 3, 4, 5, 6, 7].map(i => rect(g, 800 + i * 42, 650, 26, 40, i % 2 ? '#ff4f7b' : '#4fd6ff'));
    rect(g, 1380, 560, 520, 300, '#4a2a1f', { rx: 10 }); rect(g, 1380, 540, 520, 30, '#7a4a3a'); rect(g, 1400, 260, 480, 12, '#7a4a3a');
    for (let i = 0; i < 9; i++) { const x = 1420 + i * 52; rect(g, x, 190, 30, 70, ['#3f8f5a', '#d93a3a', '#f2c14e', '#9cc3e6'][i % 4], { rx: 8, opacity: .85 }); rect(g, x + 9, 170, 12, 24, '#23262f'); }
    el('path', { d: 'M960,0 v110', stroke: '#c8ccd6', 'stroke-width': 4 }, g); const ball = el('g', {}, g); el('circle', { cx: 960, cy: 160, r: 54, fill: '#c8ccd6' }, ball);
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j < 6) rect(g, 960 + i * 20 - 8, 160 + j * 20 - 8, 16, 16, '#ffffff', { opacity: .5 });
    floorBand(g, ['#1b1226', '#2a1a3a'], '#b45cff', .25);
    R.people = el('g', {}, g);
    R.update = t => { beams.forEach((b, i) => { const a = Math.sin(t * (.7 + i * .2) + i * 1.7) * 600; b.setAttribute('d', `M960,160 L${960 + a - 70},${FLOOR} L${960 + a + 70},${FLOOR}Z`); });
      eq.forEach((e, i) => { const h = 10 + 30 * Math.abs(Math.sin(t * 6 + i)); e.setAttribute('y', 690 - h); e.setAttribute('height', h); }); }; return R; } });

P({ key: 'boat', name: 'Boat', words: ['boat', 'nav', 'naav', 'nauka', 'ship', 'cruise', 'ferry', 'houseboat', 'shikara', 'deck', 'boat ride', 'yacht', 'नाव', 'जहाज़', 'जहाज', 'कश्ती'], glow: '#5fb2e6', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {};
    const up = sky(g, 0, 0, W, 520, L, 71); el('path', { d: 'M0,520 q300,-90 620,-40 q260,40 520,-20 q380,-80 780,30 V520Z', fill: night(L) ? '#1b2440' : '#7fa88a', opacity: .8 }, g);
    const wv = sea(g, 520, L);
    // the boat's side and rail behind the people, a canopy pole at the edges
    rect(g, 0, 700, W, 160, '#8a5a3c'); rect(g, 0, 700, W, 16, '#a8744f'); for (let x = 40; x < W; x += 150) rect(g, x, 620, 14, 90, '#6a4430');
    rect(g, 0, 612, W, 14, '#6a4430', { rx: 6 }); rect(g, 60, 0, 22, 700, '#6a4430'); rect(g, W - 82, 0, 22, 700, '#6a4430');
    el('path', { d: `M0,0 H${W} V70 q-${W / 8},40 -${W / 4},0 t-${W / 4},0 t-${W / 4},0 t-${W / 4},0Z`, fill: '#d93a3a', opacity: .9 }, g);
    floorBand(g, ['#b07a52', '#8f5f3f'], '#000', .1);
    R.people = el('g', {}, g); R.update = t => { up(t); wv(t); }; return R; } });

P({ key: 'petrolpump', name: 'Petrol pump', words: ['petrol pump', 'gas station', 'fuel station', 'petrol station', 'cng pump', 'diesel pump', 'filling station', 'पेट्रोल पंप'], glow: '#f2c14e', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {};
    const up = sky(g, 0, 0, W, 760, L, 81); rect(g, 0, 700, W, 160, '#8f949e'); rect(g, 0, 700, W, 10, '#c8ccd6');
    // the canopy on its posts, two pumps, and the price board
    rect(g, 240, 120, 1440, 90, '#2f6fd6', { rx: 10 }); rect(g, 240, 190, 1440, 26, '#f2c14e'); for (const x of [420, 1480]) rect(g, x, 216, 36, 500, '#e3e7ee');
    if (night(L) || L === 'evening') for (const x of [560, 960, 1360]) el('ellipse', { cx: x, cy: 260, rx: 260, ry: 110, fill: radial('#fff4c4', .4, .2) }, g);
    for (const x of [700, 1160]) { rect(g, x, 420, 140, 300, '#f6f3ec', { rx: 14 }); rect(g, x, 420, 140, 70, '#d93a3a', { rx: 14 }); rect(g, x + 25, 520, 90, 50, '#23262f', { rx: 6 }); el('path', { d: `M${x + 140},560 q60,20 40,120`, stroke: '#23262f', 'stroke-width': 10, fill: 'none' }, g); }
    rect(g, 1740, 220, 140, 300, '#23262f', { rx: 10 }); for (let i = 0; i < 3; i++) { rect(g, 1760, 250 + i * 90, 100, 60, '#3a1f1f'); el('text', { x: 1810, y: 293 + i * 90, 'text-anchor': 'middle', 'font-family': 'Figtree, sans-serif', 'font-weight': 800, 'font-size': 34, fill: '#ff6b4a' }, g).textContent = ['104', '92', '78'][i]; }
    rect(g, 1795, 520, 30, 200, '#3a3f55');
    floorBand(g, ['#6e737c', '#55595f'], '#fff', .12); for (let x = 0; x < W; x += 240) rect(g, x, 980, 120, 10, '#f6f3ec', { opacity: .7 });
    R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'parking', name: 'Parking', words: ['parking', 'parking lot', 'car park', 'basement', 'basement parking', 'parking area', 'garage parking', 'पार्किंग', 'बेसमेंट'], glow: '#9aa1ad', seat: 'bench',
  build(g, mood) { const R = {};
    wall(g, '#a3a8b1', '#8b919b'); rect(g, 0, 0, W, 100, '#6e737c'); for (const x of [320, 960, 1600]) tube(g, x - 120, 110, 240);
    for (const x of [140, 1040, 1780]) { rect(g, x - 60, 100, 120, 760, '#c8ccd6'); for (let y = 640; y < 860; y += 60) rect(g, x - 60, y, 120, 30, '#f2c14e'); }
    // cars parked against the back wall, a painted P and the bay lines
    carSide(g, 600, 860, .95, '#2f6fd6'); carSide(g, 1420, 860, .95, '#f6f3ec');
    el('circle', { cx: 1040, cy: 330, r: 70, fill: '#2f6fd6' }, g); el('text', { x: 1040, y: 360, 'text-anchor': 'middle', 'font-family': 'Figtree, sans-serif', 'font-weight': 900, 'font-size': 90, fill: '#fff' }, g).textContent = 'P';
    floorBand(g, ['#7a7f88', '#5f646c'], '#000', .08); for (let x = 0; x < W; x += 420) el('path', { d: `M${x},${FLOOR} L${x - 160},${H}`, stroke: '#f6f3ec', 'stroke-width': 8, opacity: .6 }, g);
    R.people = el('g', {}, g); return R; } });

P({ key: 'cave', name: 'Cave', words: ['cave', 'gufa', 'gupha', 'cavern', 'tunnel', 'गुफा', 'गुफ़ा'], glow: '#c97a3a', seat: 'stool',
  build(g, mood) { const L = lightOf(mood), R = {};
    rect(g, 0, 0, W, FLOOR, '#3b2a22');
    // light from the mouth at the back, rock edges all round, drips from the roof, and a torch on the wall
    el('ellipse', { cx: 960, cy: 600, rx: 360, ry: 300, fill: L === 'night' ? '#1b2440' : L === 'evening' ? '#f2a774' : '#cfe8f5' }, g); el('ellipse', { cx: 960, cy: 600, rx: 520, ry: 420, fill: radial('#ffe7c4', .3, .1) }, g);
    el('path', { d: `M0,0 H${W} V860 H1600 Q1500,560 1380,420 Q1180,190 960,250 Q700,190 560,400 Q420,560 320,860 H0Z`, fill: '#4a3428' }, g);
    for (let i = 0; i < 9; i++) { const x = 120 + i * 210, h = 60 + (i * 37) % 90; el('path', { d: `M${x - 30},0 L${x},${h} L${x + 30},0Z`, fill: '#5a4032' }, g); }
    for (const [x, y, r] of [[200, 300, 90], [1720, 260, 110], [380, 620, 70], [1560, 640, 80]]) el('ellipse', { cx: x, cy: y, rx: r, ry: r * .7, fill: '#5a4032' }, g);
    rect(g, 1780, 420, 16, 120, '#6a4430'); const fl = el('path', { fill: '#ffb03a' }, g); el('circle', { cx: 1788, cy: 410, r: 160, fill: radial('#ffb03a', .45, .2) }, g);
    const drip = el('circle', { r: 5, fill: '#9cc3e6' }, g);
    floorBand(g, ['#4f3a2e', '#3b2a22'], '#000', .12);
    R.people = el('g', {}, g);
    R.update = t => { const f = 1 + .15 * Math.sin(t * 13) + .1 * Math.sin(t * 7); fl.setAttribute('d', `M1770,415 Q1788,${380 - 30 * f} 1806,415 Q1788,430 1770,415Z`); const d = (t * .9) % 1; drip.setAttribute('cx', 750); drip.setAttribute('cy', 70 + d * 790); drip.setAttribute('opacity', 1 - d * .6); }; return R; } });

P({ key: 'island', name: 'Island', words: ['island', 'tapu', 'taapu', 'dweep', 'deserted island', 'tropical island', 'टापू', 'द्वीप'], glow: '#5fd6c2', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {};
    const up = sky(g, 0, 0, W, 560, L, 91); const wv = sea(g, 520, L);
    // sand at the people's feet with palms and a little hut, the open sea behind
    el('path', { d: `M0,860 L0,700 Q300,640 700,680 Q1100,720 1500,650 Q1760,620 ${W},680 V860Z`, fill: '#f0d9a4' }, g);
    palm(g, 220, 760, 1.1); palm(g, 1700, 740, 1.2); palm(g, 1500, 720, .8);
    el('path', { d: 'M380,700 L380,560 L560,560 L560,700Z', fill: '#c9a46a' }, g); el('path', { d: 'M340,570 L470,470 L600,570Z', fill: '#8a5a3c' }, g); rect(g, 450, 610, 50, 90, '#6a4430');
    floorBand(g, ['#f0d9a4', '#e0c487'], '#c9a46a', .15);
    R.people = el('g', {}, g); R.update = t => { up(t); wv(t); }; return R; } });

P({ key: 'hillroad', name: 'Hill road', words: ['hill road', 'mountain road', 'ghat road', 'pahadi road', 'pahadi rasta', 'winding road', 'mountain highway', 'पहाड़ी रास्ता', 'पहाड़ी सड़क'], glow: '#7fb77e', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {};
    const up = sky(g, 0, 0, W, 720, L, 101);
    el('path', { d: 'M0,520 L260,300 L520,480 L820,220 L1120,470 L1420,260 L1720,450 L1920,330 V720 H0Z', fill: night(L) ? '#27305a' : '#8fa8c8' }, g);
    el('path', { d: 'M0,600 Q300,470 620,560 Q960,650 1260,520 Q1600,400 1920,520 V720 H0Z', fill: night(L) ? '#1f3a33' : '#5f9a62' }, g);
    for (let i = 0; i < 16; i++) { const x = 40 + i * 122, y = 600 + (i % 3) * 30; el('path', { d: `M${x},${y} l40,-130 l40,130z`, fill: night(L) ? '#173028' : '#2f6f45' }, g); }
    // the road curving away, a crash barrier behind the people, and a milestone
    el('path', { d: 'M0,720 Q700,680 1100,600 Q1400,540 1600,560 L1660,580 Q1400,580 1120,650 Q760,730 0,780Z', fill: '#6e737c' }, g);
    rect(g, 0, 760, W, 100, '#7a7f88'); rect(g, 0, 700, W, 30, '#e3e7ee'); for (let x = 30; x < W; x += 180) rect(g, x, 700, 18, 100, '#c8ccd6');
    for (let x = 0; x < W; x += 120) rect(g, x, 704, 60, 22, '#f2c14e', { opacity: .9 });
    el('path', { d: 'M1720,860 v-120 q50,-50 100,0 v120z', fill: '#f6f3ec' }, g); el('path', { d: 'M1720,780 q50,-50 100,0', fill: '#f2c14e', opacity: .8 }, g);
    floorBand(g, ['#6e737c', '#55595f'], '#fff', .1);
    R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'graveyard', name: 'Graveyard', words: ['graveyard', 'cemetery', 'kabristan', 'qabristan', 'grave', 'burial ground', 'tomb', 'kabar', 'qabr', 'कब्रिस्तान', 'क़ब्रिस्तान', 'कब्र'], glow: '#8a94a6', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {};
    const up = sky(g, 0, 0, W, 760, L === 'day' ? 'rain' : L, 111);
    el('path', { d: 'M0,640 Q480,580 960,620 Q1440,660 1920,600 V860 H0Z', fill: night(L) ? '#1f3a33' : '#6f9a6a' }, g);
    for (const [x, s] of [[160, 1.3], [1760, 1.1]]) { el('path', { d: `M${x},640 v-${260 * s}`, stroke: '#4a3a30', 'stroke-width': 22 * s }, g); el('circle', { cx: x, cy: 640 - 300 * s, r: 120 * s, fill: night(L) ? '#173028' : '#3f6f4a' }, g); }
    // headstones in rows, an arched gate and a low wall
    for (let i = 0; i < 8; i++) { const x = 380 + i * 160, y = 690 + (i % 2) * 40, c = i % 3 === 1 ? '#a3a8b1' : '#bfc3cb';
      if (i % 4 === 2) { rect(g, x - 8, y - 120, 16, 120, c); rect(g, x - 40, y - 96, 80, 16, c); } else el('path', { d: `M${x - 40},${y} v-80 q40,-50 80,0 v80z`, fill: c }, g); rect(g, x - 50, y, 100, 14, '#8a8f99'); }
    rect(g, 0, 790, W, 70, '#9a9fa8'); rect(g, 0, 790, W, 12, '#b8bdc6'); el('path', { d: 'M880,790 v-200 q80,-100 160,0 v200', fill: 'none', stroke: '#4a4f5a', 'stroke-width': 16 }, g);
    floorBand(g, ['#7d8a6f', '#64705a'], '#000', .08);
    R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'aangan', name: 'Courtyard (aangan)', words: ['aangan', 'angan', 'courtyard', 'ghar ka aangan', 'inner courtyard', 'old house', 'आंगन', 'आँगन'], glow: '#e3a857', seat: 'stool',
  build(g, mood) { const L = lightOf(mood), R = {};
    const up = sky(g, 0, 0, W, 260, L, 121);
    // the house round the courtyard: doors, a window, a tulsi platform, a charpai, washing on a line
    rect(g, 0, 240, W, 620, '#e9c48f'); rect(g, 0, 240, W, 30, '#c9935a'); bricks(g, '#b07a4a', .08);
    for (const x of [180, 1560]) { rect(g, x, 380, 200, 380, '#8a5a3c', { rx: 8 }); el('path', { d: `M${x},380 q100,-80 200,0`, fill: '#c9935a' }, g); rect(g, x + 96, 390, 8, 360, '#6a4430'); }
    rect(g, 820, 330, 280, 180, '#6a8fb0', { rx: 6 }); for (let i = 1; i < 4; i++) rect(g, 820 + i * 70, 330, 8, 180, '#c9935a');
    rect(g, 860, 660, 200, 200, '#d9822b'); rect(g, 840, 650, 240, 24, '#c9935a'); for (const [a, l] of [[-30, 90], [-8, 120], [14, 110], [34, 80]]) el('path', { d: `M960,650 q${a * .6},${-l * .6} ${a * 1.5},${-l}`, stroke: '#3f8f5a', 'stroke-width': 12, 'stroke-linecap': 'round', fill: 'none' }, g);
    el('path', { d: 'M420,310 Q960,360 1500,310', stroke: '#6a4430', 'stroke-width': 4, fill: 'none' }, g);
    const cloths = [0, 1, 2, 3].map(i => el('rect', { x: 560 + i * 230, y: 330, width: 110, height: 90, rx: 6, fill: ['#ff8fa3', '#9cc3e6', '#f2c14e', '#7fd6c2'][i] }, g));
    rect(g, 1260, 720, 260, 30, '#8a5a3c'); for (const x of [1270, 1490]) rect(g, x, 740, 20, 120, '#6a4430'); for (let i = 0; i < 8; i++) el('path', { d: `M${1280 + i * 30},722 l20,26`, stroke: '#e9d7a8', 'stroke-width': 4 }, g);
    floorBand(g, ['#d9b47a', '#c49a5e'], '#8a5a3c', .12);
    R.people = el('g', {}, g); R.update = t => { up(t); cloths.forEach((c, i) => c.setAttribute('transform', `rotate(${Math.sin(t * 1.4 + i) * 3} ${615 + i * 230} 330)`)); }; return R; } });

P({ key: 'lift', name: 'Lift', words: ['lift', 'elevator', 'inside the lift', 'inside the elevator', 'लिफ़्ट', 'लिफ्ट'], glow: '#c8ccd6', seat: 'stool',
  build(g, mood) { const R = {};
    wall(g, '#c8ccd6', '#a9afba'); for (let i = 1; i < 6; i++) rect(g, i * 320, 0, 8, FLOOR, '#8f97a8', { opacity: .6 });
    rect(g, 0, 0, W, 70, '#8f97a8'); tube(g, 760, 60, 400);
    // a mirror strip, the button panel, the floor number, and a hand rail
    rect(g, 380, 140, 520, 340, '#dfe9f0', { rx: 8, opacity: .8 }); el('path', { d: 'M440,200 l80,-40 M440,260 l160,-80', stroke: '#fff', 'stroke-width': 10, opacity: .6 }, g);
    rect(g, 1480, 260, 160, 360, '#5a606e', { rx: 12 }); for (let i = 0; i < 10; i++) el('circle', { cx: 1530 + (i % 2) * 60, cy: 310 + Math.floor(i / 2) * 60, r: 20, fill: i === 7 ? '#ffd98a' : '#e3e7ee' }, g);
    rect(g, 1460, 120, 200, 100, '#23262f', { rx: 10 }); const num = el('text', { x: 1560, y: 192, 'text-anchor': 'middle', 'font-family': 'Figtree, sans-serif', 'font-weight': 800, 'font-size': 66, fill: '#ff6b4a' }, g);
    rect(g, 0, 640, W, 22, '#e3e7ee', { rx: 11 });
    floorBand(g, ['#8f949e', '#6e737c'], '#000', .1);
    R.people = el('g', {}, g); R.update = t => { num.textContent = String(1 + Math.floor(t / 1.6) % 9); }; return R; } });

P({ key: 'corridor', name: 'Corridor', words: ['corridor', 'hallway', 'hall way', 'passage', 'galiyara', 'hospital corridor', 'office corridor', 'college corridor', 'गलियारा'], glow: '#cfd8e3', seat: 'bench',
  build(g, mood) { const R = {};
    wall(g, '#e9eef3', '#d7dee6');
    // the corridor running away: doors on both walls, lights down the ceiling, a window at the far end
    el('path', { d: 'M0,0 L760,300 L760,620 L0,860Z', fill: '#d2dae3' }, g); el('path', { d: `M${W},0 L1160,300 L1160,620 L${W},860Z`, fill: '#d2dae3' }, g); el('path', { d: `M0,0 H${W} L1160,300 H760Z`, fill: '#f4f6f9' }, g);
    rect(g, 760, 300, 400, 320, '#cfe6f5'); const up = windowPane(g, 860, 360, 200, 200, lightOf(mood), 131);
    for (const [x1, x2] of [[60, 260], [420, 560], [640, 720]]) { const yt = x => x / 760 * 300, yb = x => 860 - x / 760 * 240;
      el('path', { d: `M${x1},${yt(x1) + 170} L${x2},${yt(x2) + 170 * (1 - x2 / 1400)} L${x2},${yb(x2)} L${x1},${yb(x1)}Z`, fill: '#8a5a3c' }, g);
      const X1 = W - x1, X2 = W - x2; el('path', { d: `M${X1},${yt(x1) + 170} L${X2},${yt(x2) + 170 * (1 - x2 / 1400)} L${X2},${yb(x2)} L${X1},${yb(x1)}Z`, fill: '#8a5a3c' }, g); }
    for (let i = 0; i < 4; i++) { const f = i / 4, w = 260 * (1 - f * .8); rect(g, 960 - w / 2, 40 + f * 240, w, 14 * (1 - f * .7), '#ffffff', { rx: 6 }); }
    el('path', { d: `M0,860 L760,620 H1160 L${W},860Z`, fill: '#c3ccd6' }, g);
    floorBand(g, ['#c3ccd6', '#aab4c0'], '#fff', .3);
    R.people = el('g', {}, g); R.update = t => up(t); return R; } });

P({ key: 'jail', name: 'Jail', words: ['jail', 'prison', 'lockup', 'lock up', 'lock-up', 'jail cell', 'prison cell', 'hawalat', 'thana lockup', 'जेल', 'हवालात'], glow: '#7a8294', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {};
    wall(g, '#8a8f99', '#6e737c'); bricks(g, '#4a4f5a', .16);
    // a small barred window high up, a bunk on the wall, a bucket, and tally marks scratched in
    const up = sky(g, 860, 120, 200, 160, L, 141); rect(g, 846, 106, 228, 188, 'none', { stroke: '#4a4f5a', 'stroke-width': 14 }); for (let i = 1; i < 5; i++) rect(g, 856 + i * 40, 120, 10, 160, '#3a3f4a');
    el('path', { d: 'M860,280 L1060,280 L1300,860 L620,860Z', fill: '#fff4d0', opacity: L === 'night' ? .05 : .12 }, g);
    rect(g, 120, 560, 520, 50, '#6a4430'); rect(g, 120, 540, 520, 26, '#c9b089', { rx: 8 }); for (const x of [140, 600]) rect(g, x, 610, 20, 250, '#4a4f5a');
    el('path', { d: 'M1500,860 l16,-120 h120 l16,120z', fill: '#5a606e' }, g); el('ellipse', { cx: 1576, cy: 742, rx: 62, ry: 12, fill: '#6e737c' }, g);
    for (let k = 0; k < 3; k++) { for (let i = 0; i < 4; i++) rect(g, 1440 + k * 90 + i * 14, 360, 5, 70, '#3a3f4a', { opacity: .7 }); el('path', { d: `M${1434 + k * 90},420 l60,-50`, stroke: '#3a3f4a', 'stroke-width': 5, opacity: .7 }, g); }
    floorBand(g, ['#6e737c', '#55595f'], '#000', .12);
    R.people = el('g', {}, g); R.update = t => up(t); return R; } });
})();
