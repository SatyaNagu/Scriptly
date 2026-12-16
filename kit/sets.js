// Scriptly: the places. Each one draws once into a group and returns { people, update(t) }.
// The rule for every place: furniture and walls sit behind the floor line (y 860); people stand in front of it, never behind anything.
// Light: "day", "evening", "night" or "rain" changes the sky and the lamps; the director adds the tint over the whole picture.

const FLOOR = 860;
function lightOf(mood) { return mood.includes('night') ? 'night' : mood.includes('rain') ? 'rain' : mood.includes('evening') ? 'evening' : 'day'; }
const SKY = { day: ['#7fc4f2', '#bfe3fb', '#eaf6ff'], evening: ['#f08a5d', '#ffc98b', '#ffe5b4'], night: ['#111634', '#262b5c', '#4a3f6e'], rain: ['#56677f', '#8496ad', '#b3bfcc'] };
// a sky with its sun, moon, stars or clouds, clipped to a rectangle
function sky(g, x, y, w, h, light, seed = 3) {
  const id = 'sk' + (_gid++); const cp = el('clipPath', { id }, defs); el('rect', { x, y, width: w, height: h }, cp);
  const s = el('g', { 'clip-path': `url(#${id})` }, g);
  if (x <= 0 && w >= W * .95) s.setAttribute('data-sky', 'wide');   // a whole sky stays still while a road slides past under it
  el('rect', { x, y, width: w, height: h, fill: grad(SKY[light]) }, s);
  const r = rnd(seed), sx = x + w * .78, sy = y + h * .34;
  if (light === 'evening') { el('circle', { cx: sx, cy: y + h * .62, r: h * .5, fill: radial('#fff1c4', .5, .25) }, s); el('circle', { cx: sx, cy: y + h * .62, r: Math.max(26, h * .11), fill: '#fff1c4' }, s); }
  if (light === 'day') { el('circle', { cx: sx, cy: sy, r: h * .42, fill: radial('#fffbe0', .55, .2) }, s); el('circle', { cx: sx, cy: sy, r: Math.max(22, h * .09), fill: '#fffbe6' }, s); }
  if (light === 'night') { for (let i = 0; i < Math.round(w * h / 9000); i++) el('circle', { cx: x + r() * w, cy: y + r() * h * .8, r: .8 + r() * 1.8, fill: '#fff', opacity: .3 + r() * .6 }, s);
    el('circle', { cx: sx, cy: sy, r: h * .36, fill: radial('#dfe6ff', .35, .2) }, s); el('circle', { cx: sx, cy: sy, r: Math.max(22, h * .085), fill: '#f4f1e0' }, s); el('circle', { cx: sx + Math.max(9, h * .035), cy: sy - 6, r: Math.max(20, h * .075), fill: SKY.night[1] }, s); }
  const cl = light === 'rain' ? '#6c7c92' : light === 'night' ? '#3a3f70' : light === 'evening' ? '#ffd9b0' : '#ffffff';
  const n = light === 'rain' ? 7 : 3, clouds = [];
  for (let i = 0; i < n; i++) { const c = el('g', { opacity: light === 'rain' ? .8 : .7 }, s), cw = w * (.14 + r() * .12), cy = y + h * (.1 + r() * .4);
    for (let j = 0; j < 4; j++) el('ellipse', { cx: j * cw * .28, cy: (j % 2) * -cw * .07, rx: cw * .26, ry: cw * .13, fill: cl }, c);
    clouds.push({ c, x0: x + r() * w, cy, sp: 4 + r() * 6, w: cw }); }
  return t => clouds.forEach(o => { const span = w + o.w * 2; o.c.setAttribute('transform', `translate(${x - o.w + ((o.x0 - x + t * o.sp) % span + span) % span},${o.cy})`); });
}
function floorBand(g, cols, lines = '#000', op = .07) {
  el('rect', { x: 0, y: FLOOR, width: W, height: H - FLOOR, fill: grad(cols) }, g);
  el('rect', { x: 0, y: FLOOR - 4, width: W, height: 8, fill: '#000', opacity: .1 }, g);
  for (let i = -6; i < 26; i++) el('path', { d: `M${i * 110},${FLOOR} L${(i - 9.6) * 110 + i * 34},${H}`, stroke: lines, 'stroke-width': 2, opacity: op }, g);
  for (const y of [905, 965, 1040]) el('path', { d: `M0,${y} H${W}`, stroke: lines, 'stroke-width': 2, opacity: op * .8 }, g);
}
function lampGlow(g, x, y, r, on, color = '#ffd98a') { if (on) el('circle', { cx: x, cy: y, r, fill: radial(color, .6, .2) }, g); }
function plant(g, x, y, s = 1, pot = '#b5653f') { const p = el('g', { transform: `translate(${x},${y}) scale(${s})` }, g);
  for (const [a, l] of [[-34, 150], [-14, 190], [6, 200], [26, 170], [44, 130]]) el('path', { d: `M0,0 q${a * .6},${-l * .6} ${a * 1.6},${-l}`, stroke: '#3f8f5a', 'stroke-width': 16, 'stroke-linecap': 'round', fill: 'none' }, p);
  el('path', { d: 'M-46,0 h92 l-12,84 h-68z', fill: pot }, p); el('rect', { x: -52, y: -8, width: 104, height: 18, rx: 6, fill: shade(pot, 1.15) }, p); return p; }
