// Scriptly: the outdoor places. Each one registers itself with the library (kit/sets.js has the first eight places and the shared helpers).
// The same rule as every place: everything solid sits behind the ground line (y 860); people stand in front of it, never behind anything.
// Below the ground line there are only flat things: sand, puddles, petals, markings, shadows.
(function () {
'use strict';
const pk = (L, d, e, n, r) => L === 'night' ? n : L === 'rain' ? r : L === 'evening' ? e : d;
const set = (e, a) => { for (const k in a) e.setAttribute(k, a[k]); };
const f1 = v => Math.round(v * 10) / 10, f2 = v => Math.round(v * 100) / 100;
const TAU = Math.PI * 2;

// a soft wavy line across the picture (hills, dunes, tree lines): ridgeFn gives its height at x, ridge fills it down to a base
function ridgeFn(y, amp, seed, rough = .1) { const r = rnd(seed), a = [r() * 6, r() * 6, r() * 6], f = [.8 + r() * .8, 2 + r() * 1.5, 5 + r() * 3];
  return x => { const u = x / W * TAU; return y + amp * (Math.sin(u * f[0] + a[0]) * .6 + Math.sin(u * f[1] + a[1]) * .3 + Math.sin(u * f[2] + a[2]) * rough); }; }
function ridge(g, fn, fill, base = FLOOR, opacity = 1, step = 40) { let d = `M0,${base}`; for (let x = 0; x <= W; x += step) d += ` L${x},${f1(fn(x))}`;
  return el('path', { d: d + ` L${W},${base}Z`, fill, opacity }, g); }
// the ground people stand on, without the floor lines (sand, grass, earth, snow)
function ground(g, cols, seam = 0) { el('rect', { x: 0, y: FLOOR, width: W, height: H - FLOOR, fill: grad(cols) }, g); if (seam) el('rect', { x: 0, y: FLOOR - 4, width: W, height: 8, fill: '#000', opacity: seam }, g); }
// flat marks lying on the ground (pebbles, petals, tufts, patches)
function specks(g, seed, n, cols, op = .5, big = 1) { const r = rnd(seed); for (let i = 0; i < n; i++) { const y = FLOOR + 14 + r() * (H - FLOOR - 24), k = (y - FLOOR) / (H - FLOOR);
  el('ellipse', { cx: f1(r() * W), cy: f1(y), rx: f1((5 + r() * 12) * (.6 + k) * big), ry: f1((2 + r() * 3) * (.6 + k) * big), fill: cols[i % cols.length], opacity: op }, g); } }
// rain: three puddles and the rings in them
function wet(g, L) { if (L !== 'rain') return () => {};
  for (const [x, y, w] of [[420, 930, 150], [1010, 1010, 210], [1560, 940, 130]]) el('ellipse', { cx: x, cy: y, rx: w, ry: w * .13, fill: '#c9dbee', opacity: .35 }, g);
  const rs = [[380, 928], [470, 934], [960, 1006], [1080, 1014], [1530, 938], [1600, 944]].map(([x, y], i) => ({ e: el('ellipse', { cx: x, cy: y, fill: 'none', stroke: '#fff', 'stroke-width': 3 }, g), p: i * .37 }));
  return t => rs.forEach(o => { const f = (t * .9 + o.p) % 1; set(o.e, { rx: f1(8 + f * 46), ry: f1(2 + f * 7), opacity: f2((1 - f) * .6) }); }); }
// many small windows as one shape
function winPath(x, y, cols, rows, w, h, gx, gy, r, keep = .5) { let d = ''; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (r() < keep) d += `M${f1(x + i * gx)},${f1(y + j * gy)}h${w}v${h}h${-w}z`; return d; }
// a row of far buildings with their windows (two shapes in all)
function skyline(g, L, seed, base, hMin, hMax, col, op, o = {}) { const r = rnd(seed); let x = -30, d = '', wd = '';
  while (x < W) { const w = (o.w || 150) + r() * (o.wv || 170), h = hMin + r() * (hMax - hMin); d += `M${f1(x)},${base}v${-f1(h)}h${f1(w)}v${f1(h)}z`;
    wd += winPath(x + 18, base - h + 24, Math.floor((w - 24) / 40), Math.floor((h - 30) / 46), 20, 26, 40, 46, r, o.keep || .5); x += w + (o.gap == null ? 8 : o.gap); }
  el('path', { d, fill: col, opacity: op }, g); if (wd) el('path', { d: wd, fill: L === 'night' || L === 'evening' ? '#ffd98a' : '#dfeefa', opacity: pk(L, .4, .5, .85, .3) }, g); }
function lampPost(g, x, top, on, col = '#23262f', r = 300) { lampGlow(g, x, top, r, on); el('rect', { x: x - 8, y: top, width: 16, height: FLOOR - top + 4, fill: col }, g);
  el('circle', { cx: x, cy: top - 10, r: 28, fill: on ? '#fff1c4' : '#e3e7ee' }, g); el('path', { d: `M${x - 34},${top - 30} q34,-40 68,0z`, fill: col }, g); }
// a sagging string between two points: the places along it
function sagPts(x1, y1, x2, y2, n, sag) { const a = []; for (let i = 0; i <= n; i++) { const u = i / n; a.push([f1(lerp(x1, x2, u)), f1(lerp(y1, y2, u) + Math.sin(u * Math.PI) * sag)]); } return a; }
function sagLine(g, P, col = '#23262f', w = 3) { return el('path', { d: 'M' + P.map(p => p.join(',')).join(' L'), stroke: col, 'stroke-width': w, fill: 'none' }, g); }
// a string of bulbs; returns the bulbs so they can twinkle
function bulbs(g, x1, y1, x2, y2, n, sag, cols = ['#ffd98a', '#ff8fa3', '#9cc3e6', '#b7e0c2'], rad = 8) { const P = sagPts(x1, y1, x2, y2, n, sag); sagLine(g, P);
  return P.map(([x, y], i) => el('circle', { cx: x, cy: y + rad, r: rad, fill: cols[i % cols.length] }, g)); }
const twinkle = (bs, t, lit, sp = 2) => bs.forEach((b, i) => b.setAttribute('opacity', lit ? f2(.72 + .28 * Math.sin(t * sp + i * 1.7)) : .8));
// little flags on a string
function bunting(g, x1, y1, x2, y2, n, sag, cols = ['#e2574c', '#f2c14e', '#3f8f7a', '#2f6fd6', '#f4efe6'], size = 30) { const P = sagPts(x1, y1, x2, y2, n, sag); sagLine(g, P, '#5a4a3a', 2);
  return P.slice(0, -1).map(([x, y], i) => { const b = P[i + 1]; return el('path', { d: `M${x + 3},${y + 1} L${b[0] - 3},${b[1] + 1} L${f1((x + b[0]) / 2)},${f1((y + b[1]) / 2 + size)}z`, fill: cols[i % cols.length] }, g); }); }
// a round tree like the park's; returns the crown, to sway it
function tree(g, x, y, s, c1, c2, trunk = '#6a4a36') { const tg = el('g', { transform: `translate(${x},${y}) scale(${s})` }, g);
  el('path', { d: 'M-22,0 q10,-160 -6,-330 h56 q-16,170 -6,330z', fill: trunk }, tg); const cr = el('g', {}, tg);
  for (const [dx, dy, rr, c] of [[0, -420, 150, 0], [-120, -340, 110, 1], [120, -350, 116, 1], [-40, -500, 96, 1], [70, -480, 90, 0]]) el('circle', { cx: dx, cy: dy, r: rr, fill: c ? c1 : c2 }, cr); return cr; }
const sway = (cr, t, p, a = 1.6) => cr.setAttribute('transform', `rotate(${f2(Math.sin(t * .9 + p) * a)} 0 -200)`);
const leafC = L => pk(L, ['#4f9a63', '#3f8a55'], ['#5a9458', '#4a8450'], ['#1f5a44', '#184a38'], ['#4a8a62', '#3c7a54']);
function pine(g, x, y, s, col, snow) { const p = el('g', { transform: `translate(${f1(x)},${f1(y)}) scale(${s})` }, g); el('rect', { x: -9, y: -44, width: 18, height: 46, fill: '#5a4334' }, p);
  for (let i = 0; i < 4; i++) { const w = 74 - i * 14, yy = -40 - i * 54; el('path', { d: `M${-w},${yy} L0,${yy - 96} L${w},${yy}z`, fill: i % 2 ? shade(col, 1.14) : col }, p);
    if (snow) { const q = f1(w * .13); el('path', { d: `M${f1(-w * .52)},${yy - 46} L0,${yy - 96} L${f1(w * .52)},${yy - 46} q${-q},16 ${-2 * q},0 q${-q},16 ${-2 * q},0 q${-q},16 ${-2 * q},0 q${-q},16 ${-2 * q},0z`, fill: snow }, p); } } return p; }
// a coconut palm; returns the fronds, to sway them
function palm(g, x, y, s, lean, leaf, trunk = '#8a6a4a') { const p = el('g', { transform: `translate(${x},${y}) scale(${s})` }, g);
  el('path', { d: `M-16,0 Q${lean * .1 - 12},-240 ${lean - 10},-430 h20 Q${lean * .1 + 14},-240 18,0z`, fill: trunk }, p);
  const fr = el('g', { transform: `translate(${lean},-430)` }, p), fs = el('g', {}, fr);
  [[-210, 40], [-180, -70], [-95, -150], [10, -175], [115, -140], [190, -55], [210, 50]].forEach(([dx, dy], i) => el('path', { d: `M0,0 Q${dx * .5},${dy - 80} ${dx},${dy} Q${dx * .45},${dy * .5 + 6} 0,0z`, fill: i % 2 ? leaf : shade(leaf, .84) }, fs));
  for (const [cx, cy] of [[-12, 10], [13, 12], [0, 24]]) el('circle', { cx, cy, r: 14, fill: '#6a4a36' }, fr); return fs; }
// slow lines of light sliding on water; returns its update
function shimmer(g, x, y, w, h, n, seed, col = '#fff', op = .4) { const r = rnd(seed), ls = [];
  for (let i = 0; i < n; i++) { const k = (i + r()) / n, len = 40 + 150 * k * (.5 + r()); ls.push({ e: el('rect', { y: f1(y + k * h), width: f1(len), height: f1(3 + k * 3), rx: 3, fill: col }, g), x: x + r() * (w - len), ph: r() * 6, sp: .5 + r() }); }
  return t => ls.forEach(o => set(o.e, { x: f1(o.x + Math.sin(t * .35 * o.sp + o.ph) * 26), opacity: f2(op * (.45 + .55 * Math.sin(t * o.sp + o.ph))) })); }
// the sun's or the moon's path on water (the sky helper puts them at 78% of its width)
function glint(g, L, x, y0, y1) { if (L === 'rain') return () => {}; const c = pk(L, '#ffffff', '#fff1c4', '#dfe6ff', '#fff'), es = [];
  for (let i = 0; i < 7; i++) { const k = i / 6; es.push(el('ellipse', { cx: x, cy: f1(lerp(y0 + 10, y1 - 8, k)), rx: f1(26 + k * 90 * (i % 2 ? .7 : 1)), ry: f1(4 + k * 5), fill: c }, g)); }
  const a = pk(L, .22, .55, .4, 0); return t => es.forEach((e, i) => set(e, { opacity: f2(a * (.6 + .4 * Math.sin(t * 1.3 + i * 1.9))), cx: f1(x + Math.sin(t * .7 + i) * 8) })); }
// small birds crossing the sky; returns its update
function birds(g, n, y, seed, col = '#3a3f55', op = .6) { const r = rnd(seed), bs = []; for (let i = 0; i < n; i++) bs.push({ e: el('path', { fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round', opacity: op }, g), x: r() * W, y: y + r() * 120, sp: 26 + r() * 22, ph: r() * 6, s: .7 + r() * .6 });
  return t => bs.forEach(o => { const x = ((o.x + t * o.sp) % (W + 200)) - 100, yy = o.y + Math.sin(t * .5 + o.ph) * 14, fl = Math.sin(t * 7 + o.ph) * 9 * o.s, w = 20 * o.s; o.e.setAttribute('d', `M${f1(x - w)},${f1(yy - fl)} Q${f1(x - w / 2)},${f1(yy - 8 - fl)} ${f1(x)},${f1(yy)} Q${f1(x + w / 2)},${f1(yy - 8 - fl)} ${f1(x + w)},${f1(yy - fl)}`); }); }
// a small flame with its glow (diyas, lamps); returns the flame, to flicker it
function flame(g, x, y, s = 1, glowFill) { if (glowFill) el('circle', { cx: x, cy: y - 10 * s, r: 46 * s, fill: glowFill }, g); return el('path', { d: `M${x},${y} q${-9 * s},${-12 * s} 0,${-26 * s} q${9 * s},${14 * s} 0,${26 * s}z`, fill: '#ffc04d' }, g); }
// a temple tower with curved sides, bands and a kalash; (cx, base) is the middle of its foot
function shikhara(g, cx, base, w, h, c, bands = 4) { el('path', { d: `M${cx - w},${base} C${cx - w},${base - h * .6} ${cx - w * .35},${base - h * .9} ${cx},${base - h} C${cx + w * .35},${base - h * .9} ${cx + w},${base - h * .6} ${cx + w},${base}Z`, fill: c }, g);
  let d = ''; for (let i = 1; i <= bands; i++) { const k = i / (bands + 1); let a = 0, b = 1, t = .5; for (let j = 0; j < 20; j++) { t = (a + b) / 2; (3 * (1 - t) * (1 - t) * t * .6 + 3 * (1 - t) * t * t * .9 + t * t * t) < k ? a = t : b = t; }
    const hw = w * ((1 - t) * (1 - t) * (1 - t) + 3 * (1 - t) * (1 - t) * t + 3 * (1 - t) * t * t * .35) - 2; d += `M${f1(cx - hw)},${f1(base - h * k)} h${f1(hw * 2)}`; }
  el('path', { d, stroke: shade(c, .8), 'stroke-width': f1(Math.max(3, h * .018)), opacity: .7 }, g);
  el('ellipse', { cx, cy: f1(base - h * .965), rx: f1(w * .3), ry: f1(h * .035), fill: shade(c, .86) }, g); el('circle', { cx, cy: f1(base - h * 1.03), r: f1(Math.max(7, h * .04)), fill: '#f2c14e' }, g); }
// the shape of a small flag flying from (x, y) at time t
const pennantD = (x, y, t, i, s = 1) => { const w = Math.sin(t * 4 + i) * 6 * s; return `M${x},${y} q${18 * s},${f1(-8 * s + w)} ${40 * s},${f1(10 * s + w)} q${-20 * s},${f1(2 * s - w)} ${-40 * s},${16 * s}z`; };
// colours of near things: a little greyer in rain, darker at night (the film adds its own tint on top)
const dim = (L, c) => L === 'night' ? shade(c, .66) : L === 'rain' ? shade(c, .88) : c;

// ---------- balcony: a flat's balcony, hanging pots, the city beyond the railing ----------
Story.place({ key: 'balcony', name: 'Balcony', words: ['balcony', 'balkoni', 'balkani', 'बालकनी', 'बाल्कनी'], glow: '#f2a66b', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L !== 'day'; const up = sky(g, 0, 0, W, 760, L, 52);
    skyline(g, L, 53, 842, 270, 450, pk(L, '#a9c0d6', '#c98a7c', '#2a2c55', '#7a8799'), .65, { keep: .26 });
    skyline(g, L, 54, 842, 180, 300, pk(L, '#8aa5bf', '#a56a68', '#1d1f42', '#5f6d82'), .9, { w: 200, wv: 220, keep: .26 });
    // the block across the lane, with its own balconies
    const bc = pk(L, '#e3c19a', '#d79a74', '#34365e', '#9a958f'), gls = pk(L, '#bfe0f2', '#f4d6b0', '#23264d', '#b9c6d2');
    el('rect', { x: 1650, y: 130, width: 300, height: 600, fill: bc }, g); el('rect', { x: 1636, y: 112, width: 320, height: 24, fill: shade(bc, .8) }, g);
    for (let f = 0; f < 4; f++) { const fy = 170 + f * 138, on = lit && f !== 1; el('rect', { x: 1700, y: fy, width: 110, height: 86, rx: 4, fill: on ? '#ffd98a' : gls, opacity: on ? .95 : .8 }, g);
      el('rect', { x: 1840, y: fy, width: 80, height: 86, rx: 4, fill: lit && f % 2 ? '#ffd98a' : gls, opacity: .8 }, g); el('rect', { x: 1680, y: fy + 78, width: 250, height: 40, fill: shade(bc, .86) }, g); el('rect', { x: 1680, y: fy + 74, width: 250, height: 8, fill: shade(bc, .66) }, g); }
    el('rect', { x: 1716, y: 400, width: 46, height: 60, fill: '#e2574c' }, g); el('rect', { x: 1766, y: 404, width: 36, height: 44, fill: '#f4efe6' }, g);
    // a kite in the day sky
    const kite = L === 'day' || L === 'evening' ? el('g', {}, g) : null;
    if (kite) { el('path', { d: 'M0,-44 L32,0 L0,50 L-32,0z', fill: '#e2574c' }, kite); el('path', { d: 'M0,-44 V50 M-32,0 H32', stroke: '#7a2a22', 'stroke-width': 3 }, kite); el('path', { d: 'M0,50 q-14,26 6,46 q16,18 -4,44', fill: 'none', stroke: '#f2c14e', 'stroke-width': 5, 'stroke-linecap': 'round' }, kite); }
    // our own balcony: the slab above, the house wall on the left, a pillar on the right
    const wall = '#efe0c4';
    el('rect', { x: 0, y: 0, width: W, height: 64, fill: shade(wall, .82) }, g); el('rect', { x: 0, y: 56, width: W, height: 10, fill: shade(wall, .66) }, g);
    el('rect', { x: 0, y: 60, width: 214, height: 800, fill: wall }, g); el('rect', { x: 206, y: 60, width: 10, height: 800, fill: shade(wall, .8) }, g); el('rect', { x: 1868, y: 60, width: 60, height: 800, fill: wall }, g); el('rect', { x: 1860, y: 60, width: 10, height: 800, fill: shade(wall, .8) }, g);
    el('rect', { x: -10, y: 250, width: 150, height: 610, fill: '#8a5a3c' }, g); el('rect', { x: 0, y: 276, width: 116, height: 300, rx: 6, fill: lit ? '#ffd98a' : '#cfe6f5', opacity: .8 }, g); el('path', { d: 'M0,276 h60 q-10,160 -60,230z', fill: '#e2574c', opacity: .85 }, g);
    lampGlow(g, 170, 210, 250, lit); el('rect', { x: 150, y: 180, width: 40, height: 58, rx: 12, fill: lit ? '#fff1c4' : '#e3e7ee' }, g); el('rect', { x: 144, y: 170, width: 52, height: 14, rx: 5, fill: '#3a3f55' }, g);
    // pots hanging from the slab
    const HX = [520, 1010, 1470];
    const hang = HX.map((hx, i) => { const h = el('g', {}, g); el('path', { d: `M${hx},64 L${hx - 38},196 M${hx},64 L${hx + 38},196 M${hx},64 V190`, stroke: '#7a6a5a', 'stroke-width': 3, fill: 'none' }, h);
      [[-86, 130], [-52, 190], [-18, 150], [20, 200], [54, 140], [88, 110]].forEach(([a, l], j) => el('path', { d: `M${hx + a * .35},206 q${a * .7},${l * .15} ${a},${l}`, stroke: j % 2 ? '#4f9a63' : '#3f8f5a', 'stroke-width': 13, 'stroke-linecap': 'round', fill: 'none' }, h));
      for (const [a, l] of [[-86, 130], [20, 200], [54, 140]]) el('circle', { cx: hx + a * 1.35, cy: 206 + l, r: 11, fill: ['#ff8fa3', '#ffd98a', '#f4efe6'][i] }, h);
      el('path', { d: `M${hx - 48},192 h96 q-4,56 -48,56 q-44,0 -48,-56z`, fill: ['#c9643f', '#e9dcc3', '#5f8fd6'][i] }, h); el('rect', { x: hx - 54, y: 184, width: 108, height: 14, rx: 6, fill: ['#b5553a', '#d4c4a6', '#4f7cc0'][i] }, h); return h; });
    // the railing
    let bars = ""; for (let x = 240; x < 1860; x += 54) bars += `M${x},704 V830`;
    el("path", { d: bars, stroke: "#5b6178", "stroke-width": 6 }, g); el('rect', { x: 214, y: 688, width: 1648, height: 18, rx: 6, fill: '#5a3d2b' }, g); el('rect', { x: 214, y: 826, width: 1648, height: 10, fill: '#3a3f55' }, g);
    el('rect', { x: 0, y: 840, width: W, height: 20, fill: '#b9a089' }, g);
    // flower boxes on the rail, at the two ends
    for (const bx of [226, 1620]) { for (let i = 0; i < 7; i++) { el('path', { d: `M${bx + 20 + i * 32},650 q${(i % 3 - 1) * 10},-30 ${(i % 3 - 1) * 16},-56`, stroke: '#3f8f5a', 'stroke-width': 9, 'stroke-linecap': 'round', fill: 'none' }, g); el('circle', { cx: bx + 20 + i * 32 + (i % 3 - 1) * 16, cy: 590, r: 13, fill: ['#ff8fa3', '#ffd98a', '#e2574c'][i % 3] }, g); }
      el('rect', { x: bx, y: 644, width: 232, height: 46, rx: 6, fill: '#c9643f' }, g); el('rect', { x: bx - 6, y: 638, width: 244, height: 14, rx: 5, fill: '#b5553a' }, g); }
    floorBand(g, ['#d9bc9c', '#c2a384'], '#a3866a', .35);
    for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) el('path', { d: `M${i * 150 - j * 60},${FLOOR + j * 110} h150 l-60,110 h-150z`, fill: '#fff', opacity: .1 }, g);
    plant(g, 104, 862, .8, '#9a5a3c');
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); rain(t); hang.forEach((h, i) => h.setAttribute('transform', `rotate(${f2(Math.sin(t * .8 + i * 1.9) * 2)} ${HX[i]} 64)`));
      if (kite) kite.setAttribute('transform', `translate(${f1(780 + Math.sin(t * .5) * 60)},${f1(210 + Math.sin(t * .8 + 1) * 26)}) rotate(${f1(18 + Math.sin(t * 1.1) * 10)})`); };
    return R; } });

// ---------- beach: the sea coming in, palms, a sail far out ----------
Story.place({ key: 'beach', name: 'Beach', words: ['beach', 'sea', 'seaside', 'sea shore', 'seashore', 'samundar', 'samandar', 'समुंदर', 'समंदर', 'समुद्र', 'बीच'], glow: '#5fb7d6', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, HZ = 590; const up = sky(g, 0, 0, W, HZ, L, 61);
    const fly = L === 'night' ? () => {} : birds(g, 3, 170, 62);
    el('rect', { x: 0, y: HZ, width: W, height: 250, fill: grad(pk(L, ['#3a97c2', '#62bdd6', '#a4dedd'], ['#c0666a', '#de9577', '#f2c79a'], ['#141a3d', '#1f2a55', '#30406e'], ['#52657a', '#6c8192', '#8fa2ad'])) }, g);
    el('rect', { x: 0, y: HZ, width: W, height: 5, fill: '#fff', opacity: pk(L, .35, .4, .12, .2) }, g);
    // a sail far away
    const boat = el('g', {}, g); el('path', { d: 'M-46,0 h92 l-16,18 h-60z', fill: pk(L, '#7a4a3a', '#6a3a34', '#0e1230', '#4a4f5a') }, boat); el('path', { d: 'M-2,-4 V-78 L40,-10z', fill: pk(L, '#ffffff', '#ffe5c4', '#8f9ad0', '#d7dde4') }, boat); el('path', { d: 'M-8,-8 V-62 L-36,-10z', fill: pk(L, '#f4e6d0', '#f6cf9f', '#7a84b8', '#c3cad3') }, boat);
    if (L === 'night') el('circle', { cx: 0, cy: -2, r: 5, fill: '#ffd98a' }, boat);
    const gl = glint(g, L, W * .78, HZ, 800);
    const waves = [0, 1, 2, 3, 4].map(i => el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 3 + i * 1.2, 'stroke-linecap': 'round', opacity: pk(L, .5, .45, .2, .35) - i * .02 }, g));
    // sand, and the wash running up it
    const sand = pk(L, ['#f4deac', '#e9cc93'], ['#f0c690', '#dfae7c'], ['#a39a86', '#8f8674'], ['#cdbf9f', '#b8aa8b']);
    el('path', { d: `M0,790 Q480,770 960,786 T${W},780 V${FLOOR} H0z`, fill: sand[0] }, g);
    el('path', { d: `M0,790 Q480,770 960,786 T${W},780 V830 H0z`, fill: shade(sand[0], .86), opacity: .6 }, g);
    const wash = el('path', { fill: pk(L, '#bfe9ea', '#f6d3ac', '#3a4a7a', '#a9b9c2'), opacity: .75 }, g), foam = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: pk(L, .95, .9, .5, .8) }, g);
    // a fishing boat pulled up on the sand, and the palms
    el('path', { d: 'M1560,790 q150,44 340,0 l-30,58 q-140,16 -280,0z', fill: '#2f6fd6' }, g); el('path', { d: 'M1560,790 q150,44 340,0 l-6,14 q-164,40 -328,0z', fill: '#f2c14e' }, g); el('path', { d: 'M1590,846 q140,16 280,0 l-4,10 q-136,12 -272,0z', fill: '#e2574c' }, g);
    el('path', { d: 'M1730,806 V690', stroke: '#6a4a36', 'stroke-width': 8 }, g); el('path', { d: 'M1734,694 l56,20 l-56,18z', fill: '#e2574c' }, g);
    const lf = pk(L, '#3f9a5a', '#4a8f4f', '#1d5040', '#3f7f5a');
    const p1 = palm(g, 150, 858, 1.25, 120, lf), p2 = palm(g, 1850, 858, .95, -110, lf);
    ground(g, [sand[0], sand[1]]);
    specks(g, 63, 26, [shade(sand[1], .86), shade(sand[0], 1.08)], .55);
    el('path', { d: 'M0,-22 L6,-7 L22,-7 L9,3 L14,19 L0,9 L-14,19 L-9,3 L-22,-7 L-6,-7z', fill: '#f08a5d', transform: 'translate(1712,972) scale(1.3,.6)' }, g);
    for (const [sx, sy] of [[300, 930], [236, 1010]]) { el('path', { d: `M${sx - 20},${sy} q20,-22 40,0z`, fill: '#f6c7d4' }, g); el('path', { d: `M${sx - 12},${sy} l12,-16 l12,16 M${sx},${sy} v-16`, stroke: '#d89aa8', 'stroke-width': 2, fill: 'none' }, g); }
    R.people = el('g', {}, g);
    R.update = t => { up(t); fly(t); gl(t);
      boat.setAttribute('transform', `translate(${f1(300 + t * 3)},${f1(HZ + 4 + Math.sin(t * 1.1) * 2)}) rotate(${f2(Math.sin(t * 1.1) * 2)}) scale(.8)`);
      waves.forEach((p, i) => { const y = HZ + 34 + i * 38, amp = 3 + i * 2, len = 150 + i * 50, off = t * (16 + i * 10) + i * 97; let d = '';
        for (let x = -len * 2 + (off % (len * 2)); x < W + len; x += len * 4) d += `M${f1(x)},${f1(y)} q${len * .25},${-amp * 2} ${len * .5},0 t${len * .5},0 `; p.setAttribute('d', d); });
      const b = Math.sin(t * .8) * 12; let d = '', e = 'M0,772';
      for (let x = 0; x <= W; x += 60) { const y = 806 + b + Math.sin(x / 150 + t * .7) * 6 + Math.sin(x / 61 - t) * 3; d += `${x ? ' L' : 'M'}${x},${f1(y)}`; e += ` L${x},${f1(y)}`; }
      foam.setAttribute('d', d); wash.setAttribute('d', e + ` L${W},772Z`); sway(p1, t, 0, 2.2); sway(p2, t, 2, 2.2); };
    return R; } });