function frame(g, x, y, w, h, c1, c2) { el('rect', { x, y, width: w, height: h, rx: 6, fill: '#5a3d2b' }, g); el('rect', { x: x + 10, y: y + 10, width: w - 20, height: h - 20, fill: grad([c1, c2]) }, g);
  el('circle', { cx: x + w * .68, cy: y + h * .38, r: Math.min(w, h) * .13, fill: '#fff', opacity: .7 }, g); el('path', { d: `M${x + 10},${y + h - 10} l${w * .3},${-h * .34} l${w * .2},${h * .2} l${w * .16},${-h * .14} L${x + w - 10},${y + h - 10}z`, fill: '#000', opacity: .22 }, g); }
function windowPane(g, x, y, w, h, light, seed) { el('rect', { x: x - 14, y: y - 14, width: w + 28, height: h + 28, rx: 10, fill: '#f4ead6' }, g);
  const up = sky(g, x, y, w, h, light, seed);
  el('path', { d: `M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}`, stroke: '#f4ead6', 'stroke-width': 12 }, g); el('rect', { x: x - 26, y: y + h + 10, width: w + 52, height: 18, rx: 6, fill: '#e2d3b6' }, g); return up; }

const SETBUILD = {
  // ---------- terrace: rooftops, water tanks, a clothesline ----------
  terrace(g, mood) {
    const L = lightOf(mood), R = {}; const up = sky(g, 0, 0, W, 760, L, 4);
    const far = L === 'night' ? '#2a2c55' : L === 'rain' ? '#6f7d90' : L === 'day' ? '#9db7cf' : '#b8706a', near = L === 'night' ? '#1d1f42' : L === 'rain' ? '#57657a' : L === 'day' ? '#7f9bb6' : '#8f5a5a';
    let x = -40; const r = rnd(4);
    while (x < W + 40) { const w = 120 + r() * 180, h = 60 + r() * 130; el('rect', { x, y: 640 - h, width: w, height: h + 200, fill: far, opacity: .6 }, g);
      if (L === 'night' || L === 'evening') for (let i = 0; i < 3; i++) if (r() > .4) el('rect', { x: x + 20 + i * 34, y: 660 - h + 14, width: 16, height: 22, fill: '#ffd98a', opacity: L === 'night' ? .9 : .5 }, g); x += w - 6; }
    x = -60; while (x < W + 40) { const w = 160 + r() * 200, h = 30 + r() * 90; el('rect', { x, y: 700 - h, width: w, height: h + 200, fill: near, opacity: .8 }, g); x += w - 6; }
    for (const [tx, ty] of [[180, 470], [360, 500]]) { el('rect', { x: tx - 70, y: ty, width: 140, height: 190, rx: 20, fill: '#26262e' }, g); el('ellipse', { cx: tx, cy: ty, rx: 70, ry: 18, fill: '#3a3a44' }, g);
      for (let i = 1; i < 4; i++) el('path', { d: `M${tx - 70},${ty + i * 46} h140`, stroke: '#1a1a20', 'stroke-width': 4 }, g); }
    el('rect', { x: 80, y: 690, width: 400, height: 30, fill: '#7a5a4a' }, g);
    el('path', { d: 'M1240,330 L1880,350', stroke: '#3a3a3a', 'stroke-width': 3 }, g);
    el('rect', { x: 1236, y: 330, width: 8, height: 380, fill: '#5a5a5a' }, g); el('rect', { x: 1876, y: 350, width: 8, height: 360, fill: '#5a5a5a' }, g);
    const sheets = [el('path', { fill: '#f4f1ea' }, g), el('path', { fill: '#f6c7d4' }, g), el('path', { fill: '#9cc3e6' }, g)];
    el('rect', { x: 0, y: 700, width: W, height: 160, fill: '#b9a089' }, g); el('rect', { x: 0, y: 688, width: W, height: 24, fill: '#cdb59c' }, g);
    for (let i = 0; i < 20; i++) el('path', { d: `M${i * 100 + 50},712 v148`, stroke: '#a68d76', 'stroke-width': 3 }, g);
    floorBand(g, ['#cbb497', '#b39a7d'], '#9c8366', .5);
    plant(g, 1790, 862, .8, '#9a5a3c'); plant(g, 110, 862, .7, '#7a6a5a');
    R.people = el('g', {}, g);
    R.update = t => { up(t); sheets.forEach((p, i) => { const x0 = 1290 + i * 200, w = 160, y0 = 334 + i * 7, wv = Math.sin(t * 2.2 + i) * 14;
      p.setAttribute('d', `M${x0},${y0} L${x0 + w},${y0 + 2} L${x0 + w + wv},${y0 + 230} Q${x0 + w / 2 + wv},${y0 + 250 - wv} ${x0 + wv * .5},${y0 + 226}Z`); }); };
    return R;
  },
  // ---------- bus stop: a shelter, a route board, the road behind ----------
  busstop(g, mood) {
    const L = lightOf(mood), R = {}, dark = L === 'night'; const up = sky(g, 0, 0, W, 700, L, 7);
    const r = rnd(11); let x = -30;
    while (x < W) { const w = 150 + r() * 170, h = 190 + r() * 260; el('rect', { x, y: 700 - h, width: w, height: h + 40, fill: dark ? '#23264d' : L === 'rain' ? '#66748a' : L === 'evening' ? '#a9685f' : '#8fa9c4', opacity: .75 }, g);
      for (let yy = 700 - h + 26; yy < 660; yy += 46) for (let xx = x + 18; xx < x + w - 30; xx += 40) if (r() > .45) el('rect', { x: xx, y: yy, width: 20, height: 26, fill: dark || L === 'evening' ? '#ffd98a' : '#dfeefa', opacity: dark ? .85 : .45 }, g); x += w + 8; }
    // trees
    for (const tx of [90, 1700]) { el('rect', { x: tx - 12, y: 520, width: 24, height: 250, fill: '#5a4334' }, g); for (const [dx, dy, rr] of [[0, -40, 120], [-80, 30, 90], [80, 20, 96]]) el('circle', { cx: tx + dx, cy: 480 + dy, r: rr, fill: dark ? '#1f4a3a' : '#4f9a63' }, g); }
    // the road and the kerb
    el('rect', { x: 0, y: 700, width: W, height: 160, fill: grad(dark ? ['#2b2d3d', '#232532'] : ['#5b5f6e', '#4b4f5d']) }, g);
    for (let i = 0; i < 9; i++) el('rect', { x: i * 240 + 40, y: 772, width: 130, height: 10, fill: '#f4efe6', opacity: .55 }, g);
    R.bus = el('g', {}, g);
    // shelter: roof, posts, glass back, bench, all behind the people
    lampGlow(g, 1500, 250, 330, dark || L === 'evening' || L === 'rain');
    el('rect', { x: 1492, y: 250, width: 16, height: 620, fill: '#3a3f55' }, g); el('path', { d: 'M1500,250 h-110', stroke: '#3a3f55', 'stroke-width': 14, 'stroke-linecap': 'round' }, g); el('ellipse', { cx: 1392, cy: 262, rx: 42, ry: 16, fill: dark || L !== 'day' ? '#fff1c4' : '#d7dbe6' }, g);
    el('rect', { x: 430, y: 300, width: 900, height: 34, rx: 10, fill: '#e2574c' }, g); el('rect', { x: 410, y: 284, width: 940, height: 26, rx: 12, fill: '#c9463c' }, g);
    for (const px of [450, 1300]) el('rect', { x: px, y: 330, width: 18, height: 540, fill: '#3a3f55' }, g);
    el('rect', { x: 468, y: 380, width: 832, height: 330, fill: '#cfe6f5', opacity: .28 }, g); for (let i = 1; i < 4; i++) el('path', { d: `M${468 + i * 208},380 v330`, stroke: '#3a3f55', 'stroke-width': 6, opacity: .7 }, g);
    el('rect', { x: 520, y: 742, width: 730, height: 26, rx: 10, fill: '#8a5a3c' }, g); for (const bx of [560, 1200]) el('rect', { x: bx, y: 766, width: 16, height: 100, fill: '#3a3f55' }, g);
    // the sign and the route board
    el('rect', { x: 246, y: 330, width: 14, height: 540, fill: '#3a3f55' }, g); el('circle', { cx: 253, cy: 300, r: 62, fill: '#2f6fd6' }, g); el('circle', { cx: 253, cy: 300, r: 62, fill: 'none', stroke: '#fff', 'stroke-width': 8 }, g);
    txt(g, 253, 296, 'BUS', { 'text-anchor': 'middle', 'font-size': 34, fill: '#fff' }); txt(g, 253, 328, 'STOP', { 'text-anchor': 'middle', 'font-size': 26, fill: '#fff' });
    el('rect', { x: 196, y: 400, width: 114, height: 170, rx: 8, fill: '#f4efe6' }, g); for (let i = 0; i < 5; i++) el('rect', { x: 210, y: 420 + i * 28, width: 60 + r() * 26, height: 10, rx: 5, fill: '#3a3f55', opacity: .5 }, g);
    floorBand(g, dark ? ['#4a4c5f', '#3b3d4e'] : ['#b9b4ab', '#a29c92'], '#000', .09);
    R.puddles = el('g', {}, g);
    if (L === 'rain') for (const [px, py, pw] of [[420, 930, 150], [1010, 1010, 210], [1560, 940, 130]]) { el('ellipse', { cx: px, cy: py, rx: pw, ry: pw * .13, fill: '#c9dbee', opacity: .35 }, R.puddles); }
    const rip = L === 'rain' ? [0, 1, 2, 3, 4, 5].map(i => ({ e: el('ellipse', { fill: 'none', stroke: '#fff', 'stroke-width': 3 }, R.puddles), x: [380, 470, 960, 1080, 1530, 1600][i], y: [928, 934, 1006, 1014, 938, 944][i], p: i * .37 })) : [];
    R.people = el('g', {}, g);
    R.update = t => { up(t); rip.forEach(o => { const f = (t * .9 + o.p) % 1; o.e.setAttribute('cx', o.x); o.e.setAttribute('cy', o.y); o.e.setAttribute('rx', 8 + f * 46); o.e.setAttribute('ry', 2 + f * 7); o.e.setAttribute('opacity', (1 - f) * .6); }); };
    return R;
  },
  // ---------- cafe: a brick wall, a big window, the counter along the back ----------
  cafe(g, mood) {
    const L = lightOf(mood), R = {};
    el('rect', { x: 0, y: 0, width: W, height: FLOOR, fill: '#b5653f' }, g);
    for (let r = 0; r < 19; r++) for (let c = 0; c < 22; c++) el('rect', { x: c * 92 + (r % 2) * 46 - 46, y: r * 46, width: 86, height: 40, rx: 4, fill: '#c2724a', opacity: .55 }, g);
    const up = windowPane(g, 150, 170, 620, 430, L, 9);
    el('path', { d: 'M120,150 h680 l-30,70 h-620z', fill: '#2f6f5e' }, g); for (let i = 0; i < 9; i++) el('path', { d: `M${150 + i * 76},220 q38,34 76,0`, fill: '#2f6f5e' }, g);
    // menu board and shelves
    el('rect', { x: 930, y: 150, width: 380, height: 260, rx: 10, fill: '#23262f' }, g); el('rect', { x: 930, y: 150, width: 380, height: 260, rx: 10, fill: 'none', stroke: '#8a5a3c', 'stroke-width': 12 }, g);
    txt(g, 1120, 212, 'MENU', { 'text-anchor': 'middle', 'font-size': 38, fill: '#ffd98a', 'letter-spacing': 6 });
    [['Chai', '20'], ['Coffee', '40'], ['Samosa', '15'], ['Bun maska', '30']].forEach(([a, b], i) => { txt(g, 964, 262 + i * 38, a, { 'font-size': 26, fill: '#f4efe6', 'font-weight': 600 }); txt(g, 1276, 262 + i * 38, b, { 'font-size': 26, fill: '#f4efe6', 'font-weight': 600, 'text-anchor': 'end' }); });
    for (const sy of [200, 330]) { el('rect', { x: 1400, y: sy + 70, width: 420, height: 16, rx: 6, fill: '#6a4a36' }, g);
      for (let i = 0; i < 6; i++) { const cx = 1436 + i * 68; el('rect', { x: cx - 20, y: sy + 28, width: 40, height: 42, rx: 8, fill: ['#f4efe6', '#f6c7d4', '#9cc3e6', '#ffd98a'][i % 4] }, g); el('path', { d: `M${cx + 20},${sy + 38} q16,10 0,22`, fill: 'none', stroke: '#f4efe6', 'stroke-width': 5 }, g); } }
    // counter with a coffee machine and a glass jar, against the back wall
    el('rect', { x: 860, y: 600, width: 1060, height: 260, fill: grad(['#7a5137', '#5f3f2b']) }, g); el('rect', { x: 840, y: 580, width: 1100, height: 34, rx: 10, fill: '#e9dcc3' }, g);
    for (let i = 0; i < 8; i++) el('path', { d: `M${900 + i * 136},630 v210`, stroke: '#000', 'stroke-width': 3, opacity: .12 }, g);
    el('rect', { x: 1500, y: 440, width: 190, height: 140, rx: 14, fill: '#c9ccd6' }, g); el('rect', { x: 1524, y: 466, width: 142, height: 44, rx: 8, fill: '#23262f' }, g); el('rect', { x: 1570, y: 520, width: 50, height: 46, rx: 6, fill: '#f4efe6' }, g);
    const steam = [0, 1].map(i => el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: .5 }, g));
    el('rect', { x: 1030, y: 470, width: 100, height: 112, rx: 16, fill: '#dff0f5', opacity: .55 }, g); for (let i = 0; i < 7; i++) el('circle', { cx: 1048 + (i % 3) * 30, cy: 552 - Math.floor(i / 3) * 26, r: 13, fill: '#d9a45a' }, g); el('rect', { x: 1022, y: 456, width: 116, height: 18, rx: 8, fill: '#8a5a3c' }, g);
    // hanging lamps
    for (const lx of [330, 620, 1120, 1560]) { lampGlow(g, lx, 110, 230, true); el('path', { d: `M${lx},0 v70`, stroke: '#23262f', 'stroke-width': 5 }, g); el('path', { d: `M${lx - 46},118 q46,-70 92,0z`, fill: '#23262f' }, g); el('ellipse', { cx: lx, cy: 120, rx: 30, ry: 10, fill: '#fff1c4' }, g); }
    floorBand(g, ['#6a4a36', '#54392a'], '#000', .14);
    plant(g, 70, 862, 1, '#e9dcc3');
    R.people = el('g', {}, g);
    R.update = t => { up(t); steam.forEach((p, i) => { const a = t * 1.3 + i * 2, x0 = 1586 + i * 18; p.setAttribute('d', `M${x0},512 q${10 * Math.sin(a)},-18 0,-34 q${-10 * Math.sin(a)},-16 0,-32`); p.setAttribute('opacity', .25 + .2 * Math.sin(a * .7)); }); };
    return R;
  },
  // ---------- home: a window with curtains, a sofa against the wall, pictures, a lamp ----------
  room(g, mood) {
    const L = lightOf(mood), R = {}, warm = L === 'night' || L === 'evening';
    el('rect', { x: 0, y: 0, width: W, height: FLOOR, fill: grad(warm ? ['#e6c99a', '#d4b283'] : ['#f6e7cc', '#ead2a8']) }, g);
    for (let i = 0; i < 24; i++) el('path', { d: `M${i * 84 + 20},0 v800`, stroke: '#fff', 'stroke-width': 26, opacity: .05 }, g);
    el('rect', { x: 0, y: 790, width: W, height: 70, fill: warm ? '#c9a77a' : '#dcc29a' }, g);
    const up = windowPane(g, 760, 150, 420, 400, L, 13);
    const curt = [el('path', { fill: '#e2574c' }, g), el('path', { fill: '#e2574c' }, g)]; el('rect', { x: 700, y: 112, width: 540, height: 20, rx: 10, fill: '#8a5a3c' }, g);
    frame(g, 180, 190, 220, 170, '#9cc3e6', '#f6c7d4'); frame(g, 440, 240, 150, 190, '#ffd98a', '#f08a5d'); frame(g, 1400, 200, 260, 180, '#b7e0c2', '#9cc3e6');
    // clock
    el('circle', { cx: 1790, cy: 220, r: 56, fill: '#f4efe6', stroke: '#5a3d2b', 'stroke-width': 10 }, g); const hh = el('path', { stroke: '#23262f', 'stroke-width': 7, 'stroke-linecap': 'round' }, g), mm = el('path', { stroke: '#23262f', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
    // sofa against the back wall (people stand in front of it)
    el('rect', { x: 180, y: 560, width: 760, height: 250, rx: 46, fill: '#3f7f8f' }, g); el('rect', { x: 150, y: 650, width: 820, height: 190, rx: 40, fill: '#4a93a5' }, g);
    for (const cx of [330, 560, 790]) el('rect', { x: cx - 104, y: 610, width: 208, height: 130, rx: 30, fill: '#57a6b8' }, g);
    el('rect', { x: 250, y: 630, width: 110, height: 100, rx: 22, fill: '#ffd98a', transform: 'rotate(-10 305 680)' }, g); el('rect', { x: 760, y: 630, width: 110, height: 100, rx: 22, fill: '#f6c7d4', transform: 'rotate(8 815 680)' }, g);
    for (const fx of [190, 920]) el('rect', { x: fx, y: 830, width: 22, height: 34, fill: '#5a3d2b' }, g);
    // side table, lamp, bookshelf
    lampGlow(g, 1090, 500, 300, warm);
    el('rect', { x: 1020, y: 690, width: 140, height: 170, rx: 10, fill: '#8a5a3c' }, g); el('rect', { x: 1082, y: 560, width: 16, height: 130, fill: '#5a3d2b' }, g); el('path', { d: 'M1030,560 l34,-110 h52 l34,110z', fill: warm ? '#fff1c4' : '#f4e2b8' }, g);
    el('rect', { x: 1390, y: 440, width: 420, height: 420, rx: 10, fill: '#7a5137' }, g);
    const rb = rnd(21); for (let s = 0; s < 3; s++) { el('rect', { x: 1408, y: 460 + s * 132, width: 384, height: 112, fill: '#5f3f2b' }, g); let bx = 1416;
      while (bx < 1770) { const bw = 18 + rb() * 22, bh = 70 + rb() * 34; el('rect', { x: bx, y: 572 + s * 132 - bh, width: bw, height: bh, rx: 3, fill: ['#e2574c', '#f2c14e', '#3f8f7a', '#2f6fd6', '#f4efe6', '#8e44ad'][Math.floor(rb() * 6)] }, g); bx += bw + 4; } }
    floorBand(g, ['#b98a5e', '#9c7049'], '#000', .08);
    el('ellipse', { cx: 960, cy: 985, rx: 720, ry: 78, fill: '#c2185b', opacity: .5 }, g); el('ellipse', { cx: 960, cy: 985, rx: 640, ry: 62, fill: 'none', stroke: '#ffd98a', 'stroke-width': 6, opacity: .6 }, g);
    plant(g, 60, 862, 1.05, '#e9dcc3');
    R.people = el('g', {}, g);
    R.update = t => { up(t); const sw = Math.sin(t * 1.1) * 8;
      curt[0].setAttribute('d', `M710,130 h130 q${-30 + sw},220 ${-50 + sw},440 h-80z`); curt[1].setAttribute('d', `M1230,130 h-130 q${30 - sw},220 ${50 - sw},440 h80z`);
      const a = t * .1, b = t * .008; hh.setAttribute('d', `M1790,220 l${Math.sin(b + 1) * 26},${-Math.cos(b + 1) * 26}`); mm.setAttribute('d', `M1790,220 l${Math.sin(a) * 40},${-Math.cos(a) * 40}`); };
    return R;
  },
  // ---------- kitchen: tiles, shelves, a stove with a kettle ----------
  kitchen(g, mood) {
    const L = lightOf(mood), R = {};
    el('rect', { x: 0, y: 0, width: W, height: FLOOR, fill: grad(['#fff3dc', '#f6e2bd']) }, g);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 26; c++) el('rect', { x: c * 76, y: 420 + r * 44, width: 72, height: 40, fill: (r + c) % 5 === 0 ? '#9cc3e6' : '#ffffff', opacity: .6 }, g);
    const up = windowPane(g, 1280, 130, 380, 250, L, 17);
    plant(g, 1470, 380, .34, '#e2574c');
    // shelves with jars
    for (const sy of [150, 280]) { el('rect', { x: 140, y: sy + 86, width: 900, height: 16, rx: 6, fill: '#8a5a3c' }, g);
      for (let i = 0; i < 9; i++) { const jx = 190 + i * 100, c = ['#e2574c', '#f2c14e', '#7fb77e', '#d9a45a', '#f4efe6'][(i + sy) % 5]; el('rect', { x: jx - 28, y: sy + 16, width: 56, height: 70, rx: 12, fill: c, opacity: .9 }, g); el('rect', { x: jx - 32, y: sy + 4, width: 64, height: 16, rx: 6, fill: '#5a3d2b' }, g); } }
    // counter, stove, kettle, fridge: all on the back wall
    el('rect', { x: 0, y: 640, width: 1480, height: 220, fill: grad(['#3f8f7a', '#357a68']) }, g); el('rect', { x: 0, y: 620, width: 1500, height: 30, rx: 8, fill: '#f4efe6' }, g);
    for (let i = 0; i < 6; i++) { el('rect', { x: 30 + i * 240, y: 672, width: 210, height: 168, rx: 10, fill: '#000', opacity: .08 }, g); el('circle', { cx: 135 + i * 240, cy: 700, r: 8, fill: '#f4efe6' }, g); }
    el('rect', { x: 560, y: 596, width: 360, height: 26, rx: 8, fill: '#23262f' }, g);
    const flame = el('path', { fill: '#5aa9ff' }, g);
    el('path', { d: 'M640,596 q-34,-120 60,-128 q94,8 60,128z', fill: '#c9ccd6' }, g); el('path', { d: 'M756,520 q60,-20 70,30', fill: 'none', stroke: '#c9ccd6', 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M664,474 q36,-60 72,0', fill: 'none', stroke: '#23262f', 'stroke-width': 10 }, g);
    const steam = [0, 1, 2].map(() => el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round' }, g));
    el('rect', { x: 250, y: 560, width: 150, height: 62, rx: 8, fill: '#d9a45a' }, g); for (let i = 0; i < 3; i++) el('rect', { x: 268 + i * 44, y: 520 + i * 6, width: 12, height: 50, rx: 5, fill: '#8a5a3c' }, g);
    el('rect', { x: 1560, y: 330, width: 300, height: 530, rx: 22, fill: '#e3e7ee' }, g); el('path', { d: 'M1560,540 h300', stroke: '#b8bfcc', 'stroke-width': 6 }, g); for (const hy of [470, 580]) el('rect', { x: 1586, y: hy, width: 12, height: 56, rx: 6, fill: '#8f97a8' }, g);
    el('rect', { x: 1640, y: 380, width: 70, height: 52, rx: 6, fill: '#ffd98a', transform: 'rotate(-6 1675 406)' }, g); el('path', { d: 'M1760,410 c-10,-14 -30,0 -16,16 l16,14 l16,-14 c14,-16 -6,-30 -16,-16z', fill: '#e2574c' }, g);
    floorBand(g, ['#d9c3a0', '#c4ab86'], '#000', .1);
    for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) el('path', { d: `M${i * 150 - j * 60},${FLOOR + j * 110} h150 l-60,110 h-150z`, fill: '#fff', opacity: .12 }, g);
    R.people = el('g', {}, g);
    R.update = t => { up(t); flame.setAttribute('d', `M640,598 q${8 + 3 * Math.sin(t * 16)},-18 20,0 q${10 + 3 * Math.sin(t * 13)},-22 22,0 q${9 + 3 * Math.sin(t * 17)},-18 20,0 q10,-20 22,0 q9,-16 20,0z`);
      steam.forEach((p, i) => { const f = (t * .5 + i / 3) % 1, x0 = 826 + Math.sin(t + i * 2) * 8; p.setAttribute('d', `M${x0},${540 - f * 120} q${12 * Math.sin(t * 2 + i)},-20 0,-40 q${-12 * Math.sin(t * 2 + i)},-18 0,-36`); p.setAttribute('opacity', (1 - f) * .55); }); };
    return R;
  },
  // ---------- street: shop fronts, awnings, a string of lights ----------
  street(g, mood) {
    const L = lightOf(mood), R = {}, lit = L !== 'day'; const up = sky(g, 0, 0, W, 420, L, 19);
    const shops = [['#e2574c', 'CHAI', '#f4efe6'], ['#2f6fd6', 'BOOKS', '#ffd98a'], ['#3f8f7a', 'SWEETS', '#f4efe6'], ['#8e44ad', 'TAILOR', '#ffd98a']];
    shops.forEach(([c, name, fg], i) => { const x = i * 480, top = 150 + (i % 2) * 50;
      el('rect', { x, y: top, width: 476, height: FLOOR - top, fill: shade(c, .55) }, g); el('rect', { x: x + 16, y: top + 20, width: 444, height: 110, rx: 8, fill: c }, g);
      txt(g, x + 238, top + 96, name, { 'text-anchor': 'middle', 'font-size': 58, fill: fg, 'letter-spacing': 6 });
      for (let wx = 0; wx < 2; wx++) el('rect', { x: x + 60 + wx * 210, y: top - 110, width: 130, height: 90, rx: 6, fill: lit ? '#ffd98a' : '#dfeefa', opacity: wx === i % 2 || !lit ? .9 : .25 }, g);
      el('path', { d: `M${x + 10},${top + 150} h456 l26,86 h-508z`, fill: i % 2 ? '#f4efe6' : c }, g); for (let s = 0; s < 6; s++) el('path', { d: `M${x + 10 + s * 76},${top + 150} h38 l4,86 h-43z`, fill: i % 2 ? c : '#f4efe6', opacity: .85 }, g);
      el('rect', { x: x + 36, y: top + 250, width: 404, height: FLOOR - top - 250, fill: lit ? '#3a2a22' : '#4a3a30' }, g);
      if (lit) el('rect', { x: x + 36, y: top + 250, width: 404, height: FLOOR - top - 250, fill: radial('#ffd98a', .75, .5) }, g);
      for (let s = 0; s < 3; s++) { el('rect', { x: x + 56, y: top + 320 + s * 110, width: 364, height: 10, fill: '#8a5a3c' }, g); for (let j = 0; j < 7; j++) el('rect', { x: x + 66 + j * 50, y: top + 276 + s * 110, width: 34, height: 44, rx: 6, fill: ['#e2574c', '#f2c14e', '#7fb77e', '#9cc3e6', '#f6c7d4'][(i + j + s) % 5] }, g); } });
    // a string of lights across the lane
    const bulbs = []; for (let i = 0; i < 25; i++) { const bx = i * 80, by = 90 + Math.sin(i / 24 * Math.PI) * 60; if (i) el('path', { d: `M${bx - 80},${90 + Math.sin((i - 1) / 24 * Math.PI) * 60} L${bx},${by}`, stroke: '#23262f', 'stroke-width': 3 }, g);
      bulbs.push(el('circle', { cx: bx, cy: by + 10, r: 9, fill: ['#ffd98a', '#ff8fa3', '#9cc3e6', '#b7e0c2'][i % 4] }, g)); if (lit) el('circle', { cx: bx, cy: by + 10, r: 46, fill: radial('#ffd98a', .35, .2) }, g); }
    lampGlow(g, 1836, 330, 300, lit); el('rect', { x: 1828, y: 330, width: 16, height: 540, fill: '#23262f' }, g); el('rect', { x: 1806, y: 300, width: 60, height: 44, rx: 10, fill: lit ? '#fff1c4' : '#d7dbe6' }, g);
    floorBand(g, L === 'night' ? ['#4b4d60', '#3a3c4d'] : ['#8f8a86', '#77726e'], '#000', .12);
    const rip = L === 'rain' ? [0, 1, 2, 3].map(i => ({ e: el('ellipse', { fill: 'none', stroke: '#fff', 'stroke-width': 3 }, g), x: [300, 820, 1300, 1680][i], y: [940, 1020, 930, 1000][i], p: i * .3 })) : [];
    R.people = el('g', {}, g);
    R.update = t => { up(t); bulbs.forEach((b, i) => b.setAttribute('opacity', lit ? .75 + .25 * Math.sin(t * 2 + i * 1.7) : .8));
      rip.forEach(o => { const f = (t * .9 + o.p) % 1; o.e.setAttribute('cx', o.x); o.e.setAttribute('cy', o.y); o.e.setAttribute('rx', 8 + f * 46); o.e.setAttribute('ry', 2 + f * 7); o.e.setAttribute('opacity', (1 - f) * .6); }); };
    return R;
  },
  // ---------- college: a corridor with a notice board, lockers and tall windows ----------
  college(g, mood) {
    const L = lightOf(mood), R = {};
    el('rect', { x: 0, y: 0, width: W, height: FLOOR, fill: grad(['#e9f1ee', '#cfe0da']) }, g); el('rect', { x: 0, y: 560, width: W, height: 300, fill: '#63b7a6', opacity: .55 }, g); el('rect', { x: 0, y: 552, width: W, height: 14, fill: '#3f8f7a' }, g);
    const ups = [80, 1500].map((wx, i) => windowPane(g, wx, 110, 320, 380, L, 23 + i));
    // notice board
    el('rect', { x: 560, y: 150, width: 520, height: 330, rx: 10, fill: '#b98a5e' }, g); el('rect', { x: 560, y: 150, width: 520, height: 330, rx: 10, fill: 'none', stroke: '#7a5137', 'stroke-width': 14 }, g);
    const rb = rnd(31); for (let i = 0; i < 9; i++) { const nx = 596 + (i % 3) * 156 + rb() * 14, ny = 186 + Math.floor(i / 3) * 96 + rb() * 10; el('rect', { x: nx, y: ny, width: 120, height: 76, rx: 4, fill: ['#f4efe6', '#ffd98a', '#f6c7d4', '#b7e0c2', '#9cc3e6'][i % 5], transform: `rotate(${(rb() - .5) * 9} ${nx + 60} ${ny + 38})` }, g); el('circle', { cx: nx + 60, cy: ny + 8, r: 6, fill: '#e2574c' }, g); }
    txt(g, 820, 132, 'NOTICE BOARD', { 'text-anchor': 'middle', 'font-size': 28, fill: '#3f5f58', 'letter-spacing': 5 });
    // a classroom door and lockers, flat against the wall
    el('rect', { x: 1150, y: 250, width: 250, height: 610, rx: 8, fill: '#8a5a3c' }, g); el('rect', { x: 1190, y: 300, width: 170, height: 190, rx: 8, fill: '#dff0f5', opacity: .7 }, g); el('circle', { cx: 1374, cy: 580, r: 12, fill: '#f2c14e' }, g);
    el('rect', { x: 1206, y: 196, width: 138, height: 44, rx: 8, fill: '#23262f' }, g); txt(g, 1275, 229, 'ROOM 12', { 'text-anchor': 'middle', 'font-size': 24, fill: '#f4efe6' });
    for (let i = 0; i < 5; i++) { const lx = 470 + i * 0; }
    for (let i = 0; i < 4; i++) { const lx = 100 + i * 104; el('rect', { x: lx, y: 580, width: 96, height: 280, rx: 6, fill: ['#2f6fd6', '#e2574c', '#f2c14e', '#3f8f7a'][i] }, g); el('rect', { x: lx + 20, y: 606, width: 56, height: 8, rx: 4, fill: '#000', opacity: .25 }, g); el('rect', { x: lx + 20, y: 624, width: 56, height: 8, rx: 4, fill: '#000', opacity: .25 }, g); el('circle', { cx: lx + 76, cy: 720, r: 7, fill: '#f4efe6' }, g); }
    el('rect', { x: 1530, y: 600, width: 300, height: 260, rx: 10, fill: '#f4efe6' }, g); el('rect', { x: 1560, y: 640, width: 240, height: 30, rx: 8, fill: '#9cc3e6' }, g); txt(g, 1680, 730, 'LIBRARY', { 'text-anchor': 'middle', 'font-size': 34, fill: '#3f5f58', 'letter-spacing': 4 }); el('path', { d: 'M1640,780 h80 M1700,762 l22,18 l-22,18', stroke: '#3f5f58', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }, g);
    floorBand(g, ['#d8d2c4', '#bfb8a8'], '#000', .1);
    for (let i = 0; i < 9; i++) el('path', { d: `M${i * 240 - 80},${FLOOR} l-120,220 h70 l120,-220z`, fill: '#fff', opacity: .12 }, g);
    R.people = el('g', {}, g);
    R.update = t => ups.forEach(u => u(t));
    return R;
  },
  // ---------- park: trees, a hill, a bench and a lamp ----------
  park(g, mood) {
    const L = lightOf(mood), R = {}, dark = L === 'night'; const up = sky(g, 0, 0, W, 760, L, 29);
    el('path', { d: `M0,620 Q360,470 760,600 T1500,560 T${W},600 V${FLOOR} H0z`, fill: dark ? '#1f4a3a' : L === 'rain' ? '#5f8f72' : '#7fc487' }, g);
    el('path', { d: `M0,700 Q500,600 1000,690 T${W},660 V${FLOOR} H0z`, fill: dark ? '#17382c' : L === 'rain' ? '#4f7f62' : '#62b06d' }, g);
    const leaves = [];
    for (const [tx, s] of [[230, 1.1], [1480, 1.25], [1790, .85], [760, .7]]) { const tg = el('g', { transform: `translate(${tx},${FLOOR - 20}) scale(${s})` }, g);
      el('path', { d: 'M-22,0 q10,-160 -6,-330 h56 q-16,170 -6,330z', fill: '#6a4a36' }, tg); const cr = el('g', {}, tg);
      for (const [dx, dy, rr, c] of [[0, -420, 150, 0], [-120, -340, 110, 1], [120, -350, 116, 1], [-40, -500, 96, 1], [70, -480, 90, 0]]) el('circle', { cx: dx, cy: dy, r: rr, fill: dark ? (c ? '#1f5a44' : '#184a38') : (c ? '#4f9a63' : '#3f8a55') }, cr); leaves.push({ cr, p: tx }); }
    // bench and lamp, back by the path edge
    lampGlow(g, 1180, 360, 320, L !== 'day');
    el('rect', { x: 1172, y: 360, width: 16, height: 500, fill: '#23262f' }, g); el('circle', { cx: 1180, cy: 350, r: 30, fill: L !== 'day' ? '#fff1c4' : '#e3e7ee' }, g); el('path', { d: 'M1146,330 q34,-40 68,0z', fill: '#23262f' }, g);
    for (let i = 0; i < 3; i++) el('rect', { x: 380, y: 640 + i * 44, width: 520, height: 30, rx: 10, fill: '#b98a5e' }, g); el('rect', { x: 370, y: 770, width: 540, height: 26, rx: 10, fill: '#a87a50' }, g);
    for (const bx of [400, 866]) el('rect', { x: bx, y: 640, width: 16, height: 224, fill: '#23262f' }, g);
    // flowers
    const rf = rnd(41); for (let i = 0; i < 40; i++) { const fx = rf() * W, fy = 790 + rf() * 60; el('circle', { cx: fx, cy: fy, r: 5 + rf() * 4, fill: ['#ff8fa3', '#ffd98a', '#f4efe6', '#c9a5ff'][i % 4], opacity: dark ? .5 : .9 }, g); }
    floorBand(g, dark ? ['#5a5648', '#48453a'] : ['#e3d3ad', '#cdbb93'], '#7a6a4a', .18);
    R.people = el('g', {}, g);
    R.update = t => { up(t); leaves.forEach(o => o.cr.setAttribute('transform', `rotate(${Math.sin(t * .9 + o.p) * 1.6} 0 -200)`)); };
    return R;
  },
};

// ---- the first eight places, registered with the library
[['terrace', 'Terrace', ['terrace', 'chhat', 'roof', 'rooftop', 'टेरेस', 'छत'], '#f39a63', 'bench'], ['busstop', 'Bus stop', ['bus stop', 'busstop', 'bus stand', 'बस स्टॉप'], '#5f8fd6', 'bench'],
 ['cafe', 'Café', ['cafe', 'café', 'coffee shop', 'canteen', 'कैफ़े', 'कैंटीन'], '#d07a4c', 'chair'], ['room', 'Home', ['home', 'ghar', 'house', 'living room', 'drawing room', 'hall', 'room', 'घर', 'कमरा'], '#e8b877', 'armchair'],
 ['kitchen', 'Kitchen', ['kitchen', 'rasoi', 'किचन', 'रसोई'], '#f3c77a', 'stool'], ['street', 'Street', ['street', 'gali', 'lane', 'bazaar', 'सड़क', 'गली', 'बाज़ार'], '#8f7be8', 'bench'],
 ['college', 'College', ['college', 'कॉलेज'], '#63b7a6', 'bench'], ['park', 'Park', ['park', 'पार्क'], '#6fbf73', 'bench']]
  .forEach(([key, name, words, glow, seat]) => Story.place({ key, name, words, glow, seat, build: SETBUILD[key] }));