// ---------- mountains: a hill-station viewpoint ----------
Story.place({ key: 'mountains', name: 'Mountains', words: ['mountains', 'mountain', 'hill station', 'hills', 'pahad', 'pahaad', 'pahadi', 'पहाड़', 'पहाड़ी', 'पहाड़ों', 'हिल स्टेशन'], glow: '#7fb3d9', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}; const up = sky(g, 0, 0, W, 680, L, 71);
    const fly = L === 'night' ? () => {} : birds(g, 2, 120, 72);
    // the far snow range
    const far = pk(L, '#a9bedb', '#c98f8f', '#2b2f5e', '#8494a8'), snow = pk(L, '#ffffff', '#ffe6cf', '#9aa5d8', '#cfd7e0');
    const P = [[0, 440], [150, 320], [270, 400], [430, 240], [570, 370], [720, 290], [860, 410], [1010, 270], [1170, 390], [1310, 250], [1470, 380], [1630, 300], [1790, 410], [1920, 330]];
    el('path', { d: 'M' + P.map(p => p.join(',')).join(' L') + ' L1920,720 L0,720Z', fill: far }, g);
    for (let i = 1; i < P.length - 1; i += 2) { const [x, y] = P[i], a = P[i - 1], b = P[i + 1], k = .42, lx = lerp(x, a[0], k), ly = lerp(y, a[1], k), rx = lerp(x, b[0], k), ry = lerp(y, b[1], k);
      el('path', { d: `M${x},${y} L${f1(lx)},${f1(ly)} l${f1((x - lx) * .4)},-8 l${f1((x - lx) * .25)},26 l${f1((rx - x) * .3)},-20 l${f1((rx - x) * .3)},22 L${f1(rx)},${f1(ry)}Z`, fill: snow }, g); }
    const fa = ridgeFn(500, 52, 73), fb = ridgeFn(575, 40, 74), fc = ridgeFn(650, 26, 75);
    ridge(g, fa, pk(L, '#86a6c4', '#b07a84', '#23284f', '#6f8196'), 720);
    const mist = [0, 1, 2].map(i => el('ellipse', { cy: 548 + i * 22, rx: 420 - i * 60, ry: 26, fill: '#fff', opacity: pk(L, .4, .3, .1, .4) }, g));
    ridge(g, fb, pk(L, '#5f9a7f', '#8a7068', '#1b3340', '#567a6c'), 760);
    // a little town on the far slope
    const rt = rnd(76); for (let i = 0; i < 16; i++) { const x = 560 + rt() * 900, y = fb(x) + 20 + rt() * 46; el('rect', { x: f1(x), y: f1(y), width: 16, height: 11, fill: L === 'night' || L === 'evening' ? '#ffd98a' : '#f4efe6', opacity: pk(L, .5, .7, .9, .4) }, g); }
    ridge(g, fc, pk(L, '#3f8062', '#5f6a50', '#14302a', '#3f6a58'), FLOOR);
    for (let i = 0; i < 16; i++) { const x = 30 + i * 124 + (i % 3) * 20; pine(g, x, fc(x) + 22, .34 + (i % 4) * .05, pk(L, '#2f6b4f', '#4a5f42', '#102a22', '#2f5547')); }
    // prayer flags between the big pines
    const pc = pk(L, '#2a6048', '#3a5a40', '#12302a', '#2a5042');
    const FP = sagPts(150, 250, 1790, 230, 26, 110); sagLine(g, FP, '#5a4a3a', 2);
    const flags = FP.slice(1, -1).map(([x, y], i) => el('rect', { x: x - 15, y, width: 30, height: 38, fill: ['#2f6fd6', '#f4efe6', '#e2574c', '#3f8f7a', '#f2c14e'][i % 5], opacity: .92 }, g));
    pine(g, 120, 852, 2.35, pc); pine(g, 285, 852, 1.3, shade(pc, 1.12)); pine(g, 1815, 852, 2.5, pc);
    // the edge of the viewpoint: a wooden railing, a sign, a telescope
    el('rect', { x: 0, y: 834, width: W, height: 26, fill: '#8f7a5e' }, g);
    let posts = ''; for (let x = 70; x < W; x += 222) posts += `M${x},694 V860`;
    el('path', { d: posts, stroke: '#7a5137', 'stroke-width': 20 }, g); el('rect', { x: 0, y: 706, width: W, height: 16, rx: 6, fill: '#a06a44' }, g); el('rect', { x: 0, y: 774, width: W, height: 13, rx: 5, fill: '#8a5a3c' }, g);
    el('rect', { x: 1666, y: 640, width: 12, height: 220, fill: '#5a3d2b' }, g); el('rect', { x: 1590, y: 566, width: 164, height: 84, rx: 8, fill: '#2f6f5e' }, g); el('rect', { x: 1590, y: 566, width: 164, height: 84, rx: 8, fill: 'none', stroke: '#f4efe6', 'stroke-width': 4 }, g);
    txt(g, 1672, 602, 'VIEW', { 'text-anchor': 'middle', 'font-size': 30, fill: '#f4efe6', 'letter-spacing': 3 }); txt(g, 1672, 636, 'POINT', { 'text-anchor': 'middle', 'font-size': 30, fill: '#ffd98a', 'letter-spacing': 3 });
    el('rect', { x: 338, y: 700, width: 12, height: 160, fill: '#3a3f55' }, g); el('rect', { x: 306, y: 664, width: 82, height: 40, rx: 14, fill: '#c9463c', transform: 'rotate(-12 344 684)' }, g); el('circle', { cx: 386, cy: 676, r: 13, fill: '#23262f' }, g);
    floorBand(g, pk(L, ['#c4b49a', '#aa9a80'], ['#c9a88a', '#b09072'], ['#6a6658', '#57534a'], ['#9d968a', '#878076']), '#6a5a45', .22);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); fly(t); rain(t); mist.forEach((m, i) => m.setAttribute('cx', f1(((300 + i * 640 + t * (7 + i * 3)) % (W + 900)) - 450)));
      flags.forEach((fl, i) => { const [x, y] = FP[i + 1]; fl.setAttribute('transform', `rotate(${f1(Math.sin(t * 3 + i * .9) * 9 - 4)} ${x} ${y}) skewX(${f1(Math.sin(t * 3.4 + i * 1.3) * 10)})`); }); };
    return R; } });

// ---------- lakeside: still water, far hills, a shikara ----------
Story.place({ key: 'lakeside', name: 'Lakeside', words: ['lake', 'lakeside', 'jheel', 'talab', 'talaab', 'झील', 'तालाब'], glow: '#5fa8c9', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, HZ = 550; const up = sky(g, 0, 0, W, HZ, L, 81);
    const c1 = pk(L, '#9fb9d6', '#c98f8a', '#2a2e5c', '#8191a5'), c2 = pk(L, '#6fa58a', '#8f7a6a', '#1b3a3c', '#5f8072'), fa = ridgeFn(455, 44, 82), fb = ridgeFn(505, 26, 83, .2);
    ridge(g, fa, c1, HZ); ridge(g, fb, c2, HZ);
    el('rect', { x: 0, y: HZ, width: W, height: 290, fill: grad(pk(L, ['#8fcbe6', '#6fb3d6', '#4f9ac4'], ['#f4b98a', '#d98a7a', '#9a6a84'], ['#262b5c', '#1c2450', '#141a3d'], ['#8e9db0', '#73869a', '#5f7388'])) }, g);
    // the hills again, upside down in the water
    const mir = el('g', { transform: `translate(0,${HZ * 1.6}) scale(1,-.6)`, opacity: .4 }, g); ridge(mir, fa, c1, HZ); ridge(mir, fb, c2, HZ);
    el('rect', { x: 0, y: HZ - 2, width: W, height: 6, fill: '#fff', opacity: pk(L, .4, .35, .1, .25) }, g);
    const gl = glint(g, L, W * .78, HZ, 800), sh = shimmer(g, 0, HZ + 16, W, 230, 22, 84, '#fff', pk(L, .5, .45, .22, .35));
    // a small far boat, and a shikara near the bank
    el('path', { d: 'M1090,588 h90 l-14,14 h-62z', fill: pk(L, '#6a4a3a', '#5a3a34', '#0e1230', '#4a4f5a'), opacity: .8 }, g);
    const bt = el('g', {}, g); el('ellipse', { cx: 0, cy: 34, rx: 150, ry: 10, fill: '#000', opacity: .14 }, bt);
    el('path', { d: 'M-170,0 q20,30 70,34 h200 q50,-4 70,-34 q-30,14 -70,14 h-200 q-40,0 -70,-14z', fill: '#8a5a3c' }, bt); el('path', { d: 'M-100,14 h200', stroke: '#f2c14e', 'stroke-width': 6 }, bt);
    for (const px of [-78, 78]) el('rect', { x: px - 4, y: -78, width: 8, height: 94, fill: '#5a3d2b' }, bt);
    el('path', { d: 'M-104,-80 q104,-44 208,0 l-8,16 h-192z', fill: '#f2c14e' }, bt); for (let i = 0; i < 8; i++) el('path', { d: `M${-96 + i * 24},-64 q12,16 24,0z`, fill: '#e2574c' }, bt);
    el('rect', { x: -60, y: -8, width: 120, height: 22, rx: 8, fill: '#e2574c' }, bt); if (L === 'night' || L === 'evening') { el('circle', { cx: 0, cy: -50, r: 60, fill: radial('#ffd98a', .5, .25) }, bt); el('circle', { cx: 0, cy: -52, r: 8, fill: '#fff1c4' }, bt); }
    // lily pads
    const rl = rnd(85); for (let i = 0; i < 12; i++) { const x = 420 + rl() * 1200, y = 760 + rl() * 44; el('ellipse', { cx: f1(x), cy: f1(y), rx: 26, ry: 8, fill: pk(L, '#4f9a63', '#5a8a55', '#1f4a3a', '#4a8062') }, g); if (i % 3 === 0) el('circle', { cx: f1(x + 6), cy: f1(y - 5), r: 7, fill: '#ff8fa3' }, g); }
    // the bank, the reeds at its ends, a willow and a tree
    const gr = pk(L, ['#7fc487', '#62b06d'], ['#8fb873', '#73a060'], ['#1f4a3a', '#17382c'], ['#5f8f72', '#4f7f62']);
    el('path', { d: `M0,812 Q300,792 640,810 T1300,806 T${W},800 V${FLOOR} H0z`, fill: gr[0] }, g);
    const reeds = [], rr = rnd(86), RX = [190, 1745];
    for (const [x0, x1] of [[30, 350], [1590, 1900]]) { const rg = el('g', {}, g); for (let i = 0; i < 13; i++) { const x = lerp(x0, x1, (i + rr() * .6) / 13), h = 110 + rr() * 150, bend = (rr() - .5) * 40;
        el('path', { d: `M${f1(x)},852 q${f1(bend * .3)},${f1(-h * .6)} ${f1(bend)},${f1(-h)}`, stroke: pk(L, '#3f8f5a', '#5a7f45', '#174034', '#3a7052'), 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none' }, rg);
        if (i % 2) el('rect', { x: f1(x + bend - 7), y: f1(852 - h - 6), width: 14, height: 44, rx: 7, fill: '#6a4a36' }, rg); } reeds.push(rg); }
    const lc = leafC(L), wil = el('g', {}, g); el('path', { d: 'M-30,860 q60,-300 40,-620 q-10,-120 40,-240 h-110 v860z', fill: '#5a4334' }, g);
    for (let i = 0; i < 9; i++) el('path', { d: `M${40 + i * 42},-10 q${20 + i * 4},${200 + (i % 3) * 60} ${-6 + (i % 2) * 20},${330 + (i * 53) % 190}`, stroke: lc[i % 2], 'stroke-width': 20, 'stroke-linecap': 'round', fill: 'none' }, wil);
    const tr = tree(g, 1850, 856, 1.05, lc[0], lc[1]);
    ground(g, [gr[0], gr[1]]);
    specks(g, 87, 22, [shade(gr[1], .86), shade(gr[0], 1.1)], .5, 1.5);
    const rf = rnd(88); for (let i = 0; i < 18; i++) el('circle', { cx: f1(rf() * W), cy: f1(880 + rf() * 180), r: 5, fill: ['#ffd98a', '#f4efe6', '#ff8fa3'][i % 3], opacity: L === 'night' ? .5 : .85 }, g);
    R.people = el('g', {}, g);
    R.update = t => { up(t); gl(t); sh(t); bt.setAttribute('transform', `translate(${f1(232 + Math.sin(t * .2) * 14)},${f1(690 + Math.sin(t * 1.2) * 3)}) rotate(${f2(Math.sin(t * 1.2 + 1) * 1.2)})`);
      reeds.forEach((r, i) => r.setAttribute('transform', `rotate(${f2(Math.sin(t * 1.1 + i * 2) * 1.6)} ${RX[i]} 852)`));
      wil.setAttribute('transform', `skewX(${f2(Math.sin(t * .7) * 2)})`); sway(tr, t, 3); };
    return R; } });

// ---------- river ghat: steps down to the river, temples on the far bank, diyas on the water ----------
Story.place({ key: 'ghat', name: 'River ghat', words: ['ghat', 'river ghat', 'river', 'riverbank', 'river bank', 'nadi', 'ganga', 'ganga ghat', 'kinara', 'घाट', 'नदी', 'गंगा', 'किनारा'], glow: '#f2a65a', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L === 'night' || L === 'evening', HZ = 520; const up = sky(g, 0, 0, W, HZ, L, 91);
    // the far bank: houses, temple towers, the steps
    const pal = pk(L, ['#ecc9a0', '#dba67c', '#e6b7a6', '#cdb99c', '#ead6a6'], ['#d98f6a', '#c9785f', '#d68a78', '#b8806a', '#dba070'], ['#262850', '#2c2e5a', '#222447', '#30325e', '#282a52'], ['#a39a8f', '#958c84', '#a8a09a', '#8f8a84', '#a39c8c']);
    const r = rnd(92); let x = -20, wd = '';
    while (x < W) { const w = 100 + r() * 110, h = 70 + r() * 120; el('rect', { x: f1(x), y: f1(HZ - h), width: f1(w + 2), height: f1(h), fill: pal[Math.floor(r() * 5)] }, g); wd += winPath(x + 14, HZ - h + 18, Math.floor((w - 16) / 34), Math.floor((h - 24) / 40), 14, 20, 34, 40, r, .55); x += w; }
    el('path', { d: wd, fill: lit ? '#ffd98a' : '#5a4a44', opacity: pk(L, .35, .7, .95, .3) }, g);
    const flags = [], TW = [[300, 250, 0], [790, 300, 2], [1180, 230, 1], [1650, 280, 3]];
    TW.forEach(([tx, th, ci], i) => { const c = pk(L, ['#f0d2a0', '#e8a888', '#f4e2c0', '#d9a070'], ['#e09a6a', '#d0806a', '#e8b080', '#c87858'], ['#30325e', '#2a2c55', '#363868', '#2c2e58'], ['#b0a698', '#a0968c', '#b8b0a4', '#989088'])[ci], w = th * .3;
      el('rect', { x: tx - w * 1.3, y: HZ - th * .34, width: w * 2.6, height: th * .34, fill: shade(c, .92) }, g);
      el('path', { d: `M${tx - w},${HZ - th * .3} C${tx - w},${HZ - th * .8} ${tx - w * .3},${HZ - th * .95} ${tx},${HZ - th} C${tx + w * .3},${HZ - th * .95} ${tx + w},${HZ - th * .8} ${tx + w},${HZ - th * .3}Z`, fill: c }, g);
      for (const k of [.45, .62, .78]) { const hw = w * (1.02 - (k - .3) * .9); el('path', { d: `M${f1(tx - hw)},${f1(HZ - th * k)} h${f1(hw * 2)}`, stroke: shade(c, .8), 'stroke-width': 4, opacity: .7 }, g); }
      el('circle', { cx: tx, cy: HZ - th - 8, r: 10, fill: '#f2c14e' }, g); el('rect', { x: tx - 2, y: HZ - th - 62, width: 4, height: 50, fill: '#5a4334' }, g);
      flags.push(el('path', { fill: i % 2 ? '#e2574c' : '#f08a2d' }, g)); el('path', { d: `M${tx - w * .34},${HZ} v${-th * .2} q${w * .34},${-th * .12} ${w * .68},0 v${th * .2}z`, fill: lit ? '#ffc86a' : shade(c, .5) }, g); });
    const st = pk(L, '#d9c4a2', '#d9a07a', '#3a3c66', '#a09a90');
    el('rect', { x: 0, y: HZ, width: W, height: 52, fill: st }, g); for (let i = 1; i < 4; i++) el('rect', { x: 0, y: HZ + i * 13 - 2, width: W, height: 4, fill: '#000', opacity: .13 }, g);
    for (let i = 0; i < 7; i++) { const ux = 90 + i * 290 + (i % 2) * 60; el('rect', { x: ux - 2, y: HZ + 2, width: 4, height: 34, fill: '#5a4334' }, g); el('path', { d: `M${ux - 34},${HZ + 6} q34,-30 68,0z`, fill: ['#e2574c', '#f2c14e', '#f4efe6', '#3f8f7a'][i % 4] }, g); }
    // the river
    el('rect', { x: 0, y: HZ + 52, width: W, height: 240, fill: grad(pk(L, ['#7fb6c9', '#69a6bd', '#5a98b0'], ['#f0a878', '#d98a70', '#a86a70'], ['#1a2050', '#202a5c', '#283468'], ['#7f8f9c', '#6f808e', '#627482'])) }, g);
    for (let i = 0; i < 8; i++) el('path', { d: `M${40 + i * 250},${HZ + 50} h80 l-12,14 h-56z`, fill: pk(L, '#6a4a3a', '#5a3a34', '#10122c', '#4a4f5a') }, g);
    if (lit) { const lg = grad(['#ffc86a', '#ffc86a00']); for (const [lx, lw] of [[300, 60], [790, 50], [1180, 70], [1650, 56], [520, 30], [1420, 30]]) el('rect', { x: lx - lw / 2, y: HZ + 66, width: lw, height: 150, fill: lg, opacity: L === 'night' ? .5 : .3 }, g); }
    const gl = glint(g, L, W * .78, HZ + 52, 800), sh = shimmer(g, 0, HZ + 70, W, 210, 20, 93, '#fff', pk(L, .4, .4, .2, .3));
    // a boat crossing
    const bt = el('g', {}, g); el('path', { d: 'M-130,0 q130,40 260,0 l-30,30 h-200z', fill: pk(L, '#7a4a32', '#6a3a2c', '#1a1830', '#544a44') }, bt); el('path', { d: 'M-130,0 q130,40 260,0', fill: 'none', stroke: '#f2c14e', 'stroke-width': 5 }, bt);
    el('path', { d: 'M80,10 V-70', stroke: '#5a4334', 'stroke-width': 6 }, bt); el('circle', { cx: 80, cy: -82, r: 13, fill: '#5a3d2b' }, bt); el('path', { d: 'M66,-66 h28 l6,60 h-40z', fill: '#f4efe6' }, bt); el('path', { d: 'M96,-50 L150,40', stroke: '#8a6a4a', 'stroke-width': 5 }, bt);
    // diyas (marigolds by day) floating down
    const gf = lit ? radial('#ffd98a', .55, .3) : null, rd = rnd(94), fl = [];
    for (let i = 0; i < 12; i++) { const d = el('g', {}, g), o = { d, x: rd() * W, y: 640 + rd() * 140, sp: 8 + rd() * 8, ph: rd() * 6 };
      if (lit) { el('ellipse', { cx: 0, cy: 2, rx: 13, ry: 5, fill: '#8a4a2a' }, d); o.f = flame(d, 0, 0, .8, gf); } else el('circle', { cx: 0, cy: 0, r: 7, fill: i % 2 ? '#f08a2d' : '#f2c14e' }, d); fl.push(o); }
    // our bank: two stone steps, a row of diyas, a pandit's umbrella, a small shrine
    const sn = pk(L, '#dccaa8', '#dcae84', '#77705f', '#aaa49a');
    el('rect', { x: 0, y: 800, width: W, height: 62, fill: shade(sn, .84) }, g); el('rect', { x: 0, y: 800, width: W, height: 14, fill: sn }, g); el('rect', { x: 0, y: 830, width: W, height: 12, fill: sn }, g);
    const row = []; if (lit) for (let i = 0; i < 15; i++) { const dx = 60 + i * 128; el('ellipse', { cx: dx, cy: 800, rx: 14, ry: 5, fill: '#8a4a2a' }, g); row.push(flame(g, dx, 798, .9, gf)); }
    el('rect', { x: 1752, y: 590, width: 10, height: 214, fill: '#8a6a4a' }, g); el('path', { d: 'M1604,600 q154,-90 306,0z', fill: '#d9b77a' }, g); for (let i = 0; i < 6; i++) el('path', { d: `M1757,556 L${1620 + i * 55},600`, stroke: '#a8854f', 'stroke-width': 3 }, g);
    el('rect', { x: 1680, y: 770, width: 160, height: 32, rx: 4, fill: '#8a5a3c' }, g);
    el('rect', { x: 96, y: 640, width: 130, height: 162, fill: pk(L, '#e2574c', '#d04f44', '#7a3a44', '#b0564e') }, g); el('path', { d: 'M84,640 h154 l-30,-40 h-94z', fill: pk(L, '#c9463c', '#b84038', '#662f3a', '#994a44') }, g); el('path', { d: 'M126,802 v-90 q35,-40 70,0 v90z', fill: lit ? '#ffc86a' : '#5a2a22' }, g);
    el('rect', { x: 158, y: 500, width: 5, height: 102, fill: '#5a4334' }, g); flags.push(el('path', { fill: '#f08a2d' }, g));
    floorBand(g, [sn, shade(sn, .86)], '#5a4a3a', .18);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    const FX = TW.map(([a, b]) => [a + 2, HZ - b - 60]).concat([[163, 504]]);
    R.update = t => { up(t); gl(t); sh(t); rain(t);
      flags.forEach((f, i) => { const [x, y] = FX[i], w = Math.sin(t * 4 + i) * 6, s = i === 4 ? 1.5 : 1; f.setAttribute('d', `M${x},${y} q${18 * s},${f1(-8 + w)} ${40 * s},${f1(10 + w)} q${-20 * s},${f1(2 - w)} ${-40 * s},${16 * s}z`); });
      bt.setAttribute('transform', `translate(${f1(((420 + t * 9) % (W + 500)) - 250)},${f1(672 + Math.sin(t * 1.3) * 3)}) scale(.85)`);
      fl.forEach(o => { o.d.setAttribute('transform', `translate(${f1(((o.x + t * o.sp) % (W + 80)) - 40)},${f1(o.y + Math.sin(t * 1.5 + o.ph) * 2)})`); if (o.f) o.f.setAttribute('opacity', f2(.75 + .25 * Math.sin(t * 9 + o.ph))); });
      row.forEach((f, i) => f.setAttribute('opacity', f2(.75 + .25 * Math.sin(t * 8 + i * 2.3)))); };
    return R; } });

// ---------- village: mud houses with thatch, a hand pump, a big tree with a platform round it ----------
Story.place({ key: 'village', name: 'Village', words: ['village', 'gaon', 'gaanv', 'gaav', 'gao', 'pind', 'chaupal', 'गाँव', 'गांव', 'चौपाल'], glow: '#d9a05f', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L === 'night' || L === 'evening'; const up = sky(g, 0, 0, W, 660, L, 101);
    // far fields and a line of trees
    const fa = ridgeFn(610, 14, 102); ridge(g, fa, pk(L, '#a9cf8a', '#c9a86a', '#1f3a3a', '#7f9a80'), 720);
    for (let i = 0; i < 11; i++) { const x = 560 + i * 86 + (i % 3) * 22; el('circle', { cx: x, cy: f1(fa(x) - 14), r: 30 + (i % 4) * 9, fill: pk(L, '#6fae6a', '#8a9458', '#17382c', '#5f8a6a'), opacity: .9 }, g); }
    const earth = pk(L, ['#dcbd8e', '#cba97a'], ['#dcae80', '#c9966a'], ['#8a7a66', '#766856'], ['#b3a188', '#a08e76']);
    el('rect', { x: 0, y: 690, width: W, height: 172, fill: grad([shade(earth[0], .93), earth[0]]) }, g);
    // a second house, further back
    const mud = dim(L, '#cf9762'), mud2 = dim(L, '#dba873'), straw = dim(L, '#d9b25a');
    el('rect', { x: 840, y: 590, width: 300, height: 150, fill: mud2 }, g); el('rect', { x: 840, y: 706, width: 300, height: 34, fill: shade(mud2, .78) }, g);
    el('path', { d: 'M806,600 L990,500 L1174,600z', fill: straw }, g); el('path', { d: 'M850,584 L990,508 M910,592 L990,520 M1130,584 L990,508 M1070,592 L990,520', stroke: shade(straw, .8), 'stroke-width': 4, fill: 'none' }, g);
    el('rect', { x: 960, y: 640, width: 60, height: 100, fill: '#5a3d2b' }, g); el('rect', { x: 1060, y: 640, width: 44, height: 40, fill: lit ? '#ffd98a' : '#5a3d2b' }, g);
    el('path', { d: 'M1196,740 q70,-150 140,0z', fill: dim(L, '#e3c463') }, g); el('path', { d: 'M1230,720 q36,-80 72,0', fill: 'none', stroke: shade(straw, .8), 'stroke-width': 4 }, g);
    // the near house on the left
    el('rect', { x: 60, y: 500, width: 520, height: 362, fill: mud }, g); el('rect', { x: 60, y: 780, width: 520, height: 82, fill: shade(mud, .72) }, g);
    let dots = ''; for (let i = 0; i < 17; i++) dots += `M${76 + i * 31},770 l10,-12 l10,12z`; el('path', { d: dots, fill: '#f4efe6', opacity: .85 }, g);
    el('path', { d: 'M14,524 L320,318 L626,524z', fill: straw }, g);
    el('path', { d: 'M70,504 L320,336 M150,510 L320,352 M230,514 L320,372 M570,504 L320,336 M490,510 L320,352 M410,514 L320,372', stroke: shade(straw, .8), 'stroke-width': 5, fill: 'none' }, g); el('path', { d: 'M14,524 h612', stroke: shade(straw, .7), 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
    el('rect', { x: 250, y: 610, width: 130, height: 252, rx: 4, fill: '#6a4a36' }, g); el('path', { d: 'M315,610 v252', stroke: '#4a3226', 'stroke-width': 5 }, g); el('rect', { x: 238, y: 596, width: 154, height: 18, rx: 4, fill: '#4a3226' }, g);
    el('rect', { x: 440, y: 620, width: 96, height: 84, rx: 4, fill: lit ? '#ffd98a' : '#5a3d2b' }, g); el('path', { d: 'M488,620 v84 M440,662 h96', stroke: '#6a4a36', 'stroke-width': 6 }, g);
    for (let i = 0; i < 9; i++) el('circle', { cx: 104 + (i % 3) * 46 + (Math.floor(i / 3) % 2) * 20, cy: 640 + Math.floor(i / 3) * 44, r: 19, fill: shade(mud, .68) }, g);
    lampGlow(g, 412, 560, 230, lit); el('path', { d: 'M412,524 v22', stroke: '#23262f', 'stroke-width': 4 }, g); el('rect', { x: 398, y: 546, width: 28, height: 36, rx: 8, fill: lit ? '#fff1c4' : '#d9dde6' }, g); el('rect', { x: 394, y: 540, width: 36, height: 8, rx: 3, fill: '#23262f' }, g);
    const smoke = [0, 1, 2].map(() => el('ellipse', { fill: '#fff' }, g));
    // a tulsi plant on its little pedestal
    for (const [a, l] of [[-26, 60], [-8, 84], [10, 76], [28, 56]]) el('path', { d: `M700,790 q${a * .5},${-l * .6} ${a},${-l}`, stroke: '#3f8f5a', 'stroke-width': 11, 'stroke-linecap': 'round', fill: 'none' }, g);
    el('rect', { x: 664, y: 786, width: 72, height: 76, fill: dim(L, '#e2a04c') }, g); el('rect', { x: 656, y: 778, width: 88, height: 14, rx: 4, fill: dim(L, '#c9643f') }, g); el('path', { d: 'M676,812 h48 M676,836 h48', stroke: '#f4efe6', 'stroke-width': 5 }, g);
    const dg = lit ? radial('#ffd98a', .55, .3) : null, diya = lit ? flame(g, 700, 778, .8, dg) : null;
    // the hand pump, a pot under it
    el('rect', { x: 1172, y: 846, width: 130, height: 16, rx: 4, fill: '#a8a29a' }, g); el('rect', { x: 1222, y: 716, width: 20, height: 132, fill: '#3f6f8f' }, g); el('rect', { x: 1212, y: 690, width: 40, height: 36, rx: 6, fill: '#356080' }, g);
    el('path', { d: 'M1242,740 h44 v16', fill: 'none', stroke: '#3f6f8f', 'stroke-width': 12 }, g); el('path', { d: 'M1232,694 L1140,720', stroke: '#2a4f6a', 'stroke-width': 10, 'stroke-linecap': 'round' }, g); el('circle', { cx: 1232, cy: 694, r: 9, fill: '#23262f' }, g);
    el('path', { d: 'M1258,846 q-18,-44 28,-50 q46,6 28,50z', fill: dim(L, '#c9643f') }, g); el('ellipse', { cx: 1286, cy: 796, rx: 17, ry: 5, fill: '#8a3f28' }, g);
    // the big tree and its platform
    const lc = leafC(L); el('path', { d: 'M1590,800 q30,-190 -10,-380 h130 q-36,190 -8,380z', fill: '#6a4a36' }, g); el('path', { d: 'M1620,470 q-80,-60 -150,-70 M1680,470 q70,-70 150,-80', stroke: '#6a4a36', 'stroke-width': 34, 'stroke-linecap': 'round', fill: 'none' }, g);
    const crown = el('g', {}, g); for (const [cx, cy, rr, c] of [[1640, 250, 210, 0], [1440, 330, 150, 1], [1850, 320, 160, 1], [1540, 170, 150, 1], [1760, 160, 160, 0], [1330, 420, 90, 0], [1930, 440, 100, 0]]) el('circle', { cx, cy, r: rr, fill: lc[c] }, crown);
    el('path', { d: 'M1594,640 q52,16 104,0 v26 q-52,16 -104,0z', fill: '#e2574c' }, g);
    el('rect', { x: 1430, y: 796, width: 430, height: 66, rx: 10, fill: dim(L, '#d9cdb8') }, g); el('ellipse', { cx: 1645, cy: 798, rx: 215, ry: 16, fill: dim(L, '#eee4d0') }, g); el('rect', { x: 1430, y: 838, width: 430, height: 10, fill: '#c9643f', opacity: .8 }, g);
    ground(g, earth);
    specks(g, 103, 24, [shade(earth[1], .85), shade(earth[0], 1.08)], .5, 1.3);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); rain(t); crown.setAttribute('transform', `rotate(${f2(Math.sin(t * .8) * .8)} 1650 440)`);
      smoke.forEach((s, i) => { const f = (t * .12 + i / 3) % 1; set(s, { cx: f1(990 + f * 70 + Math.sin(t * .6 + i * 2) * 10), cy: f1(498 - f * 170), rx: f1(16 + f * 34), ry: f1(11 + f * 20), opacity: f2((1 - f) * .4) }); });
      if (diya) diya.setAttribute('opacity', f2(.75 + .25 * Math.sin(t * 9))); };
    return R; } });

// ---------- fields: mustard and wheat to the horizon, a scarecrow, a tubewell hut ----------
Story.place({ key: 'fields', name: 'Fields', words: ['fields', 'field', 'farm', 'khet', 'kheton', 'khalihan', 'sarson', 'खेत', 'खेतों', 'खलिहान'], glow: '#c9c24f', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L === 'night' || L === 'evening', HZ = 566; const up = sky(g, 0, 0, W, HZ + 20, L, 111);
    const fly = L === 'night' ? () => {} : birds(g, 4, 130, 112);
    // strips of crop running away to one point
    const tone = c => pk(L, c, shade(c, .96), shade(c, .5), shade(c, .8)), crops = ['#f2cf4a', '#7fbf5a', '#a8d46a', '#f0c63e', '#5fa84f', '#b98a5e'];
    el('rect', { x: 0, y: HZ - 10, width: W, height: 310, fill: tone('#8fc46a') }, g);
    for (let i = 0; i < 12; i++) { const a = 960 + (i - 6) * 340, c = tone(crops[(i * 5 + 1) % 6]); el('path', { d: `M960,${HZ - 22} L${a},${FLOOR} L${a + 342},${FLOOR}Z`, fill: c }, g);
      el('path', { d: `M960,${HZ - 22} L${a + 85},${FLOOR} M960,${HZ - 22} L${a + 170},${FLOOR} M960,${HZ - 22} L${a + 255},${FLOOR}`, stroke: shade(c, .82), 'stroke-width': 5, opacity: .45, fill: 'none' }, g); }
    // the far edge: trees and a haze
    const fa = ridgeFn(HZ - 8, 7, 113, .5); ridge(g, fa, pk(L, '#5f9a62', '#7a8a50', '#14302a', '#4f7a5c'), HZ + 16, 1, 24);
    for (let i = 0; i < 12; i++) { const x = 40 + i * 168 + (i % 3) * 30; el('circle', { cx: x, cy: HZ - 16 - (i % 2) * 8, r: 22 + (i % 4) * 7, fill: pk(L, '#4f8a56', '#6a7a48', '#102a22', '#44705a') }, g); }
    el('rect', { x: 0, y: HZ + 12, width: W, height: 60, fill: grad(['#ffffff', '#ffffff00']), opacity: pk(L, .3, .25, .06, .3) }, g);
    // the tubewell hut and its tank, a tree and a pole behind it
    const lc = leafC(L), tr = tree(g, 96, 806, .78, lc[0], lc[1]);
    el('rect', { x: 452, y: 470, width: 12, height: 330, fill: '#6a5a4a' }, g); el('rect', { x: 420, y: 486, width: 76, height: 8, fill: '#6a5a4a' }, g); el('path', { d: 'M424,490 Q200,540 -20,470 M492,490 Q240,560 -20,500', stroke: '#3a3a3a', 'stroke-width': 2, fill: 'none', opacity: .7 }, g);
    const br = dim(L, '#c9785a'); el('rect', { x: 150, y: 590, width: 250, height: 216, fill: br }, g); el('rect', { x: 136, y: 574, width: 278, height: 22, fill: dim(L, '#d9d2c4') }, g);
    let bk = ''; for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if ((i * 3 + j * 5) % 4 === 0) bk += `M${160 + i * 48 + (j % 2) * 20},${612 + j * 28}h30`; el('path', { d: bk, stroke: shade(br, .8), 'stroke-width': 8, opacity: .6 }, g);
    el('rect', { x: 196, y: 664, width: 84, height: 142, fill: dim(L, '#3f6f8f') }, g); el('rect', { x: 316, y: 640, width: 56, height: 46, fill: lit ? '#ffd98a' : '#5a3d2b' }, g);
    lampGlow(g, 238, 632, 190, lit); el('circle', { cx: 238, cy: 636, r: 12, fill: lit ? '#fff1c4' : '#d9dde6' }, g);
    el('rect', { x: 400, y: 744, width: 200, height: 62, rx: 6, fill: dim(L, '#b9b2a4') }, g); el('rect', { x: 394, y: 738, width: 212, height: 14, rx: 5, fill: dim(L, '#d9d2c4') }, g); el('rect', { x: 408, y: 750, width: 184, height: 8, fill: '#6fc5e6', opacity: .8 }, g);
    el('path', { d: 'M400,700 h62', stroke: '#3a3f55', 'stroke-width': 20 }, g); const jet = el('path', { fill: 'none', stroke: '#bfe9f7', 'stroke-width': 16, 'stroke-linecap': 'round', opacity: .9 }, g), splash = [0, 1].map(() => el('ellipse', { cy: 752, fill: 'none', stroke: '#fff', 'stroke-width': 3 }, g));
    // the scarecrow
    const sc = el('g', {}, g); el('rect', { x: -6, y: -300, width: 12, height: 300, fill: '#8a6a4a' }, sc); el('rect', { x: -120, y: -224, width: 240, height: 10, rx: 4, fill: '#8a6a4a' }, sc);
    el('path', { d: 'M-104,-236 h208 v40 h-56 v104 h-96 v-104 h-56z', fill: '#e2574c' }, sc); el('path', { d: 'M-48,-150 h96 M-48,-118 h96 M0,-236 v144', stroke: '#b8463c', 'stroke-width': 4 }, sc);
    for (const sx of [-1, 1]) el('path', { d: `M${sx * 104},-232 l${sx * 26},-8 M${sx * 104},-218 l${sx * 28},2 M${sx * 104},-204 l${sx * 24},12`, stroke: '#e3c463', 'stroke-width': 5, 'stroke-linecap': 'round' }, sc);
    el('circle', { cx: 0, cy: -276, r: 42, fill: '#c9643f' }, sc); el('path', { d: 'M-52,-300 q52,-56 104,0z', fill: '#e3c463' }, sc); el('rect', { x: -64, y: -304, width: 128, height: 10, rx: 5, fill: '#cfae52' }, sc);
    el('circle', { cx: -15, cy: -280, r: 5, fill: '#23262f' }, sc); el('circle', { cx: 15, cy: -280, r: 5, fill: '#23262f' }, sc); el('path', { d: 'M-16,-260 q16,12 32,0', fill: 'none', stroke: '#23262f', 'stroke-width': 4, 'stroke-linecap': 'round' }, sc);
    // the nearest crop, just behind the path
    const wheat = [], rw = rnd(114), wc = tone('#e3c463');
    for (let k = 0; k < 6; k++) { const wg = el('g', {}, g); let st = '', ear = ''; for (let i = 0; i < 30; i++) { const x = k * 320 + rw() * 320, h = 44 + rw() * 40, b = (rw() - .5) * 16; st += `M${f1(x)},862 l${f1(b)},${f1(-h)}`; ear += `M${f1(x + b)},${f1(862 - h)} l${f1(b * .4)},-20`; }
      el('path', { d: st, stroke: shade(wc, .84), 'stroke-width': 4, fill: 'none' }, wg); el('path', { d: ear, stroke: wc, 'stroke-width': 10, 'stroke-linecap': 'round', fill: 'none' }, wg); wheat.push(wg); }
    const earth = pk(L, ['#cdae80', '#bb9a6c'], ['#cf9f74', '#bb8a60'], ['#7a6c5a', '#695c4c'], ['#a8977e', '#96856e']);
    ground(g, earth, .06);
    specks(g, 115, 20, [shade(earth[1], .85), tone('#7fbf5a')], .5, 1.3);
    el('path', { d: `M0,930 Q480,914 960,932 T${W},926 M0,1010 Q480,1030 960,1006 T${W},1016`, stroke: shade(earth[1], .8), 'stroke-width': 7, opacity: .4, fill: 'none' }, g);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); fly(t); rain(t); sway(tr, t, 1); sc.setAttribute('transform', `translate(1700,852) rotate(${f2(Math.sin(t * 1.3) * 1.6)})`);
      wheat.forEach((w, i) => w.setAttribute('transform', `translate(0,862) skewX(${f2(Math.sin(t * 1.4 + i * .8) * 5)}) translate(0,-862)`));
      const j = Math.sin(t * 9) * 3; jet.setAttribute('d', `M462,700 q${f1(40 + j)},2 ${f1(52 + j)},50`); splash.forEach((s, i) => { const f = (t * 1.2 + i * .5) % 1; set(s, { cx: f1(514 + j), rx: f1(6 + f * 34), ry: f1(2 + f * 5), opacity: f2((1 - f) * .8) }); }); };
    return R; } });

// ---------- temple: the front of a mandir, steps, a bell, saffron flags, diyas at night ----------
Story.place({ key: 'temple', name: 'Temple', words: ['temple', 'mandir', 'mandir ke bahar', 'devalaya', 'मंदिर', 'मन्दिर'], glow: '#f2a23a', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L === 'night' || L === 'evening'; const up = sky(g, 0, 0, W, 780, L, 121);
    const lc = leafC(L), t1 = tree(g, 110, 800, 1.2, lc[0], lc[1]), t2 = tree(g, 1830, 800, 1.3, lc[0], lc[1]);
    const st = dim(L, '#f2dfb8'), st2 = dim(L, '#e8cf9f'), tc = dim(L, '#c9643f'), flags = [];
    // the two small shrines at the sides
    for (const cx of [420, 1500]) { shikhara(g, cx, 470, 120, 250, st2, 4); el('rect', { x: cx - 2, y: 150, width: 4, height: 62, fill: '#5a4334' }, g); flags.push(el('path', { fill: '#f08a2d' }, g));
      el('rect', { x: cx - 170, y: 470, width: 340, height: 292, fill: st2 }, g); el('rect', { x: cx - 186, y: 452, width: 372, height: 26, rx: 4, fill: tc }, g);
      el('path', { d: `M${cx - 62},762 v-150 q62,-76 124,0 v150z`, fill: shade(st2, .84) }, g); }
    // the main hall and its tower
    shikhara(g, 960, 372, 210, 260, st, 5); el('rect', { x: 958, y: 46, width: 5, height: 52, fill: '#5a4334' }, g); flags.push(el('path', { fill: '#f08a2d' }, g));
    el('rect', { x: 640, y: 372, width: 640, height: 390, fill: st }, g); el('rect', { x: 612, y: 348, width: 696, height: 34, rx: 6, fill: tc }, g); el('rect', { x: 628, y: 382, width: 664, height: 12, fill: shade(tc, .78) }, g);
    // the door: dark inside, a lamp's warm light
    el('path', { d: 'M838,762 V540 q122,-150 244,0 V762z', fill: '#5a2a26' }, g); el('path', { d: 'M838,762 V540 q122,-150 244,0 V762z', fill: radial('#ffb347', lit ? .95 : .7, .45) }, g);
    el('path', { d: 'M826,762 V536 q134,-166 268,0 V762', fill: 'none', stroke: tc, 'stroke-width': 14 }, g);
    for (const px of [700, 778, 1142, 1220]) { el('rect', { x: px - 20, y: 420, width: 40, height: 342, fill: shade(st, 1.04) }, g); el('rect', { x: px - 28, y: 410, width: 56, height: 18, rx: 4, fill: tc }, g); el('rect', { x: px - 28, y: 742, width: 56, height: 20, rx: 4, fill: shade(st, .86) }, g); }
    // marigold strings under the eave, and the bell
    for (let i = 0; i < 8; i++) el('path', { d: `M${640 + i * 80},396 q40,${44 + (i % 2) * 10} 80,0`, fill: 'none', stroke: i % 2 ? '#f2c14e' : '#f08a2d', 'stroke-width': 11, 'stroke-linecap': 'round' }, g);
    const bell = el('g', {}, g); el('path', { d: 'M0,0 v44', stroke: '#8a6a2a', 'stroke-width': 5 }, bell); el('path', { d: 'M-30,98 q4,-56 30,-56 q26,0 30,56z', fill: '#e3b43a' }, bell); el('rect', { x: -36, y: 94, width: 72, height: 10, rx: 5, fill: '#c9962a' }, bell); el('circle', { cx: 0, cy: 110, r: 8, fill: '#8a6a2a' }, bell);
    const eave = bulbs(g, 612, 350, 1308, 350, 26, 0, ['#ffd98a', '#ff8fa3', '#ffd98a', '#b7e0c2'], 7);
    if (lit) for (const lx of [700, 960, 1220]) el('circle', { cx: lx, cy: 372, r: 150, fill: radial('#ffd98a', L === 'night' ? .4 : .22, .25) }, g);
    // the plinth and its steps
    el('rect', { x: 0, y: 762, width: W, height: 100, fill: dim(L, '#d9c7a4') }, g); for (const sy of [762, 795, 828]) { el('rect', { x: 0, y: sy, width: W, height: 12, fill: dim(L, '#eadbbb') }, g); el('rect', { x: 0, y: sy + 29, width: W, height: 4, fill: '#000', opacity: .1 }, g); }
    const dg = lit ? radial('#ffd98a', .55, .3) : null, row = [];
    if (lit) for (let i = 0; i < 16; i++) { const dx = 50 + i * 121; el('ellipse', { cx: dx, cy: 795, rx: 14, ry: 5, fill: '#8a4a2a' }, g); row.push(flame(g, dx, 793, .9, dg)); }
    for (const ux of [250, 1670]) { el('path', { d: `M${ux - 40},762 l10,-60 h60 l10,60z`, fill: tc }, g); for (const [a, l] of [[-24, 50], [-8, 70], [10, 64], [26, 46]]) el('path', { d: `M${ux},704 q${a * .5},${-l * .6} ${a},${-l}`, stroke: '#3f8f5a', 'stroke-width': 10, 'stroke-linecap': 'round', fill: 'none' }, g); }
    floorBand(g, pk(L, ['#e6d6b6', '#d0be9a'], ['#e3c39c', '#cfab84'], ['#857c68', '#716956'], ['#b3aa98', '#9f9684']), '#7a6a4a', .2);
    // a rangoli on the ground
    const rg = el('g', { transform: 'translate(960,972) scale(1,.26)', opacity: .8 }, g); el('circle', { r: 150, fill: '#e2574c' }, rg); el('circle', { r: 118, fill: '#f2c14e' }, rg); for (let i = 0; i < 8; i++) el('ellipse', { rx: 26, ry: 70, cy: -60, fill: i % 2 ? '#f4efe6' : '#3f8f7a', transform: `rotate(${i * 45})` }, rg); el('circle', { r: 30, fill: '#e2574c' }, rg);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    const FX = [[422, 154], [1502, 154], [963, 50]];
    R.update = t => { up(t); rain(t); sway(t1, t, 0); sway(t2, t, 2); flags.forEach((f, i) => f.setAttribute('d', pennantD(FX[i][0], FX[i][1], t, i, i === 2 ? 1.6 : 1.2)));
      bell.setAttribute('transform', `translate(960,446) rotate(${f2(Math.sin(t * 1.6) * 5)})`); twinkle(eave, t, lit, 2.4); row.forEach((f, i) => f.setAttribute('opacity', f2(.75 + .25 * Math.sin(t * 8 + i * 2.3)))); };
    return R; } });

// ---------- railway platform: a train standing at the platform, the yellow name board, a clock, a bench by the waiting-room wall ----------
Story.place({ key: 'platform', name: 'Railway station', words: ['railway station', 'station', 'railway platform', 'platform', 'train station', 'rail station', 'रेलवे स्टेशन', 'स्टेशन', 'प्लेटफ़ॉर्म', 'प्लेटफॉर्म'], glow: '#5f86c9', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L !== 'day', dark = L === 'night'; const up = sky(g, 0, 0, W, 330, L, 131);
    // masts and wires above the train
    el('path', { d: 'M0,196 Q480,216 960,196 T1920,196 M0,168 H1920', stroke: '#3a3f55', 'stroke-width': 3, fill: 'none', opacity: .7 }, g); for (const mx of [620, 1500]) el('rect', { x: mx, y: 130, width: 12, height: 130, fill: '#4a4f66' }, g);
    // the coach: roof, blue body, a lighter band with the windows, a yellow line
    const body = dim(L, '#3565a8'), band = dim(L, '#5f8fd0');
    el('rect', { x: -20, y: 236, width: W + 40, height: 40, rx: 18, fill: dim(L, '#8f97a8') }, g); el('rect', { x: -20, y: 262, width: W + 40, height: 544, fill: body }, g);
    el('rect', { x: -20, y: 386, width: W + 40, height: 170, fill: band }, g); el('rect', { x: -20, y: 590, width: W + 40, height: 12, fill: '#f2c14e' }, g); el('rect', { x: -20, y: 760, width: W + 40, height: 46, fill: shade(body, .8) }, g);
    const glass = dark ? '#ffd98a' : pk(L, '#bcd8ea', '#f6d7a8', '#ffd98a', '#a9bac8');
    for (let i = 0; i < 5; i++) { const wx = 470 + i * 226; el('rect', { x: wx, y: 406, width: 170, height: 122, rx: 16, fill: shade(body, .7) }, g); el('rect', { x: wx + 8, y: 414, width: 154, height: 106, rx: 10, fill: glass, opacity: dark ? .95 : .85 }, g);
      el('path', { d: `M${wx + 8},450 h154 M${wx + 8},486 h154`, stroke: shade(body, .7), 'stroke-width': 4, opacity: .5 }, g); }
    // the coach door, its number, the board with the train's name
    el('rect', { x: 1610, y: 300, width: 150, height: 506, rx: 8, fill: shade(body, .62) }, g); el('rect', { x: 1634, y: 400, width: 102, height: 110, rx: 8, fill: glass, opacity: .8 }, g); for (const hx of [1596, 1774]) el('rect', { x: hx - 5, y: 420, width: 10, height: 240, rx: 5, fill: '#f2c14e' }, g);
    el('rect', { x: 1800, y: 316, width: 96, height: 52, rx: 6, fill: '#f4efe6' }, g); txt(g, 1848, 356, 'S4', { 'text-anchor': 'middle', 'font-size': 38, fill: '#23262f' });
    el('rect', { x: 800, y: 300, width: 420, height: 56, rx: 6, fill: '#f4efe6' }, g); txt(g, 1010, 341, 'PREM NAGAR EXPRESS', { 'text-anchor': 'middle', 'font-size': 30, fill: '#b8322a', 'letter-spacing': 2 });
    // the waiting-room wall on the left: cream over maroon, a door, the clock on its bracket, a bench against it
    const cream = dim(L, '#f0dfba'), maroon = dim(L, '#8f3b34');
    el('rect', { x: 0, y: 110, width: 420, height: 752, fill: cream }, g); el('rect', { x: 0, y: 640, width: 420, height: 222, fill: maroon }, g); el('rect', { x: 410, y: 110, width: 14, height: 752, fill: shade(cream, .8) }, g);
    el('rect', { x: 40, y: 330, width: 170, height: 532, fill: '#5a3d2b' }, g); el('rect', { x: 56, y: 350, width: 138, height: 200, rx: 6, fill: lit ? '#ffd98a' : '#cfe6f5', opacity: .8 }, g);
    el('rect', { x: 30, y: 254, width: 200, height: 54, rx: 6, fill: '#2f4f8f' }, g); txt(g, 130, 291, 'WAITING ROOM', { 'text-anchor': 'middle', 'font-size': 22, fill: '#f4efe6', 'letter-spacing': 1 });
    for (let i = 0; i < 3; i++) el('rect', { x: 236, y: 716 + i * 34, width: 180, height: 22, rx: 8, fill: '#b98a5e' }, g); el('rect', { x: 226, y: 812, width: 200, height: 20, rx: 8, fill: '#a87a50' }, g); for (const bx of [240, 398]) el('rect', { x: bx, y: 716, width: 12, height: 146, fill: '#23262f' }, g);
    // the roof over the platform, with its wooden frill
    el('rect', { x: 0, y: 0, width: W, height: 96, fill: '#4a5a66' }, g); for (let i = 0; i < 24; i++) el('path', { d: `M${i * 80 + 40},0 v96`, stroke: '#000', 'stroke-width': 3, opacity: .12 }, g);
    let fr = 'M0,96'; for (let i = 0; i < 48; i++) fr += ` l20,30 l20,-30`; el('path', { d: fr + 'z', fill: '#e9dcc3' }, g); el('rect', { x: 0, y: 90, width: W, height: 12, fill: '#3a4a56' }, g);
    for (const cx of [436, 1890]) { el('rect', { x: cx - 13, y: 100, width: 26, height: 762, fill: '#3f5f58' }, g); el('path', { d: `M${cx - 13},160 q-50,-10 -64,-58 h64z M${cx + 13},160 q50,-10 64,-58 h-64z`, fill: '#3f5f58' }, g); }
    lampGlow(g, 1180, 150, 320, lit); el('path', { d: 'M1180,100 v36', stroke: '#23262f', 'stroke-width': 4 }, g); el('rect', { x: 1110, y: 136, width: 140, height: 22, rx: 8, fill: lit ? '#fff1c4' : '#e3e7ee' }, g);
    el('path', { d: 'M700,100 v38 M900,100 v38', stroke: '#23262f', 'stroke-width': 5 }, g); el('rect', { x: 650, y: 136, width: 300, height: 70, rx: 8, fill: '#2f4f8f' }, g); txt(g, 800, 186, 'PLATFORM 1', { 'text-anchor': 'middle', 'font-size': 38, fill: '#f4efe6', 'letter-spacing': 2 });
    el('path', { d: 'M449,214 h60', stroke: '#23262f', 'stroke-width': 8 }, g); el('circle', { cx: 540, cy: 232, r: 54, fill: '#23262f' }, g); el('circle', { cx: 540, cy: 232, r: 44, fill: lit ? '#fff7dc' : '#f4efe6' }, g);
    const hh = el('path', { stroke: '#23262f', 'stroke-width': 7, 'stroke-linecap': 'round' }, g), mm = el('path', { stroke: '#23262f', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
    // the platform's edge, and the yellow name board on its two posts
    el('rect', { x: 424, y: 800, width: W, height: 62, fill: dim(L, '#a9a39a') }, g); el('rect', { x: 424, y: 800, width: W, height: 10, fill: dim(L, '#e9e4da') }, g);
    for (const px of [1596, 1870]) el('rect', { x: px, y: 560, width: 14, height: 302, fill: '#23262f' }, g);
    el('rect', { x: 1580, y: 600, width: 320, height: 130, rx: 8, fill: '#f2c14e' }, g); el('rect', { x: 1590, y: 610, width: 300, height: 110, rx: 4, fill: 'none', stroke: '#23262f', 'stroke-width': 5 }, g);
    txt(g, 1740, 668, 'PREM NAGAR', { 'text-anchor': 'middle', 'font-size': 40, fill: '#23262f' }); txt(g, 1740, 704, 'JUNCTION', { 'text-anchor': 'middle', 'font-size': 24, fill: '#23262f', 'letter-spacing': 4 });
    floorBand(g, dark ? ['#5a5c6c', '#494b5a'] : ['#bdb8ae', '#a59f95'], '#000', .09);
    el('rect', { x: 0, y: 884, width: W, height: 16, fill: '#f2c14e', opacity: .8 }, g);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); rain(t); const a = t * .1 + 1, b = t * .008 + 5.4; hh.setAttribute('d', `M540,232 l${f1(Math.sin(b) * 22)},${f1(-Math.cos(b) * 22)}`); mm.setAttribute('d', `M540,232 l${f1(Math.sin(a) * 34)},${f1(-Math.cos(a) * 34)}`); };
    return R; } });

// ---------- sabzi market: a row of vegetable stalls, bright heaps, cloth awnings ----------
Story.place({ key: 'market', name: 'Sabzi market', words: ['market', 'sabzi market', 'sabzi mandi', 'mandi', 'vegetable market', 'sabji mandi', 'haat', 'मंडी', 'सब्ज़ी मंडी', 'सब्जी मंडी', 'मार्केट', 'हाट'], glow: '#e58a3c', seat: 'stool',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L !== 'day', dark = L === 'night'; const up = sky(g, 0, 0, W, 340, L, 141);
    // old houses above the stalls, and the market's board
    const r = rnd(142); let x = -20; while (x < W) { const w = 230 + r() * 170, h = 150 + r() * 120, c = pk(L, ['#e6c9a8', '#d9b0a0', '#c9d0c0', '#e3d3a8'], ['#d9a080', '#c98a78', '#c0a890', '#d9b080'], ['#2c2e55', '#30325c', '#282a50', '#33355f'], ['#a8a098', '#9c9690', '#a0a49c', '#aaa494'])[Math.floor(r() * 4)];
      el('rect', { x: f1(x), y: f1(340 - h), width: f1(w), height: f1(h + 80), fill: c }, g); el('rect', { x: f1(x - 6), y: f1(340 - h - 12), width: f1(w + 12), height: 14, fill: shade(c, .8) }, g);
      for (let i = 0; i < Math.floor(w / 110); i++) el('rect', { x: f1(x + 30 + i * 110), y: f1(340 - h + 34), width: 56, height: 74, rx: 4, fill: lit && r() > .4 ? '#ffd98a' : shade(c, .62), opacity: .9 }, g); x += w + 4; }
    el('rect', { x: 700, y: 176, width: 520, height: 96, rx: 10, fill: '#2f6f5e' }, g); el('rect', { x: 700, y: 176, width: 520, height: 96, rx: 10, fill: 'none', stroke: '#f2c14e', 'stroke-width': 6 }, g); txt(g, 960, 244, 'SABZI MANDI', { 'text-anchor': 'middle', 'font-size': 58, fill: '#fff7dc', 'letter-spacing': 5 });
    el('rect', { x: 0, y: 330, width: W, height: 532, fill: dim(L, '#6a5a4a') }, g);
    // four stalls
    const VEG = [['#e2574c', '#c9a070', '#5f3a8a'], ['#f2d14e', '#4f9a3a', '#f08a2d'], ['#f4efe0', '#b0567a', '#a8d46a'], ['#e2574c', '#f08a2d', '#4f9a3a']], CL = ['#e2574c', '#2f6fd6', '#f2c14e', '#3f8f7a'], BK = ['#9fb3c0', '#d2bd92', '#a9c4a6', '#d0aaa4'], bulbsG = [], rv = rnd(143);
    for (let i = 0; i < 4; i++) { const x0 = i * 480, bk = dim(L, BK[i]);
      el('rect', { x: x0 + 14, y: 388, width: 452, height: 400, fill: bk }, g); el('rect', { x: x0 + 14, y: 388, width: 452, height: 90, fill: '#000', opacity: .1 }, g);
      for (const px of [14, 458]) el('rect', { x: x0 + px, y: 330, width: 10, height: 532, fill: '#8a6a4a' }, g);
      // the cloth roof, striped, with a frill
      el('path', { d: `M${x0 + 40},300 h400 l44,96 h-488z`, fill: i % 2 ? '#f4efe6' : CL[i] }, g); let sd = '', fd = '';
      for (let s = 0; s < 6; s++) { sd += `M${x0 + 40 + s * 68},300 h34 l${f1(4 + (s - 2.5) * 3.2)},96 h-41z`; } for (let s = 0; s < 8; s++) fd += `M${x0 - 4 + s * 61},396 q30.5,40 61,0z`;
      el('path', { d: sd, fill: i % 2 ? CL[i] : '#f4efe6', opacity: .85 }, g); el('path', { d: fd, fill: CL[i] }, g);
      // a hanging bulb, bananas, a pair of scales
      el('path', { d: `M${x0 + 240},396 v48`, stroke: '#23262f', 'stroke-width': 3 }, g); if (lit) el('circle', { cx: x0 + 240, cy: 456, r: 170, fill: radial('#ffd98a', dark ? .6 : .4, .22) }, g); bulbsG.push(el('circle', { cx: x0 + 240, cy: 456, r: 13, fill: lit ? '#fff1c4' : '#e3e7ee' }, g));
      if (i % 2 === 0) { el('path', { d: `M${x0 + 96},396 v26`, stroke: '#5a4334', 'stroke-width': 4 }, g); for (let b = 0; b < 5; b++) el('path', { d: `M${x0 + 96},420 q${-30 + b * 15},30 ${-22 + b * 11},64`, stroke: b % 2 ? '#f2d14e' : '#e3bf3a', 'stroke-width': 13, 'stroke-linecap': 'round', fill: 'none' }, g); }
      else { el('path', { d: `M${x0 + 380},396 v30 M${x0 + 330},430 h100 M${x0 + 336},430 l-14,44 M${x0 + 336},430 l14,44 M${x0 + 424},430 l-14,44 M${x0 + 424},430 l14,44`, stroke: '#5a5f70', 'stroke-width': 4, fill: 'none' }, g); el('path', { d: `M${x0 + 314},474 h44 q-22,18 -44,0z M${x0 + 402},474 h44 q-22,18 -44,0z`, fill: '#8f97a8' }, g); }
      // the table, three baskets, the heaps in them
      el('rect', { x: x0 + 6, y: 742, width: 468, height: 120, fill: dim(L, '#a87a50') }, g); el('rect', { x: x0, y: 730, width: 480, height: 18, rx: 5, fill: dim(L, '#c2915f') }, g);
      for (let h = 0; h < 3; h++) { const cx = x0 + 86 + h * 154, c = VEG[i][h];
        for (const [dx, dy] of [[-44, 0], [-22, 0], [0, 0], [22, 0], [44, 0], [-33, -19], [-11, -19], [11, -19], [33, -19], [-22, -38], [0, -38], [22, -38], [-11, -56], [11, -56]]) el('circle', { cx: cx + dx + f1((rv() - .5) * 5), cy: 706 + dy, r: 14, fill: (dx + dy) % 3 ? c : shade(c, .86) }, g);
        el('path', { d: `M${cx - 64},704 h128 l-12,32 h-104z`, fill: dim(L, '#c9a26a') }, g); el('path', { d: `M${cx - 64},704 h128`, stroke: dim(L, '#a8824f'), 'stroke-width': 6, 'stroke-linecap': 'round' }, g); } }
    floorBand(g, dark ? ['#56545c', '#46444c'] : ['#aaa196', '#91887d'], '#000', .1);
    specks(g, 144, 16, ['#5f9a4a', '#a8c46a', '#8a8278'], .45, 1.1);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); rain(t); bulbsG.forEach((b, i) => b.setAttribute('opacity', lit ? f2(.86 + .14 * Math.sin(t * 3 + i * 2.1)) : 1)); };
    return R; } });

// ---------- tea stall: a roadside chai tapri, the kettle on, glasses, a plank bench, one bulb ----------
Story.place({ key: 'teastall', name: 'Tea stall', words: ['tea stall', 'chai stall', 'tapri', 'chai tapri', 'chai ki tapri', 'chai ki dukaan', 'chai ki dukan', 'tea shop', 'chai shop', 'nukkad', 'टपरी', 'चाय की दुकान', 'चाय की टपरी', 'नुक्कड़'], glow: '#e8a04a', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L !== 'day', dark = L === 'night'; const up = sky(g, 0, 0, W, 520, L, 151);
    skyline(g, L, 152, 500, 90, 240, pk(L, '#a9c0d6', '#c98a7c', '#2a2c55', '#7a8799'), .6);
    // the old wall along the road, with two posters
    const wl = dim(L, '#e3cf9c'); el('rect', { x: 0, y: 470, width: W, height: 392, fill: wl }, g); el('rect', { x: 0, y: 456, width: W, height: 20, fill: dim(L, '#b5653f') }, g); el('rect', { x: 0, y: 790, width: W, height: 72, fill: shade(wl, .8) }, g);
    for (const [px, py, pw, ph] of [[60, 560, 300, 90], [1100, 700, 340, 60], [1500, 500, 260, 70]]) el('rect', { x: px, y: py, width: pw, height: ph, rx: 30, fill: shade(wl, .93), opacity: .8 }, g);
    for (const [px, c1, c2] of [[1560, '#f2c14e', '#e2574c'], [1720, '#f6c7d4', '#2f6fd6']]) { el('rect', { x: px, y: 540, width: 130, height: 170, fill: c1, transform: `rotate(${px % 7 - 3} ${px + 65} 625)` }, g); el('circle', { cx: px + 65, cy: 600, r: 34, fill: c2, opacity: .85 }, g); el('rect', { x: px + 20, y: 660, width: 90, height: 12, rx: 6, fill: c2, opacity: .7 }, g); el('rect', { x: px + 34, y: 682, width: 62, height: 9, rx: 4, fill: c2, opacity: .5 }, g); }
    // a tree behind the bench, and the bench
    const lc = leafC(L), tr = tree(g, 330, 858, 1.3, lc[0], lc[1]);
    el('rect', { x: 130, y: 768, width: 450, height: 24, rx: 8, fill: '#b98a5e' }, g); el('rect', { x: 130, y: 788, width: 450, height: 8, fill: '#8a5a3c' }, g); for (const bx of [160, 534]) el('rect', { x: bx, y: 792, width: 18, height: 70, fill: '#6a4a36' }, g);
    // the stall: a tin roof, a painted board, a tarpaulin in front
    const wood = dim(L, '#9a6a44');
    el('rect', { x: 720, y: 330, width: 700, height: 532, fill: wood }, g);
    el('path', { d: 'M690,336 L1450,336 L1420,262 L720,262z', fill: dim(L, '#8f9aa8') }, g); let ribs = ''; for (let i = 1; i < 16; i++) ribs += `M${720 + i * 43.75},262 L${690 + i * 47.5},336`; el('path', { d: ribs, stroke: '#000', 'stroke-width': 3, opacity: .16 }, g);
    el('rect', { x: 790, y: 168, width: 560, height: 96, rx: 6, fill: '#c9463c' }, g); el('rect', { x: 800, y: 178, width: 540, height: 76, rx: 4, fill: 'none', stroke: '#f2c14e', 'stroke-width': 5 }, g); txt(g, 1070, 236, 'RAJU TEA STALL', { 'text-anchor': 'middle', 'font-size': 52, fill: '#fff1c4', 'letter-spacing': 3 });
    // inside: shadow, then the bulb's light
    el('rect', { x: 756, y: 400, width: 628, height: 256, fill: '#5a4030' }, g); if (lit) el('rect', { x: 756, y: 400, width: 628, height: 256, fill: radial('#ffd98a', dark ? .8 : .55, .5) }, g);
    el('path', { d: 'M680,336 h780 l30,60 q-420,26 -840,0z', fill: dim(L, '#2f6fd6') }, g); el('path', { d: 'M650,396 q420,26 840,0 l0,12 q-420,26 -840,0z', fill: dim(L, '#2558ad') }, g);
    // packets on a string, the bulb
    const PK = sagPts(770, 418, 1370, 418, 14, 10); sagLine(g, PK, '#3a2a22', 2); PK.slice(1, -1).forEach(([x, y], i) => { if (i !== 6) el('rect', { x: x - 15, y, width: 30, height: 38, rx: 3, fill: ['#e2574c', '#f2c14e', '#3f8f7a', '#f08a2d', '#8e44ad'][i % 5] }, g); });
    el('path', { d: 'M1115,410 v40', stroke: '#23262f', 'stroke-width': 3 }, g); const bulb = el('circle', { cx: 1115, cy: 462, r: 15, fill: lit ? '#fff7dc' : '#e3e7ee' }, g);
    // the counter: stove and kettle, a rack of glasses, biscuit jars
    el('rect', { x: 706, y: 656, width: 728, height: 206, fill: dim(L, '#3f8f7a') }, g); el('rect', { x: 694, y: 640, width: 752, height: 26, rx: 6, fill: dim(L, '#d9c7a4') }, g);
    el('rect', { x: 880, y: 700, width: 380, height: 120, rx: 10, fill: 'none', stroke: '#f2c14e', 'stroke-width': 5 }, g); txt(g, 1070, 786, 'CHAI', { 'text-anchor': 'middle', 'font-size': 76, fill: '#fff1c4', 'letter-spacing': 8 });
    el('rect', { x: 770, y: 612, width: 150, height: 30, rx: 6, fill: '#3a3f55' }, g); const fl = el('path', { fill: '#5aa9ff' }, g);
    el('path', { d: 'M790,606 q-26,-92 56,-98 q82,6 56,98z', fill: '#c9ccd6' }, g); el('path', { d: 'M896,548 q52,-16 60,26', fill: 'none', stroke: '#c9ccd6', 'stroke-width': 13, 'stroke-linecap': 'round' }, g); el('path', { d: 'M814,512 q32,-52 64,0', fill: 'none', stroke: '#23262f', 'stroke-width': 9 }, g);
    const steam = [0, 1, 2].map(() => el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round' }, g));
    el('path', { d: 'M1030,640 h170 M1030,606 h170 M1030,606 v34 M1200,606 v34 M1115,606 v-26', stroke: '#8f97a8', 'stroke-width': 5, fill: 'none' }, g);
    for (let i = 0; i < 5; i++) { el('path', { d: `M${1042 + i * 31},600 h24 l-3,38 h-18z`, fill: '#dff0f5', opacity: .7 }, g); el('path', { d: `M${1043.5 + i * 31},612 h21 l-2,26 h-17z`, fill: '#b9713a' }, g); }
    for (const [jx, c] of [[1290, '#d9a45a'], [1362, '#f2d9a0']]) { el('rect', { x: jx - 30, y: 566, width: 60, height: 76, rx: 12, fill: '#dff0f5', opacity: .6 }, g); for (let i = 0; i < 4; i++) el('circle', { cx: jx - 12 + (i % 2) * 24, cy: 624 - Math.floor(i / 2) * 24, r: 11, fill: c }, g); el('rect', { x: jx - 34, y: 554, width: 68, height: 16, rx: 6, fill: '#e2574c' }, g); }
    // a gas cylinder and crates of bottles by the wall
    el('rect', { x: 1540, y: 742, width: 84, height: 120, rx: 22, fill: '#c9463c' }, g); el('rect', { x: 1562, y: 720, width: 40, height: 26, rx: 6, fill: '#8f3028' }, g);
    for (const [cy, c] of [[790, '#2f6fd6'], [716, '#e2574c']]) { el('rect', { x: 1670, y: cy, width: 180, height: 70, rx: 6, fill: c }, g); el('path', { d: `M1690,${cy + 24} h140 M1690,${cy + 46} h140`, stroke: '#000', 'stroke-width': 5, opacity: .2 }, g); for (let i = 0; i < 5; i++) el('rect', { x: 1686 + i * 32, y: cy - 14, width: 14, height: 16, rx: 3, fill: '#6a4a36' }, g); }
    floorBand(g, dark ? ['#55535c', '#45434c'] : ['#aba59c', '#928c82'], '#000', .1);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); rain(t); sway(tr, t, 0); bulb.setAttribute('opacity', lit ? f2(.88 + .12 * Math.sin(t * 3)) : 1);
      fl.setAttribute('d', `M790,614 q${f1(8 + 3 * Math.sin(t * 16))},-16 20,0 q${f1(10 + 3 * Math.sin(t * 13))},-20 22,0 q${f1(9 + 3 * Math.sin(t * 17))},-16 20,0 q10,-18 22,0 q9,-14 20,0z`);
      steam.forEach((p, i) => { const f = (t * .5 + i / 3) % 1, x0 = 958 + Math.sin(t + i * 2) * 6; p.setAttribute('d', `M${f1(x0)},${f1(566 - f * 110)} q${f1(11 * Math.sin(t * 2 + i))},-18 0,-36 q${f1(-11 * Math.sin(t * 2 + i))},-16 0,-32`); p.setAttribute('opacity', f2((1 - f) * .55)); }); };
    return R; } });

// ---------- dhaba: a highway dhaba, a charpai, the tandoor, a truck parked far off ----------
Story.place({ key: 'dhaba', name: 'Dhaba', words: ['dhaba', 'highway dhaba', 'dhabe', 'ढाबा', 'ढाबे'], glow: '#e89a3c', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L !== 'day', dark = L === 'night'; const up = sky(g, 0, 0, W, 640, L, 161);
    // far fields, trees, the highway
    const fa = ridgeFn(590, 12, 162); ridge(g, fa, pk(L, '#a9cf8a', '#c9a86a', '#1f3a3a', '#7f9a80'), 700);
    for (let i = 0; i < 5; i++) el('circle', { cx: 30 + i * 118, cy: 580 - (i % 2) * 14, r: 36 + (i % 3) * 10, fill: pk(L, '#6fae6a', '#8a9458', '#17382c', '#5f8a6a') }, g);
    el('rect', { x: 0, y: 640, width: 560, height: 64, fill: dark ? '#2b2d3d' : '#5b5f6e' }, g); for (let i = 0; i < 4; i++) el('rect', { x: 20 + i * 150, y: 668, width: 80, height: 7, fill: '#f4efe6', opacity: .6 }, g);
    const earth = pk(L, ['#d2b386', '#bf9f72'], ['#d6a67a', '#c08f64'], ['#85765f', '#716452'], ['#ad9c82', '#998870']);
    el('rect', { x: 0, y: 704, width: W, height: 158, fill: grad([shade(earth[0], .92), earth[0]]) }, g);
    // the truck
    const tk = el('g', { transform: 'translate(60,668)' }, g); if (dark) el('path', { d: 'M388,-40 l150,-30 v90 l-150,-30z', fill: '#ffd98a', opacity: .3 }, tk);
    el('rect', { x: 0, y: -196, width: 280, height: 170, rx: 6, fill: dim(L, '#2f6fd6') }, tk); el('rect', { x: 0, y: -196, width: 280, height: 22, fill: dim(L, '#f2c14e') }, tk); for (let i = 1; i < 5; i++) el('path', { d: `M${i * 56},-170 v140`, stroke: '#f2c14e', 'stroke-width': 4, opacity: .7 }, tk);
    el('path', { d: 'M20,-110 h240 M20,-70 h240', stroke: '#e2574c', 'stroke-width': 8, opacity: .85 }, tk);
    el('path', { d: 'M288,-26 v-140 q0,-16 16,-16 h52 q14,0 20,14 l22,58 v84z', fill: dim(L, '#f08a2d') }, tk); el('path', { d: 'M306,-162 h46 l20,54 h-66z', fill: dark ? '#ffd98a' : '#cfe6f5', opacity: .9 }, tk); el('rect', { x: -6, y: -30, width: 410, height: 14, fill: '#3a3f55' }, tk);
    el('rect', { x: 286, y: -212, width: 96, height: 32, rx: 6, fill: dim(L, '#e2574c') }, tk); el('circle', { cx: 392, cy: -44, r: 8, fill: lit ? '#fff1c4' : '#e3e7ee' }, tk);
    for (const wx of [60, 130, 340]) { el('circle', { cx: wx, cy: -6, r: 30, fill: '#23262f' }, tk); el('circle', { cx: wx, cy: -6, r: 12, fill: '#8f97a8' }, tk); }
    // the shed: back wall, tin roof, the board
    const wall = dim(L, '#8fd0c2'), wall2 = dim(L, '#3f8f7a');
    el('rect', { x: 560, y: 320, width: 1380, height: 542, fill: wall }, g); el('rect', { x: 560, y: 690, width: 1380, height: 172, fill: wall2 }, g); el('rect', { x: 560, y: 682, width: 1380, height: 10, fill: '#f4efe6', opacity: .7 }, g);
    el('path', { d: 'M500,344 L1940,312 V236 L560,250z', fill: dim(L, '#8f9aa8') }, g); let ribs = ''; for (let i = 1; i < 26; i++) ribs += `M${560 + i * 55},${f1(250 - i * .5)} L${500 + i * 57.6},${f1(344 - i * 1.28)}`; el('path', { d: ribs, stroke: '#000', 'stroke-width': 3, opacity: .15 }, g);
    for (const px of [548, 1884]) el('rect', { x: px, y: 330, width: 22, height: 532, fill: '#8a6a4a' }, g);
    el('rect', { x: 800, y: 86, width: 720, height: 160, rx: 8, fill: '#f2c14e' }, g); el('rect', { x: 812, y: 98, width: 696, height: 136, rx: 4, fill: 'none', stroke: '#c9463c', 'stroke-width': 6 }, g);
    txt(g, 1160, 176, 'APNA DHABA', { 'text-anchor': 'middle', 'font-size': 82, fill: '#c9463c', 'letter-spacing': 5 }); txt(g, 1160, 220, 'PUNJABI KHANA', { 'text-anchor': 'middle', 'font-size': 30, fill: '#2f6f5e', 'letter-spacing': 8 });
    for (const sx of [840, 1480]) el('rect', { x: sx, y: 240, width: 14, height: 30, fill: '#5a4334' }, g);
    const bs = bulbs(g, 520, 352, 1930, 320, 22, 30, ['#ffd98a', '#ff8fa3', '#ffd98a', '#9cc3e6']);
    if (lit) for (const lx of [800, 1220, 1640]) el('circle', { cx: lx, cy: 380, r: 260, fill: radial('#ffd98a', dark ? .45 : .28, .25) }, g);
    // a shelf of steel pots, the menu painted on a board
    el('rect', { x: 690, y: 520, width: 230, height: 14, rx: 5, fill: '#6a4a36' }, g); el('path', { d: 'M712,520 v-66 h76 v66z', fill: '#c9ccd6' }, g); el('rect', { x: 704, y: 446, width: 92, height: 12, rx: 5, fill: '#a9adba' }, g);
    for (let i = 0; i < 3; i++) el('rect', { x: 812 + i * 34, y: 478, width: 26, height: 42, rx: 5, fill: i % 2 ? '#b9bcc8' : '#d7dae2' }, g);
    el('rect', { x: 1020, y: 400, width: 200, height: 230, rx: 8, fill: '#23262f' }, g); el('rect', { x: 1020, y: 400, width: 200, height: 230, rx: 8, fill: 'none', stroke: '#8a5a3c', 'stroke-width': 10 }, g);
    ['ROTI', 'DAL FRY', 'PANEER', 'LASSI'].forEach((s, i) => txt(g, 1120, 458 + i * 46, s, { 'text-anchor': 'middle', 'font-size': 30, fill: i ? '#f4efe6' : '#ffd98a', 'font-weight': 700, 'letter-spacing': 2 }));
    // a charpai against the wall
    for (const cx of [620, 1004]) el('rect', { x: cx, y: 760, width: 18, height: 102, rx: 5, fill: '#6a4a36' }, g);
    el('rect', { x: 606, y: 772, width: 430, height: 34, rx: 8, fill: '#e9dcc3' }, g); let weave = ''; for (let i = 0; i < 20; i++) weave += `M${618 + i * 21},774 l14,30 M${632 + i * 21},774 l-14,30`; el('path', { d: weave, stroke: '#b9a27a', 'stroke-width': 3 }, g);
    el('rect', { x: 600, y: 766, width: 442, height: 10, rx: 5, fill: '#8a5a3c' }, g); el('rect', { x: 600, y: 802, width: 442, height: 10, rx: 5, fill: '#8a5a3c' }, g); el('rect', { x: 622, y: 738, width: 110, height: 34, rx: 17, fill: '#e2574c' }, g);
    // a water drum, the tandoor and its fire, rotis on a table
    el('rect', { x: 1390, y: 716, width: 100, height: 146, rx: 14, fill: dim(L, '#2f6fd6') }, g); el('rect', { x: 1384, y: 708, width: 112, height: 16, rx: 6, fill: dim(L, '#2558ad') }, g); el('rect', { x: 1420, y: 676, width: 40, height: 34, rx: 6, fill: '#c9ccd6' }, g);
    lampGlow(g, 1690, 640, 240, true, '#ff9a4d'); el('path', { d: 'M1590,862 q-34,-120 14,-210 h172 q48,90 14,210z', fill: dim(L, '#c9643f') }, g); el('ellipse', { cx: 1690, cy: 652, rx: 86, ry: 20, fill: '#5a2a1e' }, g); el('ellipse', { cx: 1690, cy: 654, rx: 66, ry: 13, fill: '#ff9a3d' }, g);
    const fire = [0, 1, 2].map(i => el('path', { fill: i === 1 ? '#ffd24d' : '#ff8a2d' }, g)); el('path', { d: 'M1600,760 q90,24 180,0 M1596,810 q94,24 188,0', fill: 'none', stroke: '#000', 'stroke-width': 4, opacity: .12 }, g);
    const smoke = [0, 1, 2].map(() => el('ellipse', { fill: '#fff' }, g));
    el('rect', { x: 1800, y: 740, width: 80, height: 122, fill: '#8a5a3c' }, g); el('rect', { x: 1790, y: 728, width: 100, height: 16, rx: 5, fill: '#a87a50' }, g); for (let i = 0; i < 4; i++) el('ellipse', { cx: 1840, cy: 724 - i * 7, rx: 38, ry: 8, fill: i % 2 ? '#e9cf9a' : '#dcbd80' }, g);
    // an old tyre against the post
    el('circle', { cx: 478, cy: 802, r: 58, fill: 'none', stroke: '#23262f', 'stroke-width': 26 }, g);
    ground(g, earth, .05); specks(g, 163, 22, [shade(earth[1], .85), shade(earth[0], 1.08)], .5, 1.3);
    el('path', { d: `M0,950 Q600,930 1200,952 T${W},944 M0,990 Q600,972 1200,994 T${W},986`, stroke: shade(earth[1], .78), 'stroke-width': 9, opacity: .35, fill: 'none' }, g);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); rain(t); twinkle(bs, t, lit);
      fire.forEach((f, i) => { const x = 1660 + i * 30, h = 34 + 12 * Math.sin(t * 11 + i * 2.1) + (i === 1 ? 14 : 0); f.setAttribute('d', `M${x - 16},654 q${f1(6 * Math.sin(t * 9 + i))},${f1(-h * .6)} 16,${f1(-h)} q${f1(10 + 4 * Math.sin(t * 7 + i))},${f1(h * .5)} 16,${f1(h)}z`); });
      smoke.forEach((s, i) => { const f = (t * .14 + i / 3) % 1; set(s, { cx: f1(1690 + f * 50 + Math.sin(t * .7 + i * 2) * 12), cy: f1(600 - f * 230), rx: f1(18 + f * 40), ry: f1(12 + f * 24), opacity: f2((1 - f) * .3) }); }); };
    return R; } });

// ---------- garden: flower beds, a fountain playing, a rose arch in the hedge ----------
Story.place({ key: 'garden', name: 'Garden', words: ['garden', 'bagh', 'baag', 'bagicha', 'bageecha', 'gulshan', 'phoolon ka bagh', 'बाग़', 'बाग', 'बगीचा', 'बग़ीचा', 'गार्डन'], glow: '#e58fb0', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L !== 'day', dark = L === 'night'; const up = sky(g, 0, 0, W, 640, L, 171);
    const lc = leafC(L), hg = pk(L, '#3f8a55', '#4a8450', '#184a38', '#3c7a54'), hg2 = pk(L, '#4f9a63', '#5a9458', '#1f5a44', '#4a8a62');
    // trees behind the hedge
    for (let i = 0; i < 9; i++) { const x = 60 + i * 230 + (i % 2) * 40; el('circle', { cx: x, cy: 520 - (i % 3) * 34, r: 110 + (i % 2) * 30, fill: shade(lc[i % 2], .86), opacity: .9 }, g); }
    const tr = tree(g, 1800, 858, 1.35, lc[0], lc[1]);
    // the clipped hedge, with a lighter top
    let top = 'M0,862 V610'; for (let i = 0; i < 16; i++) top += ` q60,-34 120,0`; el('path', { d: top + ' V862z', fill: hg }, g);
    let hi = ''; for (let i = 0; i < 16; i++) hi += `M${i * 120 + 14},612 q46,-26 92,0`; el('path', { d: hi, stroke: hg2, 'stroke-width': 12, 'stroke-linecap': 'round', fill: 'none' }, g);
    // the rose arch: a path through it, light beyond
    el('path', { d: 'M196,862 V486 q104,-150 208,0 V862z', fill: grad(pk(L, ['#eaf6c8', '#bfe3a0'], ['#ffe0a8', '#d9c080'], ['#2a3a5a', '#1f3a3a'], ['#b9c9b4', '#8fae94'])) }, g);
    el('path', { d: 'M250,862 Q290,760 300,690 Q310,760 350,862z', fill: pk(L, '#e9dcc0', '#e6caa0', '#5a5a5a', '#b3ac9a') }, g);
    el('path', { d: 'M130,862 V480 Q130,250 300,250 Q470,250 470,480 V862 h-66 V486 q-104,-150 -208,0 V862z', fill: hg2 }, g);
    const rr = rnd(172); for (let i = 0; i < 22; i++) { const a = Math.PI * (1.02 - i / 21 * 1.04), rad = 196 + (rr() - .5) * 44, x = 300 + Math.cos(a) * rad * .87, y = i < 3 || i > 18 ? 560 + rr() * 260 : 462 - Math.sin(a) * rad; el('circle', { cx: f1(i < 3 ? 163 + rr() * 20 : i > 18 ? 437 - rr() * 20 : x), cy: f1(y), r: 12 + (i % 3) * 3, fill: ['#ff8fa3', '#e2574c', '#f6c7d4'][i % 3] }, g); }
    // a lamp
    lampPost(g, 800, 420, lit, '#2f3a44', 280);
    // the fountain
    const stn = dim(L, '#d9d2c4'), wat = pk(L, '#8fd6ee', '#f4c9a0', '#4a5a9a', '#a9bcc8');
    const jets = [0, 1, 2, 3, 4].map(i => el('path', { fill: 'none', stroke: i ? '#dff4fb' : '#ffffff', 'stroke-width': i ? 7 : 9, 'stroke-linecap': 'round', 'stroke-dasharray': '22 12', opacity: pk(L, .9, .85, .6, .8) }, g));
    el('path', { d: 'M1090,790 v-150 h50 v150z', fill: shade(stn, .9) }, g); el('path', { d: 'M1025,628 h180 q-10,44 -90,44 q-80,0 -90,-44z', fill: stn }, g); el('ellipse', { cx: 1115, cy: 628, rx: 90, ry: 13, fill: wat }, g);
    el('path', { d: 'M1103,628 v-52 q12,-16 24,0 v52z', fill: stn }, g); el('circle', { cx: 1115, cy: 566, r: 13, fill: shade(stn, .92) }, g);
    el('path', { d: 'M905,776 h420 l-14,84 h-392z', fill: stn }, g); el('ellipse', { cx: 1115, cy: 776, rx: 210, ry: 22, fill: shade(stn, 1.06) }, g); el('ellipse', { cx: 1115, cy: 778, rx: 190, ry: 16, fill: wat }, g);
    el('path', { d: 'M912,812 h406', stroke: '#000', 'stroke-width': 5, opacity: .1 }, g);
    const rip = [0, 1, 2, 3].map(() => el('ellipse', { cy: 778, fill: 'none', stroke: '#fff', 'stroke-width': 3 }, g));
    // flower beds along the hedge
    const beds = [[440, 880], [1350, 1700], [0, 110]], rf = rnd(173); let stems = '';
    for (const [x0, x1] of beds) { el('path', { d: `M${x0},862 v-30 q${(x1 - x0) / 2},-30 ${x1 - x0},0 v30z`, fill: dim(L, '#7a5a40') }, g);
      for (let x = x0 + 18; x < x1 - 8; x += 26) { const h = 40 + rf() * 46, c = ['#ff8fa3', '#ffd98a', '#e2574c', '#f4efe6', '#c9a5ff', '#f08a2d'][Math.floor(rf() * 6)]; stems += `M${x},846 v${f1(-h)}`; el('circle', { cx: x, cy: f1(846 - h), r: 12, fill: c }, g); } }
    el('path', { d: stems, stroke: '#3f8f5a', 'stroke-width': 5 }, g);
    // butterflies near the ends
    const bf = [[250, 430, '#f2c14e'], [1560, 520, '#ff8fa3'], [1700, 400, '#9cc3e6']].map(([x, y, c], i) => { const b = el('g', {}, g); const w = [el('path', { d: 'M0,0 q-26,-30 -30,-4 q0,22 30,4z', fill: c }, b), el('path', { d: 'M0,0 q26,-30 30,-4 q0,22 -30,4z', fill: c }, b)]; el('rect', { x: -2, y: -8, width: 4, height: 18, rx: 2, fill: '#3a2a22' }, b); return { b, w, x, y, p: i * 2.3 }; });
    floorBand(g, dark ? ['#5f5a50', '#4d4940'] : pk(L, ['#ead9b6', '#d4c19a'], ['#e9c9a0', '#d3b084'], [], ['#b9b09c', '#a39a86']), '#7a6a4a', .16);
    specks(g, 174, 20, ['#ff8fa3', '#f6c7d4', '#ffd98a'], dark ? .3 : .6, .7);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); rain(t); sway(tr, t, 0); const off = f1(-t * 90 % 34);
      jets[0].setAttribute('d', `M1115,560 V${f1(486 + Math.sin(t * 3) * 6)}`); jets[0].setAttribute('stroke-dashoffset', off);
      [-1, 1].forEach((s, i) => { jets[i + 1].setAttribute('d', `M${1115 + s * 12},566 q${s * 30},-46 ${s * 58},60`); jets[i + 1].setAttribute('stroke-dashoffset', off);
        jets[i + 3].setAttribute('d', `M${1115 + s * 84},640 q${s * 34},10 ${s * 44},134`); jets[i + 3].setAttribute('stroke-dashoffset', off); });
      rip.forEach((r, i) => { const f = (t * .8 + i * .25) % 1; set(r, { cx: 1115 + (i % 2 ? 1 : -1) * (60 + (i > 1 ? 50 : 0)), rx: f1(8 + f * 44), ry: f1(2 + f * 6), opacity: f2((1 - f) * .7) }); });
      bf.forEach(o => { const x = o.x + Math.sin(t * .5 + o.p) * 90 + Math.sin(t * 1.3 + o.p) * 20, y = o.y + Math.sin(t * .8 + o.p * 2) * 50, fl = .35 + .65 * Math.abs(Math.sin(t * 9 + o.p)); o.b.setAttribute('transform', `translate(${f1(x)},${f1(y)}) rotate(${f1(Math.sin(t * .5 + o.p) * 20)})`); o.w.forEach(w => w.setAttribute('transform', `scale(${f2(fl)},1)`)); }); };
    return R; } });

// ---------- cricket ground: the pitch far off, a pavilion, the scoreboard, floodlights ----------
Story.place({ key: 'cricket', name: 'Cricket ground', words: ['cricket ground', 'cricket', 'ground', 'stadium', 'playground', 'maidan', 'khel ka maidan', 'मैदान', 'क्रिकेट', 'स्टेडियम', 'ग्राउंड'], glow: '#6fbf5f', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L === 'night' || L === 'evening', dark = L === 'night'; const up = sky(g, 0, 0, W, 580, L, 181);
    const fly = dark ? () => {} : birds(g, 2, 110, 182);
    // trees beyond the ground
    const fa = ridgeFn(486, 14, 183, .5); ridge(g, fa, pk(L, '#5f9a62', '#7a8a50', '#14302a', '#4f7a5c'), 580, 1, 24);
    // the stand on the left: rows of seats, a dotted crowd
    const sd = dim(L, '#c9d2dc'); el('path', { d: 'M-10,566 V404 L470,440 V566z', fill: sd }, g); el('path', { d: 'M-10,392 L480,430 v14 L-10,406z', fill: dim(L, '#3f6f8f') }, g);
    let rows = ''; for (let i = 1; i < 5; i++) rows += `M-10,${404 + i * 32} L470,${440 + i * 25}`; el('path', { d: rows, stroke: '#000', 'stroke-width': 3, opacity: .14, fill: 'none' }, g);
    const rc = rnd(184); for (const c of ['#e2574c', '#f2c14e', '#2f6fd6', '#f4efe6']) { let d = ''; for (let i = 0; i < 26; i++) { const x = rc() * 450, k = Math.floor(rc() * 4); d += `M${f1(x)},${f1(424 + k * 32 + x * .012 * (4 - k) + 6)}h10v10h-10z`; } el('path', { d, fill: c, opacity: .7 }, g); }
    // the pavilion: white, a red roof, a clock in the gable
    const wh = dim(L, '#f4efe6'), rd = dim(L, '#c9463c');
    el('rect', { x: 560, y: 440, width: 400, height: 126, fill: wh }, g); el('path', { d: 'M536,446 L600,380 H920 L984,446z', fill: rd }, g); el('path', { d: 'M700,392 L760,326 L820,392z', fill: wh }, g); el('path', { d: 'M690,394 L760,318 L830,394', fill: 'none', stroke: rd, 'stroke-width': 10 }, g);
    el('circle', { cx: 760, cy: 366, r: 15, fill: '#23262f' }, g); el('circle', { cx: 760, cy: 366, r: 11, fill: '#fff7dc' }, g);
    for (let i = 0; i < 6; i++) el('rect', { x: 584 + i * 68, y: 470, width: 40, height: 60, rx: 20, fill: lit ? '#ffd98a' : dim(L, '#7f9bb6') }, g); el('rect', { x: 560, y: 540, width: 400, height: 8, fill: rd }, g);
    el('rect', { x: 758, y: 262, width: 4, height: 60, fill: '#5a4334' }, g); const flag = el('path', { fill: '#2f6fd6' }, g);
    // the sight screen and the scoreboard
    el('rect', { x: 1030, y: 440, width: 150, height: 126, fill: dim(L, '#ffffff') }, g); el('path', { d: 'M1030,482 h150 M1030,524 h150', stroke: '#000', 'stroke-width': 3, opacity: .08 }, g);
    for (const px of [1330, 1650]) el('rect', { x: px, y: 500, width: 14, height: 66, fill: '#3a3f55' }, g);
    el('rect', { x: 1290, y: 292, width: 410, height: 214, rx: 8, fill: '#1c2030' }, g); el('rect', { x: 1290, y: 292, width: 410, height: 214, rx: 8, fill: 'none', stroke: dim(L, '#f4efe6'), 'stroke-width': 6 }, g);
    const sc = { 'font-size': 40, fill: lit ? '#ffe27a' : '#ffd24d', 'letter-spacing': 2 };
    txt(g, 1316, 352, 'INDIA', sc); txt(g, 1676, 352, '142/3', Object.assign({ 'text-anchor': 'end' }, sc)); txt(g, 1316, 410, 'OVERS', Object.assign({}, sc, { fill: '#f4efe6', 'font-size': 32 })); txt(g, 1676, 410, '18.2', Object.assign({ 'text-anchor': 'end' }, sc, { fill: '#f4efe6', 'font-size': 32 }));
    txt(g, 1316, 468, 'TARGET', Object.assign({}, sc, { fill: '#9cc3e6', 'font-size': 32 })); txt(g, 1676, 468, '180', Object.assign({ 'text-anchor': 'end' }, sc, { fill: '#9cc3e6', 'font-size': 32 }));
    // advertising boards along the far rope
    const AD = ['#2f6fd6', '#f2c14e', '#e2574c', '#f4efe6', '#3f8f7a', '#f08a2d']; for (let i = 0; i < 16; i++) el('rect', { x: i * 120, y: 556, width: 118, height: 26, fill: dim(L, AD[(i * 5) % 6]) }, g);
    // the field, mown in bands; the pitch and its stumps
    const g1 = pk(L, '#6fbf5f', '#86b85a', '#2f6a44', '#5f9a62'), g2 = pk(L, '#7fcb6c', '#96c468', '#387850', '#6aa66c');
    el('rect', { x: 0, y: 582, width: W, height: 280, fill: g1 }, g); for (const [by, bh] of [[582, 18], [622, 30], [690, 44], [786, 60]]) el('rect', { x: 0, y: by, width: W, height: bh, fill: g2 }, g);
    el('path', { d: 'M780,646 h360 l14,22 h-388z', fill: dim(L, '#dcc79a') }, g); el('path', { d: 'M800,648 l-4,18 M1120,648 l4,18', stroke: '#fff', 'stroke-width': 3 }, g);
    el('path', { d: 'M792,656 v-28 M798,656 v-28 M804,656 v-28 M1116,656 v-28 M1122,656 v-28 M1128,656 v-28', stroke: '#f4e6c8', 'stroke-width': 3 }, g);
    // floodlights
    for (const [fx, s] of [[150, 1], [1800, -1]]) { if (lit) { el('path', { d: `M${fx},100 L${fx + s * 300},862 L${fx + s * 1100},862z`, fill: '#fff7dc', opacity: dark ? .1 : .05 }, g); el('circle', { cx: fx, cy: 100, r: 330, fill: radial('#fff7dc', dark ? .7 : .4, .2) }, g); }
      el('path', { d: `M${fx - 12},582 L${fx - 5},130 h10 L${fx + 12},582z`, fill: '#5a6070' }, g); el('rect', { x: fx - 80, y: 56, width: 160, height: 92, rx: 8, fill: '#3a3f55' }, g);
      for (let i = 0; i < 8; i++) el('circle', { cx: fx - 57 + (i % 4) * 38, cy: 82 + Math.floor(i / 4) * 40, r: 14, fill: lit ? '#ffffff' : '#c9d2dc' }, g); }
    // the outfield we stand on, the rope lying on it
    el('rect', { x: 0, y: FLOOR, width: W, height: H - FLOOR, fill: grad([g1, shade(g1, .88)]) }, g); for (const [by, bh] of [[900, 60], [1020, 60]]) el('rect', { x: 0, y: by, width: W, height: bh, fill: g2, opacity: .55 }, g);
    el('path', { d: `M0,892 Q960,866 ${W},892`, fill: 'none', stroke: '#000', 'stroke-width': 14, opacity: .12, transform: 'translate(0,6)' }, g); el('path', { d: `M0,892 Q960,866 ${W},892`, fill: 'none', stroke: '#f4efe6', 'stroke-width': 12 }, g);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); fly(t); rain(t); flag.setAttribute('d', pennantD(762, 264, t, 0, 1.3)); };
    return R; } });

// ---------- school gate: the gate and its arch, the boundary wall, a cycle stand ----------
Story.place({ key: 'school', name: 'School gate', words: ['school gate', 'school', 'school ke bahar', 'vidyalaya', 'pathshala', 'स्कूल', 'विद्यालय', 'पाठशाला'], glow: '#e8c35a', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L === 'night' || L === 'evening', dark = L === 'night'; const up = sky(g, 0, 0, W, 600, L, 191);
    const lc = leafC(L), t1 = tree(g, 150, 760, 1.1, lc[0], lc[1]), t2 = tree(g, 1700, 700, .8, lc[0], lc[1]);
    // the school building behind the wall
    const bw = dim(L, '#f2dc9a'), trim = dim(L, '#b5553a');
    el('rect', { x: 380, y: 226, width: 1160, height: 400, fill: bw }, g); el('rect', { x: 360, y: 206, width: 1200, height: 26, fill: trim }, g); el('rect', { x: 380, y: 372, width: 1160, height: 12, fill: trim, opacity: .8 }, g);
    el('rect', { x: 800, y: 150, width: 320, height: 80, fill: bw }, g); el('rect', { x: 784, y: 134, width: 352, height: 22, fill: trim }, g); el('circle', { cx: 960, cy: 192, r: 28, fill: '#f4efe6', stroke: trim, 'stroke-width': 6 }, g);
    const hh = el('path', { stroke: '#23262f', 'stroke-width': 5, 'stroke-linecap': 'round' }, g), mm = el('path', { stroke: '#23262f', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
    const wn = dark ? '#3a4466' : dim(L, '#8fb5d0'); for (let f = 0; f < 2; f++) for (let i = 0; i < 9; i++) { if (f === 1 && i > 2 && i < 6) continue; const on = lit && (i * 3 + f * 5) % 4 === 0; el('rect', { x: 420 + i * 124, y: 262 + f * 150, width: 84, height: 86, rx: 4, fill: on ? '#ffd98a' : wn }, g); }
    el('rect', { x: 957, y: 40, width: 5, height: 96, fill: '#5a5f70' }, g); const flag = el('g', {}, g); el('rect', { x: 0, y: 0, width: 84, height: 18, fill: '#f08a2d' }, flag); el('rect', { x: 0, y: 18, width: 84, height: 18, fill: '#f4efe6' }, flag); el('rect', { x: 0, y: 36, width: 84, height: 18, fill: '#3f8f4a' }, flag); el('circle', { cx: 42, cy: 27, r: 7, fill: 'none', stroke: '#2f4f9f', 'stroke-width': 2.5 }, flag);
    // the boundary wall, with a cloth banner
    const wl = dim(L, '#f0e2c0'); el('rect', { x: 0, y: 570, width: W, height: 292, fill: wl }, g); el('rect', { x: 0, y: 556, width: W, height: 20, fill: trim }, g); el('rect', { x: 0, y: 800, width: W, height: 62, fill: shade(wl, .82) }, g);
    for (let i = 0; i < 16; i++) el('rect', { x: i * 120, y: 842, width: 60, height: 20, fill: '#f2c14e' }, g); for (let i = 0; i < 16; i++) el('rect', { x: i * 120 + 60, y: 842, width: 60, height: 20, fill: '#23262f' }, g);
    el('rect', { x: 70, y: 640, width: 330, height: 110, fill: '#2f6fd6' }, g); el('path', { d: 'M70,640 l-14,-14 M400,640 l14,-14 M70,750 l-14,14 M400,750 l14,14', stroke: '#5a4334', 'stroke-width': 3 }, g);
    txt(g, 235, 690, 'ADMISSION', { 'text-anchor': 'middle', 'font-size': 42, fill: '#fff1c4', 'letter-spacing': 2 }); txt(g, 235, 732, 'OPEN', { 'text-anchor': 'middle', 'font-size': 38, fill: '#ffd24d', 'letter-spacing': 8 });
    // the gate: two pillars with lamps, the name on the arch, painted sheet doors
    el('rect', { x: 720, y: 500, width: 480, height: 362, fill: pk(L, '#cfe0c0', '#e6cfa0', '#23304a', '#a9b5a8') }, g); el('path', { d: 'M860,862 Q940,700 960,600 Q980,700 1060,862z', fill: dim(L, '#d9cdb4'), opacity: .9 }, g);
    for (const px of [650, 1200]) { el('rect', { x: px, y: 420, width: 70, height: 442, fill: wl }, g); el('rect', { x: px - 8, y: 404, width: 86, height: 22, rx: 4, fill: trim }, g); el('rect', { x: px - 4, y: 800, width: 78, height: 62, fill: shade(wl, .82) }, g);
      lampGlow(g, px + 35, 376, 190, lit); el('circle', { cx: px + 35, cy: 378, r: 24, fill: lit ? '#fff1c4' : '#e3e7ee' }, g); el('rect', { x: px + 23, y: 396, width: 24, height: 10, fill: '#3a3f55' }, g); }
    el('path', { d: 'M640,430 Q960,250 1280,430 v-70 Q960,180 640,360z', fill: dim(L, '#2f4f8f') }, g); el('path', { d: 'M648,366 Q960,190 1272,366', fill: 'none', stroke: '#f2c14e', 'stroke-width': 5 }, g);
    'ADARSH PUBLIC SCHOOL'.split('').forEach((ch, i, a) => { const u = .05 + .9 * (i + .5) / a.length, v = 1 - u, x = v * v * 690 + 2 * v * u * 960 + u * u * 1230, y = v * v * 412 + 2 * v * u * 248 + u * u * 412, ang = Math.atan2(2 * v * (248 - 412) + 2 * u * (412 - 248), 2 * v * 270 + 2 * u * 270) * 180 / Math.PI;
      if (ch !== ' ') txt(g, 0, 0, ch, { 'text-anchor': 'middle', 'font-size': 46, fill: '#fff1c4', transform: `translate(${f1(x)},${f1(y)}) rotate(${f1(ang)})` }); });
    const gt = dim(L, '#3f7f8f'); for (const [gx, gw] of [[722, 236], [962, 236]]) { el('rect', { x: gx, y: 560, width: gw, height: 302, fill: gt }, g); el('rect', { x: gx + 16, y: 584, width: gw - 32, height: 120, rx: 4, fill: 'none', stroke: shade(gt, .78), 'stroke-width': 6 }, g); el('rect', { x: gx + 16, y: 724, width: gw - 32, height: 116, rx: 4, fill: 'none', stroke: shade(gt, .78), 'stroke-width': 6 }, g);
      let sp = ''; for (let i = 0; i < 7; i++) sp += `M${gx + 14 + i * 34.6},560 v-52 l-7,10 M${gx + 14 + i * 34.6},508 l7,10`; el('path', { d: sp, stroke: shade(gt, .8), 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, g); }
    el('path', { d: 'M840,644 l22,-26 l22,26 l-22,26z M1080,644 l-22,-26 l-22,26 l22,26z', fill: '#f2c14e' }, g);
    // the cycle stand: a tin roof on posts, cycles in a row
    el('path', { d: 'M1310,600 L1930,580 V540 L1340,556z', fill: dim(L, '#8f9aa8') }, g); for (const px of [1346, 1884]) el('rect', { x: px, y: 584, width: 14, height: 278, fill: '#4a5a66' }, g);
    el('rect', { x: 1500, y: 610, width: 230, height: 50, rx: 6, fill: '#f4efe6' }, g); txt(g, 1615, 646, 'CYCLE STAND', { 'text-anchor': 'middle', 'font-size': 28, fill: '#2f4f8f', 'letter-spacing': 1 });
    [['#e2574c', 1380], ['#2f6fd6', 1520], ['#3f8f7a', 1660], ['#23262f', 1790]].forEach(([c, cx]) => { const b = el('g', { transform: `translate(${cx},806)` }, g);
      el('circle', { cx: -52, cy: 0, r: 50, fill: 'none', stroke: '#3a3f55', 'stroke-width': 7 }, b); el('circle', { cx: 60, cy: 0, r: 50, fill: 'none', stroke: '#3a3f55', 'stroke-width': 7 }, b);
      el('path', { d: 'M-52,0 L-18,-70 L44,-70 L0,0 L-18,-70 M0,0 h-52 M60,0 L42,-84 M26,-90 h30 M-30,-80 h28', fill: 'none', stroke: c, 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, b); el('rect', { x: -36, y: -90, width: 40, height: 12, rx: 6, fill: '#23262f' }, b); });
    floorBand(g, dark ? ['#55535c', '#45434c'] : ['#b3ada3', '#9a948a'], '#000', .1);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); rain(t); sway(t1, t, 0); sway(t2, t, 2); flag.setAttribute('transform', `translate(962,44) skewY(${f2(Math.sin(t * 3) * 5)})`);
      const a = t * .1 + 2, b = t * .008 + .9; hh.setAttribute('d', `M960,192 l${f1(Math.sin(b) * 13)},${f1(-Math.cos(b) * 13)}`); mm.setAttribute('d', `M960,192 l${f1(Math.sin(a) * 20)},${f1(-Math.cos(a) * 20)}`); };
    return R; } });

// ---------- bridge: on a river bridge at its railing, the cables rising to the towers, the city on the far bank ----------
Story.place({ key: 'bridge', name: 'Bridge', words: ['bridge', 'pul', 'river bridge', 'flyover', 'setu', 'पुल', 'ब्रिज', 'सेतु'], glow: '#6f8fd9', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L !== 'day', dark = L === 'night', HZ = 520; const up = sky(g, 0, 0, W, HZ, L, 201);
    skyline(g, L, 202, HZ, 110, 290, pk(L, '#a9c0d6', '#c98a7c', '#2a2c55', '#7a8799'), .7);
    skyline(g, L, 203, HZ, 40, 130, pk(L, '#8aa5bf', '#a56a68', '#1d1f42', '#5f6d82'), .95, { w: 120, wv: 150 });
    // the river, and another bridge far down it
    el('rect', { x: 0, y: HZ, width: W, height: 330, fill: grad(pk(L, ['#8fc4de', '#6fa9cc', '#5a94bb'], ['#f0a878', '#d98a70', '#a86a70'], ['#1a2050', '#202a5c', '#283468'], ['#7f8f9c', '#6f808e', '#627482'])) }, g);
    const fb = pk(L, '#7890a8', '#94605f', '#14163a', '#566477'); el('rect', { x: 0, y: 500, width: W, height: 12, fill: fb }, g);
    for (let i = 0; i < 8; i++) { el('rect', { x: i * 260 - 40, y: 510, width: 26, height: 26, fill: fb }, g); el('path', { d: `M${i * 260 - 14},512 h234 v8 q-117,-12 -234,14z`, fill: fb }, g); }
    if (lit) { let ld = ''; for (let i = 0; i < 40; i++) ld += `M${i * 50 + 10},494h6v6h-6z`; el('path', { d: ld, fill: '#ffd98a' }, g); const lg = grad(['#ffd98a', '#ffd98a00']); for (let i = 0; i < 9; i++) el('rect', { x: 70 + i * 215 + (i % 3) * 30, y: HZ + 20, width: 26 + (i % 2) * 20, height: 150, fill: lg, opacity: dark ? .45 : .25 }, g); }
    const gl = glint(g, L, W * .78, HZ + 10, 820), sh = shimmer(g, 0, HZ + 30, W, 280, 22, 204, '#fff', pk(L, .4, .4, .2, .3));
    // a ferry
    const bt = el('g', {}, g); el('path', { d: 'M-90,0 h180 l-20,24 h-140z', fill: pk(L, '#f4efe6', '#f4d6b8', '#3a4070', '#c9ccd2') }, bt); el('rect', { x: -54, y: -26, width: 100, height: 26, rx: 4, fill: pk(L, '#e2574c', '#c9463c', '#5a2a44', '#a8564e') }, bt);
    for (let i = 0; i < 4; i++) el('rect', { x: -44 + i * 22, y: -19, width: 12, height: 11, fill: lit ? '#ffd98a' : '#cfe6f5' }, bt);
    // our bridge: the two towers and the cables coming down from them
    const stl = dim(L, '#b5553a'), stl2 = shade(stl, .8);
    for (const s of [1, -1]) { const X = x => 960 - s * (960 - x);
      el('path', { d: `M${X(118)},66 Q${X(330)},560 ${X(730)},694`, fill: 'none', stroke: stl, 'stroke-width': 12, 'stroke-linecap': 'round' }, g);
      const cy = hx => { let a = 0, b = 1, k = .5; for (let j = 0; j < 20; j++) { k = (a + b) / 2; ((1 - k) * (1 - k) * 118 + 2 * (1 - k) * k * 330 + k * k * 730) < hx ? a = k : b = k; } return (1 - k) * (1 - k) * 66 + 2 * (1 - k) * k * 560 + k * k * 694; };
      let hs = ''; for (const hx of [250, 400, 540, 640]) hs += `M${X(hx)},${f1(cy(hx))} V694`;
      el('path', { d: hs, stroke: stl2, 'stroke-width': 5 }, g);
      el('rect', { x: X(118) - 62, y: -10, width: 124, height: 872, fill: stl }, g); el('rect', { x: X(118) - 62, y: -10, width: 22, height: 872, fill: stl2 }, g); el('rect', { x: X(118) + 40, y: -10, width: 22, height: 872, fill: stl2 }, g);
      el('path', { d: `M${X(118) - 40},120 l80,110 M${X(118) + 40},120 l-80,110 M${X(118) - 40},300 l80,110 M${X(118) + 40},300 l-80,110 M${X(118) - 40},480 l80,110 M${X(118) + 40},480 l-80,110`, stroke: stl2, 'stroke-width': 10 }, g);
      for (const by of [100, 250, 430, 610]) el('rect', { x: X(118) - 62, y: by, width: 124, height: 18, fill: stl2 }, g); }
    // lamp posts on the railing, and the railing itself
    for (const lx of [805, 1115]) { lampGlow(g, lx, 350, 300, lit); el('rect', { x: lx - 7, y: 372, width: 14, height: 330, fill: '#2f3644' }, g); el('path', { d: `M${lx - 60},372 q60,-26 120,0`, fill: 'none', stroke: '#2f3644', 'stroke-width': 8 }, g);
      for (const dx of [-60, 60]) { el('circle', { cx: lx + dx, cy: 392, r: 22, fill: lit ? '#fff1c4' : '#e3e7ee' }, g); el('path', { d: `M${lx + dx - 24},374 q24,-20 48,0z`, fill: '#2f3644' }, g); } }
    const rl = dim(L, '#3f4a5c'); let xs = ''; for (let i = 0; i < 12; i++) { const x0 = i * 160 + 10; xs += `M${x0},712 L${x0 + 140},822 M${x0 + 140},712 L${x0},822`; }
    el('path', { d: xs, stroke: rl, 'stroke-width': 7, fill: 'none', opacity: .9 }, g); el('rect', { x: 0, y: 690, width: W, height: 22, rx: 6, fill: rl }, g); el('rect', { x: 0, y: 820, width: W, height: 14, fill: rl }, g);
    for (let i = 0; i <= 12; i++) { el('rect', { x: i * 160 - 12, y: 676, width: 24, height: 186, fill: shade(rl, .84) }, g); el('circle', { cx: i * 160, cy: 672, r: 15, fill: shade(rl, .84) }, g); }
    el('rect', { x: 0, y: 836, width: W, height: 26, fill: dim(L, '#b3ada3') }, g);
    floorBand(g, dark ? ['#565862', '#464852'] : ['#c2bcb2', '#a9a39a'], '#000', .1);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); gl(t); sh(t); rain(t); bt.setAttribute('transform', `translate(${f1(((1300 - t * 12) % (W + 400) + W + 400) % (W + 400) - 200)},${f1(600 + Math.sin(t * 1.2) * 2)})`); };
    return R; } });

// ---------- city square: glass towers, a mall, hoardings, the big "I love my city" letters ----------
Story.place({ key: 'square', name: 'City square', words: ['city square', 'square', 'mall', 'chowk', 'city', 'downtown', 'plaza', 'shehar', 'shahar', 'चौक', 'मॉल', 'शहर'], glow: '#5fa8e8', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L !== 'day', dark = L === 'night'; const up = sky(g, 0, 0, W, 600, L, 211);
    skyline(g, L, 212, 600, 180, 420, pk(L, '#a9c0d6', '#c98a7c', '#2a2c55', '#7a8799'), .55);
    // glass towers
    const rw = rnd(213);
    for (const [tx, ty, tw, c] of [[1230, 96, 250, pk(L, '#8fc0dc', '#e0a888', '#27306a', '#8a9aa8')], [30, 20, 330, pk(L, '#6fb0d6', '#d99a80', '#1f2a5c', '#7a8a9a')], [1570, 50, 320, pk(L, '#7fc4c8', '#d9a078', '#232e60', '#7f9098')]]) {
      el('rect', { x: tx, y: ty, width: tw, height: 842 - ty, fill: c }, g); el('path', { d: `M${tx},${ty + 260} L${tx + tw},${ty + 60} v120 L${tx},${ty + 420}z`, fill: '#fff', opacity: dark ? .04 : .14 }, g);
      let gd = ''; for (let x = tx + tw / 5; x < tx + tw - 4; x += tw / 5) gd += `M${f1(x)},${ty} V842`; for (let y = ty + 56; y < 842; y += 56) gd += `M${tx},${y} h${tw}`; el('path', { d: gd, stroke: dark ? '#0e1230' : '#fff', 'stroke-width': 3, opacity: dark ? .5 : .28, fill: 'none' }, g);
      if (lit) el('path', { d: winPath(tx + 6, ty + 62, 5, Math.floor((842 - ty) / 56) - 1, tw / 5 - 12, 44, tw / 5, 56, rw, dark ? .4 : .2), fill: '#ffd98a', opacity: dark ? .9 : .55 }, g);
      el('rect', { x: tx - 8, y: ty - 12, width: tw + 16, height: 16, fill: shade(c, .7) }, g); }
    // the mall: two hoardings on its roof, its name, a glass front
    const mw = dim(L, '#eef0f4'), ac = dim(L, '#e2574c');
    el('rect', { x: 420, y: 330, width: 1080, height: 532, fill: mw }, g); el('rect', { x: 400, y: 316, width: 1120, height: 22, fill: shade(mw, .8) }, g);
    let pj = ''; for (let i = 1; i < 9; i++) if (i !== 4 && i !== 5) pj += `M${420 + i * 120},412 V862`; el('path', { d: pj, stroke: '#000', 'stroke-width': 3, opacity: .07 }, g);
    for (const hx of [476, 1150]) for (const px of [60, 250]) el('rect', { x: hx + px, y: 286, width: 12, height: 34, fill: '#3a3f55' }, g);
    el('rect', { x: 470, y: 150, width: 330, height: 146, rx: 6, fill: '#f2c14e' }, g); el('circle', { cx: 548, cy: 222, r: 46, fill: '#e2574c' }, g); txt(g, 700, 216, 'SALE', { 'text-anchor': 'middle', 'font-size': 56, fill: '#c9463c' }); txt(g, 700, 264, '50% OFF', { 'text-anchor': 'middle', 'font-size': 34, fill: '#23262f' });
    el('rect', { x: 1144, y: 150, width: 330, height: 146, rx: 6, fill: '#1c2030' }, g); const led = [0, 1, 2, 3, 4].map(i => el('rect', { x: 1164 + i * 50, width: 36, rx: 4, fill: ['#ff5f7e', '#ffd24d', '#5fd0ff', '#8fe38f', '#c9a5ff', '#ff9a4d'][i] }, g)); const heart = el('path', { d: 'M0,26 C-60,-20 -34,-74 0,-40 C34,-74 60,-20 0,26Z', fill: '#ff4f7b' }, g);
    el('rect', { x: 420, y: 338, width: 1080, height: 74, fill: ac }, g); if (lit) el('rect', { x: 620, y: 300, width: 680, height: 150, fill: radial('#ffd98a', dark ? .5 : .3, .4) }, g);
    txt(g, 960, 396, 'CITY MALL', { 'text-anchor': 'middle', 'font-size': 62, fill: lit ? '#fff7dc' : '#ffffff', 'letter-spacing': 14 });
    const gls = pk(L, '#9fd0ea', '#f2c9a0', '#e9c87a', '#a9bcc8'); el('rect', { x: 700, y: 430, width: 520, height: 432, fill: gls }, g); if (lit) el('rect', { x: 700, y: 430, width: 520, height: 432, fill: radial('#ffe9b0', dark ? .85 : .5, .5) }, g);
    el('path', { d: 'M700,560 L1220,470 v90 L700,650z', fill: '#fff', opacity: dark ? .05 : .16 }, g); el('path', { d: 'M840,430 V862 M1080,430 V862 M700,720 h520', stroke: mw, 'stroke-width': 8, fill: 'none' }, g); el('rect', { x: 690, y: 420, width: 540, height: 14, fill: shade(mw, .8) }, g);
    for (const wx of [470, 1250]) { el('rect', { x: wx, y: 470, width: 200, height: 250, rx: 6, fill: pk(L, '#f6d9c4', '#f2c9a8', '#ffd98a', '#cfc4ba') }, g); el('rect', { x: wx, y: 470, width: 200, height: 250, rx: 6, fill: 'none', stroke: shade(mw, .82), 'stroke-width': 8 }, g); }
    // street lamps, planters
    for (const lx of [392, 1528]) { lampGlow(g, lx, 300, 300, lit); el('rect', { x: lx - 6, y: 300, width: 12, height: 562, fill: '#3a3f55' }, g); el('rect', { x: lx - 46, y: 288, width: 92, height: 16, rx: 8, fill: lit ? '#fff1c4' : '#d7dbe6' }, g); }
    for (const px of [500, 1456]) { el('circle', { cx: px, cy: 760, r: 44, fill: leafC(L)[0] }, g); el('circle', { cx: px - 26, cy: 778, r: 30, fill: leafC(L)[1] }, g); el('circle', { cx: px + 28, cy: 776, r: 30, fill: leafC(L)[1] }, g); el('rect', { x: px - 50, y: 790, width: 100, height: 72, rx: 6, fill: dim(L, '#8f97a8') }, g); }
    // a small fountain, and a big heart to take photos with
    const stn = dim(L, '#a9b0bf'), jets = [0, 1, 2].map(i => el('path', { fill: 'none', stroke: '#e6f6fc', 'stroke-width': i ? 6 : 8, 'stroke-linecap': 'round', 'stroke-dasharray': '18 10', opacity: pk(L, .9, .85, .6, .8) }, g));
    el('path', { d: 'M700,832 h210 l-12,30 h-186z', fill: stn }, g); el('ellipse', { cx: 805, cy: 832, rx: 105, ry: 13, fill: shade(stn, 1.1) }, g); el('ellipse', { cx: 805, cy: 833, rx: 92, ry: 9, fill: pk(L, '#8fd6ee', '#f4c9a0', '#4a5a9a', '#a9bcc8') }, g);
    el('rect', { x: 1034, y: 828, width: 162, height: 34, rx: 6, fill: shade(stn, .86) }, g); el('rect', { x: 1022, y: 816, width: 186, height: 16, rx: 6, fill: stn }, g);
    el('path', { d: 'M0,26 C-60,-20 -34,-74 0,-40 C34,-74 60,-20 0,26Z', fill: '#a8324e', transform: 'translate(1124,780) scale(1.5)' }, g); el('path', { d: 'M0,26 C-60,-20 -34,-74 0,-40 C34,-74 60,-20 0,26Z', fill: '#ff4f7b', transform: 'translate(1115,777) scale(1.5)' }, g);
    el('path', { d: 'M1086,704 q-16,10 -12,36', fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: .5 }, g);
    floorBand(g, dark ? ['#585a66', '#484a56'] : ['#d2cdc4', '#b8b3aa'], '#000', .1);
    for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) el('path', { d: `M${i * 150 - j * 60},${FLOOR + j * 110} h150 l-60,110 h-150z`, fill: '#fff', opacity: .1 }, g);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); rain(t); led.forEach((b, i) => { const h = 20 + 44 * (.5 + .5 * Math.sin(t * 2.2 + i * 1.1)); set(b, { y: f1(280 - h), height: f1(h), opacity: lit ? 1 : .85 }); });
      const off = f1(-t * 80 % 28); jets.forEach((j, i) => { const s = i === 1 ? -1 : 1; j.setAttribute('d', i ? `M${805 + s * 10},828 q${s * 26},-130 ${s * 62},0` : `M805,828 V${f1(706 + Math.sin(t * 3) * 6)}`); j.setAttribute('stroke-dashoffset', off); });
      heart.setAttribute('transform', `translate(1434,200) scale(${f2(.36 + .05 * Math.sin(t * 4))})`); };
    return R; } });

// ---------- wedding lawn: a shaadi outdoors, the lit entrance arch, strings of lights, the flower stage at the back ----------
Story.place({ key: 'weddinglawn', name: 'Wedding lawn', words: ['wedding lawn', 'lawn', 'shaadi lawn', 'shadi lawn', 'shaadi ka lawn', 'marriage lawn', 'marriage garden', 'wedding garden', 'outdoor wedding', 'baraat', 'barat', 'jaimala', 'varmala', 'pandal', 'shamiana', 'लॉन', 'शादी का लॉन', 'पंडाल', 'शामियाना', 'जयमाला', 'वरमाला'], glow: '#f2b04a', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L !== 'day', dark = L === 'night'; const up = sky(g, 0, 0, W, 520, L, 221);
    const lc = leafC(L); for (let i = 0; i < 8; i++) el('circle', { cx: 80 + i * 260, cy: 400 - (i % 3) * 30, r: 130 + (i % 2) * 30, fill: shade(lc[i % 2], .8) }, g);
    // the tent wall: pleated cream cloth, a red and gold frill along its top
    const cl = dim(L, '#f8ead6'), red = dim(L, '#b8324a'), gold = dim(L, '#e9b44a');
    el('rect', { x: 0, y: 430, width: W, height: 432, fill: cl }, g); let pl = ''; for (let i = 0; i < 48; i++) pl += `M${i * 40 + 20},470 V862`; el('path', { d: pl, stroke: '#000', 'stroke-width': 10, opacity: .035 }, g);
    let sw = '', sw2 = ''; for (let i = 0; i < 12; i++) { sw += `M${i * 160},418 h160 v20 q-80,70 -160,0z`; sw2 += `M${i * 160},438 q80,70 160,0`; }
    el('path', { d: sw, fill: red }, g); el('path', { d: sw2, fill: 'none', stroke: gold, 'stroke-width': 7 }, g); for (let i = 0; i <= 12; i++) el('circle', { cx: i * 160, cy: 444, r: 11, fill: gold }, g);
    // the stage: a ring of flowers, two chairs, flower pillars
    const FL = ['#ff8fa3', '#f6c7d4', '#fff7ea', '#e2574c', '#ffd98a'];
    el('circle', { cx: 960, cy: 586, r: 168, fill: dim(L, '#3f8a55') }, g); el('circle', { cx: 960, cy: 586, r: 112, fill: dim(L, '#fdf3e4') }, g);
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, rr = 140 + (i % 2) * 14; el('circle', { cx: f1(960 + Math.cos(a) * rr), cy: f1(586 + Math.sin(a) * rr), r: 22 + (i % 3) * 4, fill: FL[i % 5] }, g); }
    el('rect', { x: 720, y: 770, width: 480, height: 92, fill: dim(L, '#fdf3e4') }, g); el('rect', { x: 706, y: 760, width: 508, height: 16, rx: 5, fill: gold }, g); el('rect', { x: 720, y: 812, width: 480, height: 6, fill: gold, opacity: .7 }, g);
    for (const cx of [892, 1028]) { el('path', { d: `M${cx - 44},770 v-104 q44,-50 88,0 v104z`, fill: red }, g); el('path', { d: `M${cx - 44},666 q44,-50 88,0`, fill: 'none', stroke: gold, 'stroke-width': 7 }, g); el('rect', { x: cx - 50, y: 730, width: 100, height: 40, rx: 8, fill: shade(red, 1.2) }, g); }
    for (const px of [744, 1176]) { el('rect', { x: px - 14, y: 500, width: 28, height: 264, fill: dim(L, '#fdf3e4') }, g); for (let i = 0; i < 7; i++) el('circle', { cx: px + (i % 2 ? 7 : -7), cy: 506 + i * 40, r: 21, fill: FL[(i + (px > 900 ? 2 : 0)) % 5] }, g); }
    // the entrance arch on the left: marigold pillars, a welcome board, the night beyond
    el('path', { d: 'M150,862 V470 q110,-120 220,0 V862z', fill: pk(L, '#bfe3fb', '#ffc98b', '#1c2250', '#93a3b6') }, g); el('path', { d: 'M150,862 V770 q110,-30 220,0 V862z', fill: pk(L, '#7fc487', '#8fb873', '#1f4a3a', '#5f8f72') }, g);
    for (const px of [96, 370]) { el('rect', { x: px, y: 380, width: 58, height: 482, fill: dim(L, '#f2c14e') }, g); let st = ''; for (let i = 0; i < 12; i++) st += `M${px},${404 + i * 40} l58,-24 v20 l-58,24z`; el('path', { d: st, fill: dim(L, '#f08a2d') }, g); el('rect', { x: px - 8, y: 364, width: 74, height: 22, rx: 5, fill: red }, g); }
    el('path', { d: 'M70,380 Q260,160 450,380 v-76 Q260,90 70,304z', fill: red }, g); el('path', { d: 'M78,312 Q260,104 442,312', fill: 'none', stroke: gold, 'stroke-width': 6 }, g);
    'WELCOME'.split('').forEach((ch, i, a) => { const u = .14 + .72 * (i + .5) / a.length, v = 1 - u, x = v * v * 90 + 2 * v * u * 260 + u * u * 430, y = v * v * 362 + 2 * v * u * 146 + u * u * 362, ang = Math.atan2(2 * (u - v) * 216, 340) * 180 / Math.PI; txt(g, 0, 0, ch, { 'text-anchor': 'middle', 'font-size': 44, fill: '#fff1c4', transform: `translate(${f1(x)},${f1(y)}) rotate(${f1(ang)})` }); });
    const arch = sagPts(86, 370, 434, 370, 16, 0).map(([x], i) => { const u = i / 16, v = 1 - u; return el('circle', { cx: f1(v * v * 70 + 2 * v * u * 260 + u * u * 450), cy: f1(v * v * 392 + 2 * v * u * 172 + u * u * 392), r: 8, fill: '#ffe9a8' }, g); });
    // tables on the right
    for (const [tx, s] of [[1640, 1], [1836, .8]]) { el('rect', { x: tx - 8 * s, y: 770 - 50 * s, width: 16 * s, height: 50 * s, fill: gold }, g); el('circle', { cx: tx, cy: 770 - 62 * s, r: 16 * s, fill: lit ? '#fff1c4' : '#f4efe6' }, g); if (lit) el('circle', { cx: tx, cy: 770 - 62 * s, r: 90 * s, fill: radial('#ffd98a', .5, .25) }, g);
      el('path', { d: `M${tx - 90 * s},770 h${180 * s} l${10 * s},92 h${-200 * s}z`, fill: dim(L, '#fdf3e4') }, g); el('ellipse', { cx: tx, cy: 770, rx: 90 * s, ry: 12 * s, fill: dim(L, '#ffffff') }, g); el('path', { d: `M${tx - 94 * s},806 q${94 * s},26 ${188 * s},0`, fill: 'none', stroke: red, 'stroke-width': 7 }, g); }
    // strings of lights overhead
    const WB = ['#fff1c4', '#ffe08a', '#fff7dc'], str = [].concat(bulbs(g, -20, 130, 640, 44, 14, 120, WB), bulbs(g, 640, 44, 1280, 44, 14, 130, WB), bulbs(g, 1280, 44, 1940, 130, 14, 120, WB), bulbs(g, 0, 300, 960, 200, 16, 90, WB, 7), bulbs(g, 960, 200, 1920, 300, 16, 90, WB, 7));
    for (const px of [640, 1280]) el('rect', { x: px - 5, y: 0, width: 10, height: 48, fill: '#5a4334' }, g);
    if (lit) for (const [gx, gy] of [[320, 190], [960, 150], [1600, 190], [600, 330], [1320, 330]]) el('circle', { cx: gx, cy: gy, r: 260, fill: radial('#ffd98a', dark ? .3 : .16, .3) }, g);
    // the lawn, a red carpet running to the stage, petals
    const gr = pk(L, ['#6fbf73', '#57a65f'], ['#84b868', '#6a9e56'], ['#2f6a48', '#255a3c'], ['#5f9a6c', '#4f8a5c']);
    ground(g, gr, .06); el('path', { d: `M760,${FLOOR} h400 l230,220 h-860z`, fill: red }, g); el('path', { d: `M786,${FLOOR} l-216,220 M1134,${FLOOR} l216,220`, stroke: gold, 'stroke-width': 8, fill: 'none' }, g);
    specks(g, 222, 26, ['#ff8fa3', '#fff7ea', '#ffd98a'], .7, .6);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); rain(t); twinkle(str, t, lit, 2.6); twinkle(arch, t, lit, 5); };
    return R; } });

// ---------- mela: a fair, the giant wheel turning, striped stalls, bunting, balloons ----------
Story.place({ key: 'mela', name: 'Mela', words: ['fair', 'mela', 'funfair', 'fun fair', 'carnival', 'jhoola', 'giant wheel', 'मेला', 'मेले', 'झूला'], glow: '#f06a8a', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L !== 'day', dark = L === 'night'; const up = sky(g, 0, 0, W, 700, L, 231);
    // far tents and trees
    const fa = ridgeFn(650, 14, 232, .4); ridge(g, fa, pk(L, '#8fbf8a', '#b89a6a', '#1f3a3a', '#7a9480'), 720, 1, 24);
    for (let i = 0; i < 6; i++) { const x = 700 + i * 96; el('path', { d: `M${x - 44},676 L${x},${616 - (i % 2) * 14} L${x + 44},676z`, fill: pk(L, ['#f6c7d4', '#ffe9a8', '#bfe0f2'], ['#e8a898', '#f0c890', '#d9b0a0'], ['#3a3a6a', '#44446f', '#34345f'], ['#b9aab0', '#c0b89a', '#a9b4bc'])[i % 3], opacity: .9 }, g); }
    const earth = pk(L, ['#dcc49a', '#c9b084'], ['#dcb088', '#c99a70'], ['#857a68', '#716856'], ['#b0a48c', '#9c9078']);
    el('rect', { x: 0, y: 676, width: W, height: 186, fill: grad([shade(earth[0], .93), earth[0]]) }, g);
    // the giant wheel
    const CX = 400, CY = 362, RR = 286, st = dim(L, '#5a6078');
    if (lit) el('circle', { cx: CX, cy: CY, r: 420, fill: radial('#ff9ab0', dark ? .4 : .2, .5) }, g);
    el('path', { d: `M${CX},${CY} L${CX - 170},862 M${CX},${CY} L${CX + 170},862 M${CX - 96},640 h192`, stroke: st, 'stroke-width': 18, 'stroke-linecap': 'round', fill: 'none' }, g);
    const wheel = el('g', {}, g); let sp = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; sp += `M0,0 L${f1(Math.cos(a) * RR)},${f1(Math.sin(a) * RR)}`; }
    el('path', { d: sp, stroke: st, 'stroke-width': 5, fill: 'none' }, wheel); el('circle', { r: RR, fill: 'none', stroke: dim(L, '#e2574c'), 'stroke-width': 12 }, wheel); el('circle', { r: RR - 50, fill: 'none', stroke: dim(L, '#f2c14e'), 'stroke-width': 6 }, wheel); el('circle', { r: 120, fill: 'none', stroke: st, 'stroke-width': 5 }, wheel);
    const rim = []; for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * TAU; rim.push(el('circle', { cx: f1(Math.cos(a) * RR), cy: f1(Math.sin(a) * RR), r: 8, fill: ['#fff1c4', '#ff8fa3', '#9cc3e6'][i % 3] }, wheel)); }
    const cars = []; for (let i = 0; i < 12; i++) { const c = el('g', {}, g), col = ['#e2574c', '#f2c14e', '#2f6fd6', '#3f8f7a', '#8e44ad', '#f08a2d'][i % 6]; el('path', { d: 'M0,0 v12 M-22,12 v20 M22,12 v20', stroke: st, 'stroke-width': 3.5 }, c); el('path', { d: 'M-26,12 q26,-18 52,0z M-24,30 h48 l-6,26 h-36z', fill: col }, c); cars.push(c); }
    el('circle', { cx: CX, cy: CY, r: 34, fill: dim(L, '#f2c14e') }, g); el('circle', { cx: CX, cy: CY, r: 14, fill: st }, g);
    // two striped stalls
    const STL = [[880, 'CHAAT', '#e2574c', '#d9c9a4'], [1400, 'TOYS', '#2f6fd6', '#c9d2c0']], lamps = [];
    STL.forEach(([x0, name, c, bk], k) => { const w = 460;
      el('rect', { x: x0 + 16, y: 500, width: w - 32, height: 362, fill: dim(L, bk) }, g); el('rect', { x: x0 + 16, y: 500, width: w - 32, height: 70, fill: '#000', opacity: .08 }, g);
      for (const px of [16, w - 26]) el('rect', { x: x0 + px, y: 490, width: 10, height: 372, fill: '#8a6a4a' }, g);
      el('path', { d: `M${x0 - 10},500 L${x0 + w / 2},352 L${x0 + w + 10},500z`, fill: '#f4efe6' }, g); let sd = ''; for (let s = 0; s < 4; s++) { const a = x0 - 10 + s * 2 * (w + 20) / 8, b = a + (w + 20) / 8; sd += `M${f1(a)},500 L${x0 + w / 2},352 L${f1(b)},500z`; } el('path', { d: sd, fill: c }, g);
      let fd = ''; for (let s = 0; s < 8; s++) fd += `M${f1(x0 - 10 + s * (w + 20) / 8)},500 q${f1((w + 20) / 16)},36 ${f1((w + 20) / 8)},0z`; el('path', { d: fd, fill: k ? '#f2c14e' : '#f4efe6' }, g);
      el('rect', { x: x0 + 130, y: 420, width: 200, height: 62, rx: 8, fill: '#fff7dc' }, g); el('rect', { x: x0 + 130, y: 420, width: 200, height: 62, rx: 8, fill: 'none', stroke: c, 'stroke-width': 5 }, g); txt(g, x0 + 230, 468, name, { 'text-anchor': 'middle', 'font-size': 44, fill: c, 'letter-spacing': 4 });
      el('path', { d: `M${x0 + 230},500 v34`, stroke: '#23262f', 'stroke-width': 3 }, g); if (lit) el('circle', { cx: x0 + 230, cy: 546, r: 180, fill: radial('#ffd98a', dark ? .6 : .38, .22) }, g); lamps.push(el('circle', { cx: x0 + 230, cy: 546, r: 13, fill: lit ? '#fff1c4' : '#e3e7ee' }, g));
      el('rect', { x: x0 + 6, y: 716, width: w - 12, height: 146, fill: dim(L, c) }, g); el('rect', { x: x0, y: 702, width: w, height: 20, rx: 5, fill: dim(L, '#f4efe6') }, g); let dm = ''; for (let s = 0; s < 6; s++) dm += `M${x0 + 50 + s * 72},746 l36,40 l-36,40 l-36,-40z`; el('path', { d: dm, fill: '#fff', opacity: .16 }, g);
      if (k === 0) { for (let i = 0; i < 4; i++) { const px = x0 + 80 + i * 100; el('ellipse', { cx: px, cy: 700, rx: 36, ry: 9, fill: '#c9ccd6' }, g); el('path', { d: `M${px - 28},698 q28,-44 56,0z`, fill: ['#e9cf9a', '#f08a2d', '#f2d14e', '#b9713a'][i] }, g); } }
      else { for (let i = 0; i < 5; i++) { const px = x0 + 70 + i * 80, cc = ['#f6c7d4', '#ffd98a', '#9cc3e6', '#b7e0c2', '#c9a5ff'][i]; el('circle', { cx: px, cy: 676, r: 26, fill: cc }, g); el('path', { d: `M${px - 18},640 a18,18 0 1,0 36,0 a18,18 0 1,0 -36,0 M${px - 21},624 a7,7 0 1,0 14,0 a7,7 0 1,0 -14,0 M${px + 7},624 a7,7 0 1,0 14,0 a7,7 0 1,0 -14,0`, fill: cc }, g); } } });
    // a balloon seller's pole
    el('rect', { x: 800, y: 470, width: 8, height: 392, fill: '#8a6a4a' }, g); const bal = [];
    [[-70, -60], [-24, -110], [36, -104], [76, -50], [-48, -4], [8, -40], [50, 6], [0, -170]].forEach(([dx, dy], i) => { const b = el('g', {}, g); el('path', { d: `M0,0 L${dx},${dy + 34}`, stroke: '#5a4a3a', 'stroke-width': 2 }, b); el('ellipse', { cx: dx, cy: dy, rx: 30, ry: 36, fill: ['#e2574c', '#f2c14e', '#2f6fd6', '#3f8f7a', '#ff8fa3', '#8e44ad', '#f08a2d', '#ff4f7b'][i] }, b); bal.push(b); });
    // bunting and lights overhead
    bunting(g, -10, 150, 1930, 110, 30, 100, undefined, 36); bunting(g, 400, 30, 1930, 250, 22, 60, ['#ff8fa3', '#9cc3e6', '#ffd98a', '#b7e0c2'], 32);
    const str = bulbs(g, 686, 130, 1930, 330, 18, 60);
    ground(g, earth, .05); specks(g, 233, 20, ['#e2574c', '#f2c14e', '#2f6fd6', '#f4efe6', shade(earth[1], .85)], .55, .55);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); rain(t); const a0 = t * .22; wheel.setAttribute('transform', `translate(${CX},${CY}) rotate(${f2(a0 * 180 / Math.PI)})`);
      cars.forEach((c, i) => { const a = a0 + i / 12 * TAU; c.setAttribute('transform', `translate(${f1(CX + Math.cos(a) * RR)},${f1(CY + Math.sin(a) * RR)}) rotate(${f2(Math.sin(t * 1.3 + i) * 4)})`); });
      twinkle(rim, t, lit, 5); twinkle(str, t, lit); lamps.forEach((b, i) => b.setAttribute('opacity', lit ? f2(.86 + .14 * Math.sin(t * 3 + i * 2.1)) : 1));
      bal.forEach((b, i) => b.setAttribute('transform', `translate(804,476) rotate(${f2(Math.sin(t * 1.1 + i * .9) * 5)})`)); };
    return R; } });

// ---------- forest: tall trees, a path, shafts of light by day, fireflies at night ----------
Story.place({ key: 'forest', name: 'Forest', words: ['forest', 'jungle', 'woods', 'jangal', 'jungle mein', 'जंगल', 'वन'], glow: '#5fae6a', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, dark = L === 'night'; const up = sky(g, 0, 0, W, 760, L, 241);
    // a green haze over the sky, then the far trees
    el('rect', { x: 0, y: 0, width: W, height: 862, fill: grad(pk(L, ['#bfe3b0', '#a4d49a', '#86c08a'], ['#f0c890', '#d9b478', '#a8a468'], ['#16203a', '#18283c', '#16302e'], ['#9aaaa4', '#88998e', '#72877a'])), opacity: pk(L, .78, .7, .72, .85) }, g);
    const fc = pk(L, '#8fbf94', '#c0a070', '#1f3540', '#7d9488'), mc = pk(L, '#5f8f6a', '#8f7a52', '#152a30', '#5a7868'), nc = pk(L, '#5a4334', '#5a4030', '#201a22', '#4a3e38');
    const rf = rnd(242); let fd = ''; for (let i = 0; i < 17; i++) { const x = i * 118 + rf() * 60, w = 24 + rf() * 30; fd += `M${f1(x)},0 h${f1(w)} V780 h${f1(-w)}z`; } el('path', { d: fd, fill: fc, opacity: .7 }, g);
    for (let i = 0; i < 9; i++) el('ellipse', { cx: i * 240 + 60, cy: 40 + (i % 3) * 50, rx: 220, ry: 130, fill: fc, opacity: .75 }, g);
    ridge(g, ridgeFn(742, 14, 243, .5), fc, 862, .9, 24);
    // the middle trees, where no one's head will be
    for (const [x, w] of [[230, 70], [560, 56], [840, 66], [1100, 60], [1390, 58], [1640, 74]]) { el('path', { d: `M${x - w / 2},0 h${w} q${-w * .1},400 ${w * .16},800 h${-w * 1.3} q${w * .24},-400 ${w * .14},-800z`, fill: mc }, g); el('path', { d: `M${x},180 q${w * 1.4},-60 ${w * 2.2},-150`, stroke: mc, 'stroke-width': 16, 'stroke-linecap': 'round', fill: 'none' }, g); }
    ridge(g, ridgeFn(790, 12, 244, .6), mc, 862, 1, 24);
    // the path running back between them
    el('path', { d: 'M800,862 Q880,812 850,786 Q812,762 690,752 l14,-10 Q880,744 960,776 Q1050,812 1120,862z', fill: pk(L, '#cdbb8e', '#d4ac7c', '#4f4f48', '#a09a84') }, g);
    // shafts of light, or the moon's glow
    const shafts = L === 'day' || L === 'evening' ? [[300, 130, 760], [620, 90, 1010], [980, 150, 1420], [1330, 80, 1640]].map(([x, w, x2]) => el('path', { d: `M${x},0 h${w} L${x2 + w * 2.4},862 H${x2}z`, fill: L === 'day' ? '#fffbe0' : '#ffd9a0' }, g)) : [];
    // the canopy
    const lc = leafC(L), can = el('g', {}, g); for (const [cx, cy, rx, ry, c] of [[140, 30, 300, 150, 0], [520, -10, 260, 130, 1], [900, 20, 280, 120, 0], [1300, -6, 290, 136, 1], [1700, 30, 320, 160, 0], [330, 110, 150, 70, 1], [1110, 96, 160, 64, 1], [1520, 120, 150, 70, 0]]) el('ellipse', { cx, cy, rx, ry, fill: lc[c] }, can);
    // the two near trees at the edges, ferns and mushrooms at their feet
    for (const [x, s] of [[30, 1], [1890, -1]]) { el('path', { d: `M${x - s * 110},0 h${s * 190} q${-s * 30},420 ${s * 40},862 h${-s * 290} q${s * 70},-430 ${s * 60},-862z`, fill: nc }, g);
      el('path', { d: `M${x - s * 30},120 q${s * 26},200 ${-s * 6},380 M${x + s * 26},300 q${s * 22},200 ${s * 6},420 M${x - s * 60},560 q${s * 10},120 ${-s * 20},240`, stroke: '#000', 'stroke-width': 7, opacity: .16, fill: 'none', 'stroke-linecap': 'round' }, g);
      el('path', { d: `M${x + s * 60},250 q${s * 120},-40 ${s * 190},-130`, stroke: nc, 'stroke-width': 30, 'stroke-linecap': 'round', fill: 'none' }, g); el('ellipse', { cx: x + s * 270, cy: 130, rx: 130, ry: 70, fill: lc[0] }, g); }
    const ferns = []; for (const [fx, n] of [[250, 7], [1690, 7], [440, 5], [1500, 5]]) { const fg = el('g', {}, g); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 26, l = 120 - Math.abs(a) * .6; el('path', { d: `M${fx},862 q${f1(a * .5)},${f1(-l * .7)} ${f1(a * 1.6)},${f1(-l)}`, stroke: lc[i % 2], 'stroke-width': 15, 'stroke-linecap': 'round', fill: 'none' }, fg); } ferns.push([fg, fx]); }
    for (const [mx, s] of [[350, 1], [386, .7], [1590, .9]]) { el('rect', { x: mx - 7 * s, y: 862 - 30 * s, width: 14 * s, height: 30 * s, rx: 5, fill: '#f4efe6' }, g); el('path', { d: `M${mx - 26 * s},${862 - 28 * s} q${26 * s},${-36 * s} ${52 * s},0z`, fill: '#e2574c' }, g); el('circle', { cx: mx - 8 * s, cy: 862 - 38 * s, r: 4 * s, fill: '#fff' }, g); }
    // fireflies
    const fg = dark ? radial('#eaff8a', .6, .3) : null, rff = rnd(245), flies = [];
    if (dark) for (let i = 0; i < 26; i++) { const b = el('g', {}, g); el('circle', { r: 20, fill: fg }, b); el('circle', { r: 4.5, fill: '#f4ffb0' }, b); flies.push({ b, x: 60 + rff() * 1800, y: 240 + rff() * 560, p: rff() * 6, s: .4 + rff() * .6 }); }
    // the forest floor: the path widening toward us, fallen leaves
    const fl = pk(L, ['#7f9a5f', '#6a854e'], ['#8f9a58', '#7a8448'], ['#3a4a3e', '#303e34'], ['#70866a', '#5f755a']);
    ground(g, fl); el('path', { d: `M800,${FLOOR} h320 l330,220 H440z`, fill: pk(L, '#cdbb8e', '#d4ac7c', '#4f4f48', '#a09a84'), opacity: .9 }, g);
    specks(g, 246, 30, ['#c9843f', '#e2a04c', '#8f5a34', shade(fl[1], .82)], .6, .9);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); rain(t); can.setAttribute('transform', `translate(${f1(Math.sin(t * .6) * 6)},${f1(Math.sin(t * .9) * 3)})`);
      shafts.forEach((s, i) => s.setAttribute('opacity', f2((L === 'day' ? .2 : .16) + .07 * Math.sin(t * .5 + i * 1.7))));
      ferns.forEach(([f, x], i) => f.setAttribute('transform', `rotate(${f2(Math.sin(t * 1.2 + i * 1.4) * 3)} ${x} 862)`));
      flies.forEach(o => { o.b.setAttribute('transform', `translate(${f1(o.x + Math.sin(t * .5 * o.s + o.p) * 70 + Math.sin(t * 1.3 + o.p * 2) * 16)},${f1(o.y + Math.cos(t * .4 * o.s + o.p * 1.7) * 50)})`); o.b.setAttribute('opacity', f2(Math.max(0, Math.sin(t * 1.6 * o.s + o.p * 3)) * .95 + .05)); }); };
    return R; } });

// ---------- desert fort: dunes, a Rajasthani fort on its hill, a camel caravan far away ----------
Story.place({ key: 'desert', name: 'Desert fort', words: ['desert', 'desert fort', 'registan', 'rajasthan', 'thar', 'dunes', 'रेगिस्तान', 'राजस्थान'], glow: '#e8b25a', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L === 'night' || L === 'evening', dark = L === 'night'; const up = sky(g, 0, 0, W, 640, L, 251);
    const fly = dark ? () => {} : birds(g, 2, 110, 252);
    // the far dune, and the caravan walking along its top
    const d0 = pk(L, '#ecd29a', '#e0a070', '#3a3a62', '#b3a890'), d1 = pk(L, '#e9c47c', '#dc9860', '#565070', '#b0a084'), d2 = pk(L, '#f0cf8c', '#e6a86c', '#6a6480', '#bcae90'), sh = pk(L, '#d3a85e', '#c07c4c', '#403c5c', '#98896e');
    const fa = ridgeFn(506, 18, 253, .04); ridge(g, fa, d0, 720);
    const cc = pk(L, '#7a5238', '#6a3e30', '#14142c', '#5a4a40'), camels = [0, 1, 2].map(i => { const c = el('g', {}, g); el('ellipse', { cx: 0, cy: -96, rx: 62, ry: 30, fill: cc }, c); el('path', { d: 'M-34,-116 q32,-58 64,0z', fill: cc }, c);
      el('path', { d: 'M-52,-100 q-34,-8 -46,-62', fill: 'none', stroke: cc, 'stroke-width': 18, 'stroke-linecap': 'round' }, c); el('ellipse', { cx: -108, cy: -168, rx: 24, ry: 12, fill: cc, transform: 'rotate(14 -108 -168)' }, c); el('path', { d: 'M60,-100 q16,10 12,34', fill: 'none', stroke: cc, 'stroke-width': 6, 'stroke-linecap': 'round' }, c);
      el('path', { d: 'M-26,-122 h52 l8,38 h-68z', fill: ['#e2574c', '#2f6fd6', '#f2c14e'][i] }, c);
      if (i === 0) { el('path', { d: 'M-14,-126 q14,-64 28,0z', fill: pk(L, '#f4efe6', '#f4d6b8', '#5a5a80', '#c9ccd2') }, c); el('circle', { cx: 0, cy: -170, r: 13, fill: '#e2574c' }, c); }
      return { c, legs: el('path', { fill: 'none', stroke: cc, 'stroke-width': 10, 'stroke-linecap': 'round' }, c) }; });
    // the hill and the fort
    el('path', { d: 'M560,690 Q730,530 846,448 L1494,448 Q1660,530 1800,690z', fill: pk(L, '#c79a62', '#b8754c', '#2c2a4c', '#948672') }, g); el('path', { d: 'M700,690 Q880,560 1010,500 L900,690z M1500,690 Q1560,560 1470,470 L1700,620 L1760,690z', fill: '#000', opacity: .08 }, g);
    const st = pk(L, '#e9bc64', '#e09a58', '#3a3660', '#b3a07c'), st2 = shade(st, .86), win = lit ? '#ffc86a' : shade(st, .55);
    // the palace above the wall, with its domes
    el('rect', { x: 1040, y: 250, width: 270, height: 110, fill: st2 }, g); for (const [dx, r] of [[1070, 30], [1175, 44], [1280, 30]]) { el('rect', { x: dx - r, y: 250 - r * .5, width: r * 2, height: r * .5 + 2, fill: st2 }, g); el('path', { d: `M${dx - r * 1.1},${250 - r * .5} q${r * 1.1},${-r * 1.5} ${r * 2.2},0z`, fill: st }, g); el('rect', { x: dx - 2, y: 250 - r * 1.5, width: 4, height: r * .5, fill: '#8a6a2a' }, g); }
    let jw = ''; for (let i = 0; i < 6; i++) jw += `M${1062 + i * 42},350 v-44 q11,-18 22,0 v44z`; el('path', { d: jw, fill: win }, g); el('rect', { x: 1034, y: 244, width: 282, height: 10, fill: st }, g);
    el('rect', { x: 1173, y: 126, width: 4, height: 58, fill: '#5a4334' }, g); const flag = el('path', { fill: '#f08a2d' }, g);
    // the long wall and its round towers
    el('rect', { x: 900, y: 350, width: 540, height: 100, fill: st }, g); let cr = ''; for (let i = 0; i < 27; i++) cr += `M${900 + i * 20},350 v-14 h11 v14z`; el('path', { d: cr, fill: st }, g);
    el('path', { d: 'M1140,450 v-56 q30,-36 60,0 v56z', fill: lit ? '#c9843a' : shade(st, .5) }, g);
    for (const bx of [900, 1080, 1260, 1440]) { el('path', { d: `M${bx - 46},456 V330 h92 V456 q-46,16 -92,0z`, fill: st2 }, g); el('rect', { x: bx - 52, y: 318, width: 104, height: 16, fill: st }, g); let c2 = ''; for (let i = 0; i < 5; i++) c2 += `M${bx - 52 + i * 22},318 v-14 h14 v14z`; el('path', { d: c2, fill: st }, g);
      el('rect', { x: bx - 5, y: 366, width: 10, height: 30, rx: 5, fill: win }, g); el('path', { d: `M${bx - 46},352 h92 M${bx - 46},420 h92`, stroke: '#000', 'stroke-width': 3, opacity: .08 }, g); if (dark) el('circle', { cx: bx, cy: 380, r: 70, fill: radial('#ffc86a', .4, .25) }, g); }
    // the nearer dunes, with their shadowed sides
    const fb = ridgeFn(650, 26, 254, .04), fc = ridgeFn(770, 20, 255, .04);
    ridge(g, fb, d1, 862); el('path', { d: `M300,${f1(fb(300))} Q520,${f1(fb(520) + 60)} 700,862 H120 Q260,760 300,${f1(fb(300))}z`, fill: sh, opacity: .45 }, g); el('path', { d: `M1500,${f1(fb(1500))} Q1640,${f1(fb(1640) + 70)} 1900,862 H1380 Q1480,760 1500,${f1(fb(1500))}z`, fill: sh, opacity: .4 }, g);
    ridge(g, fc, d2, 862); el('path', { d: `M880,${f1(fc(880))} Q1060,${f1(fc(1060) + 50)} 1240,862 H760 Q860,820 880,${f1(fc(880))}z`, fill: sh, opacity: .3 }, g);
    // a thorn tree and dry bushes at the edges
    const tc = pk(L, '#6a4a36', '#5a3a2c', '#1a1626', '#4f4038'), lf = pk(L, '#8fa85a', '#96944a', '#22342c', '#788a5c');
    el('path', { d: 'M150,862 q14,-120 -6,-220 q-30,-50 -80,-70 M146,660 q30,-50 90,-70 M140,700 q-50,-20 -90,-10', fill: 'none', stroke: tc, 'stroke-width': 16, 'stroke-linecap': 'round' }, g);
    const crown = el('g', {}, g); for (const [cx, cy, rx] of [[70, 560, 110], [236, 578, 100], [150, 530, 120], [40, 680, 60]]) el('ellipse', { cx, cy, rx, ry: rx * .32, fill: lf }, crown);
    for (const [bx, s] of [[1700, 1], [1840, .7], [330, .6]]) for (let i = 0; i < 6; i++) el('path', { d: `M${bx},862 l${f1((i - 2.5) * 22 * s)},${f1(-(60 - Math.abs(i - 2.5) * 10) * s)}`, stroke: i % 2 ? lf : shade(lf, .8), 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
    // the sand we stand on, wind ripples in it
    ground(g, [d2, shade(d2, .9)]);
    let rp = ''; const rr = rnd(256); for (let i = 0; i < 16; i++) { const x = rr() * 1700, y = 884 + rr() * 180, w = 120 + rr() * 200; rp += `M${f1(x)},${f1(y)} q${f1(w / 4)},-10 ${f1(w / 2)},0 t${f1(w / 2)},0`; } el('path', { d: rp, fill: 'none', stroke: sh, 'stroke-width': 4, opacity: .5, 'stroke-linecap': 'round' }, g);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); fly(t); rain(t); flag.setAttribute('d', pennantD(1177, 128, t, 0, 1.3)); crown.setAttribute('transform', `rotate(${f2(Math.sin(t * .8) * 1.2)} 150 640)`);
      camels.forEach((o, i) => { const x = ((560 + i * 96 - t * 5) % 2300 + 2300) % 2300 - 190, s = .46, w = t * 2.6 + i * 1.3, a = Math.sin(w) * 12, b = Math.sin(w + 1.6) * 12;
        o.c.setAttribute('transform', `translate(${f1(x)},${f1(fa(Math.max(0, Math.min(W, x))) + 4 + Math.abs(Math.sin(w)) * 2)}) scale(${s})`); o.legs.setAttribute('d', `M-40,-76 l${f1(a)},76 M-22,-76 l${f1(-a)},76 M34,-76 l${f1(b)},76 M50,-76 l${f1(-b)},76`); }); };
    return R; } });

// ---------- hill town in the snow: roofs under snow, a church tower with a clock, pines, the ridge railing ----------
Story.place({ key: 'snowtown', name: 'Snowy hill town', words: ['hill town', 'snowy town', 'snow town', 'shimla', 'manali', 'mussoorie', 'kufri', 'mall road', 'pahadi shehar', 'शिमला', 'मनाली', 'मसूरी', 'कुफ़री', 'पहाड़ी शहर'], glow: '#a9c8e8', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = L === 'night' || L === 'evening', dark = L === 'night'; const up = sky(g, 0, 0, W, 600, L, 261);
    const snow = pk(L, '#f6fafe', '#ffe9dc', '#b4bee6', '#d6dde6'), snow2 = pk(L, '#dfeaf6', '#f6cdbc', '#8f9acc', '#bcc6d2'), far = pk(L, '#b4c8e2', '#cf9a98', '#2b2f5e', '#8a9aae');
    // far peaks, white on top
    const P = [[0, 380], [170, 250], [330, 350], [520, 200], [700, 330], [900, 240], [1090, 350], [1290, 210], [1480, 340], [1680, 250], [1920, 360]];
    el('path', { d: 'M' + P.map(p => p.join(',')).join(' L') + ' L1920,620 L0,620Z', fill: far }, g);
    for (let i = 1; i < P.length - 1; i += 2) { const [x, y] = P[i], a = P[i - 1], b = P[i + 1], k = .5, lx = lerp(x, a[0], k), ly = lerp(y, a[1], k), rx = lerp(x, b[0], k), ry = lerp(y, b[1], k);
      el('path', { d: `M${x},${y} L${f1(lx)},${f1(ly)} l${f1((x - lx) * .4)},-8 l${f1((x - lx) * .25)},26 l${f1((rx - x) * .3)},-20 l${f1((rx - x) * .3)},22 L${f1(rx)},${f1(ry)}Z`, fill: snow }, g); }
    // the town's hill, and small pines along it
    const fa = ridgeFn(400, 30, 262, .05), pc = pk(L, '#2f6b4f', '#4a5f42', '#102a22', '#2f5547'); ridge(g, fa, snow2, 700);
    for (let i = 0; i < 10; i++) { const x = 40 + i * 205 + (i % 3) * 30; pine(g, x, fa(x) + 26, .42 + (i % 3) * .08, pc, snow); }
    // houses in two rows; chimneys smoke
    const WC = ['#c9463c', '#3f8f8f', '#f2c14e', '#5f9a6a', '#e9dcc3', '#8e5a9a', '#e58a4c'], smokes = [], rh = rnd(263);
    const house = (x, base, w, h, c, chim) => { const wc = dim(L, c), rf = h * .55; el('rect', { x, y: base - h, width: w, height: h, fill: wc }, g);
      if (chim) { el('rect', { x: x + w * .68, y: base - h - rf * .9, width: 16, height: rf * .7, fill: dim(L, '#8a5a4a') }, g); el('rect', { x: x + w * .68 - 3, y: base - h - rf * .9 - 6, width: 22, height: 8, rx: 3, fill: snow }, g); smokes.push([x + w * .68 + 8, base - h - rf * .9 - 8]); }
      el('path', { d: `M${x - 12},${base - h} L${x + w / 2},${base - h - rf} L${x + w + 12},${base - h}z`, fill: dim(L, '#6a5560') }, g);
      el('path', { d: `M${x - 16},${base - h + 2} L${x + w / 2},${base - h - rf - 8} L${x + w + 16},${base - h + 2} l-10,8 L${x + w / 2},${base - h - rf + 14} L${x - 6},${base - h + 10}z`, fill: snow }, g);
      const wy = base - h * .66; for (const k of [.2, .62]) el('rect', { x: x + w * k, y: wy, width: w * .2, height: h * .3, rx: 2, fill: lit && rh() > .25 ? '#ffd98a' : dark ? '#2a3058' : dim(L, '#5a6a88') }, g); };
    [[90, 452, 110, 64, 0], [330, 438, 96, 60, 2], [560, 446, 120, 66, 1], [1010, 440, 104, 62, 4], [1250, 430, 116, 68, 3], [1470, 444, 100, 60, 6], [1700, 450, 112, 64, 0]].forEach(([x, b, w, h, c], i) => house(x, b, w, h, WC[c], i === 2));
    ridge(g, ridgeFn(486, 12, 264, .1), snow, 700);
    [[200, 566, 170, 96, 1], [450, 574, 150, 90, 5], [1050, 570, 180, 100, 2], [1310, 580, 160, 92, 0], [1560, 572, 170, 98, 3]].forEach(([x, b, w, h, c], i) => house(x, b, w, h, WC[c], i === 0 || i === 3));
    // the church: a yellow tower with a clock and a spire, the hall beside it
    const ch = dim(L, '#f2d27a'), ch2 = shade(ch, .86);
    el('rect', { x: 668, y: 470, width: 170, height: 110, fill: ch }, g); el('path', { d: 'M654,472 L753,400 L852,472z', fill: dim(L, '#6a5560') }, g); el('path', { d: 'M648,476 L753,390 L858,476 l-12,6 L753,412 L660,482z', fill: snow }, g);
    let gw = ''; for (let i = 0; i < 3; i++) gw += `M${690 + i * 46},566 v-50 q11,-20 22,0 v50z`; el('path', { d: gw, fill: lit ? '#ffd98a' : dim(L, '#5a6a88') }, g);
    el('rect', { x: 830, y: 300, width: 84, height: 280, fill: ch2 }, g); el('rect', { x: 822, y: 290, width: 100, height: 14, fill: snow }, g); el('path', { d: 'M826,292 L872,150 L918,292z', fill: dim(L, '#6a5560') }, g); el('path', { d: 'M850,216 L872,150 L894,216 l-10,12 l-12,-12 l-12,12z', fill: snow }, g);
    el('rect', { x: 870, y: 116, width: 4, height: 40, fill: '#5a4334' }, g); el('rect', { x: 860, y: 128, width: 24, height: 4, fill: '#5a4334' }, g);
    el('circle', { cx: 872, cy: 350, r: 30, fill: '#23262f' }, g); el('circle', { cx: 872, cy: 350, r: 24, fill: lit ? '#fff7dc' : '#f4efe6' }, g); const hh = el('path', { stroke: '#23262f', 'stroke-width': 5, 'stroke-linecap': 'round' }, g), mm = el('path', { stroke: '#23262f', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M858,470 v-54 q14,-22 28,0 v54z', fill: lit ? '#ffd98a' : dim(L, '#5a6a88') }, g);
    const smoke = smokes.map(() => [0, 1].map(() => el('ellipse', { fill: '#fff' }, g)));
    // the clean snow slope behind us, a few snowy bushes, the big pines at the edges
    ridge(g, ridgeFn(590, 10, 265, .1), snow, 862); for (const [bx, by, r] of [[300, 660, 40], [1620, 650, 46], [1500, 690, 30], [420, 700, 28]]) { el('ellipse', { cx: bx, cy: by, rx: r * 1.5, ry: r, fill: snow2 }, g); el('ellipse', { cx: bx - 4, cy: by - r * .3, rx: r * 1.2, ry: r * .62, fill: snow }, g); }
    const pc2 = pk(L, '#2a6048', '#3a5a40', '#12302a', '#2a5042'); pine(g, 110, 856, 2.3, pc2, snow); pine(g, 1820, 856, 2.5, pc2, snow); pine(g, 1660, 800, 1.1, shade(pc2, 1.1), snow);
    // the ridge railing, old lamps on it, snow lying along the top
    const ir = dim(L, '#2f4a44'); let bars = ''; for (let x = 20; x < W; x += 48) bars += `M${x},736 V838`; el('path', { d: bars, stroke: ir, 'stroke-width': 6 }, g); el('rect', { x: 0, y: 722, width: W, height: 16, fill: ir }, g); el('rect', { x: 0, y: 832, width: W, height: 10, fill: ir }, g);
    for (const lx of [330, 1115]) { lampGlow(g, lx, 420, 300, lit); el('rect', { x: lx - 7, y: 470, width: 14, height: 392, fill: ir }, g); el('rect', { x: lx - 16, y: 706, width: 32, height: 156, fill: ir }, g); el('path', { d: `M${lx - 24},470 l6,-70 h36 l6,70z`, fill: lit ? '#fff1c4' : '#e3e7ee' }, g); el('path', { d: `M${lx - 24},470 l6,-70 h36 l6,70z M${lx},400 v70`, fill: 'none', stroke: ir, 'stroke-width': 5 }, g); el('path', { d: `M${lx - 32},402 q32,-40 64,0z`, fill: snow }, g); }
    el('rect', { x: 0, y: 838, width: W, height: 24, fill: snow2 }, g);
    // snow on the ground, footprints
    ground(g, [snow, snow2]); specks(g, 266, 16, [snow2, shade(snow2, .94)], .6, 2.2);
    for (let i = 0; i < 9; i++) el('ellipse', { cx: 300 + i * 150 + (i % 2) * 30, cy: 1010 - (i % 2) * 34 - i * 6, rx: 20, ry: 7, fill: shade(snow2, .86), opacity: .7, transform: `rotate(-8 ${300 + i * 150} 1000)` }, g);
    const rain = wet(g, L);
    R.people = el('g', {}, g);
    R.update = t => { up(t); rain(t); const a = t * .1 + 4, b = t * .008 + 2.9; hh.setAttribute('d', `M872,350 l${f1(Math.sin(b) * 12)},${f1(-Math.cos(b) * 12)}`); mm.setAttribute('d', `M872,350 l${f1(Math.sin(a) * 19)},${f1(-Math.cos(a) * 19)}`);
      smoke.forEach((ps, k) => ps.forEach((s, i) => { const f = (t * .13 + i / 2 + k * .3) % 1; set(s, { cx: f1(smokes[k][0] + f * 46 + Math.sin(t * .6 + i * 2 + k) * 8), cy: f1(smokes[k][1] - f * 110), rx: f1(9 + f * 22), ry: f1(7 + f * 14), opacity: f2((1 - f) * .5) }); })); };
    return R; } });

})();
