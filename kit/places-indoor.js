// Scriptly: twenty indoor places. Same rules as kit/sets.js:
// furniture and walls sit against the back, above the floor line (y 860); people stand in front of everything.
// The wall behind the heads (y 480 to 700) is kept calm so faces stand out. Lamps come on in the evening and at night.
(function () {
const rc = (g, x, y, w, h, fill, o) => el('rect', Object.assign({ x, y, width: w, height: h, fill }, o), g);
const ci = (g, cx, cy, r, fill, o) => el('circle', Object.assign({ cx, cy, r, fill }, o), g);
const ov = (g, cx, cy, rx, ry, fill, o) => el('ellipse', Object.assign({ cx, cy, rx, ry, fill }, o), g);
const pa = (g, d, fill, o) => el('path', Object.assign({ d, fill }, o), g);
const ln = (g, d, stroke, sw, o) => el('path', Object.assign({ d, stroke, 'stroke-width': sw, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, o), g);
const isLit = L => L === 'evening' || L === 'night';
const PAL = ['#e2574c', '#f2c14e', '#3f8f7a', '#2f6fd6', '#f4efe6', '#8e44ad'];
// a scalloped edge drawn right to left: n dips of the given depth across width w
const scal = (w, n, d) => { let s = ''; for (let i = 0; i < n; i++) s += `q${-w / n / 2},${d} ${-w / n},0 `; return s; };
// a rounded rectangle as a sub-path (used to cut window holes into a wall with fill-rule evenodd)
const hole = (x, y, w, h, r) => `M${x + r},${y} h${w - 2 * r} a${r},${r} 0 0 1 ${r},${r} v${h - 2 * r} a${r},${r} 0 0 1 ${-r},${r} h${-(w - 2 * r)} a${r},${r} 0 0 1 ${-r},${-r} v${-(h - 2 * r)} a${r},${r} 0 0 1 ${r},${-r}z`;
// a ceiling fan hanging down to y; returns its update
const fan = (g, x, y, s = 1, col = '#8a7a6a') => { rc(g, x - 4, 0, 8, y, '#6a6f7a'); const b = [0, 1, 2].map(() => pa(g, '', col)); ov(g, x, y, 30 * s, 12 * s, shade(col, .7));
  return t => b.forEach((p, i) => { const a = t * 9 + i * 2.0944, dx = Math.cos(a) * 150 * s, dy = Math.sin(a) * 16 * s;
    p.setAttribute('d', `M${x},${y - 6 * s} L${x + dx},${y + dy - 9 * s} L${x + dx * 1.05},${y + dy + 9 * s} L${x},${y + 6 * s}z`); }); };
// a wall clock; returns its update
const clock = (g, x, y, r, rim = '#5a3d2b', off = 0) => { ci(g, x, y, r, '#f4efe6', { stroke: rim, 'stroke-width': r * .16 });
  const h = ln(g, '', '#23262f', Math.max(3, r * .12)), m = ln(g, '', '#23262f', Math.max(2, r * .08));
  return t => { const a = t * .1 + off * 5, b = 1 + off + t * .008; h.setAttribute('d', `M${x},${y} l${Math.sin(b) * r * .45},${-Math.cos(b) * r * .45}`); m.setAttribute('d', `M${x},${y} l${Math.sin(a) * r * .7},${-Math.cos(a) * r * .7}`); }; };
// a tube light on the ceiling or wall
const tube = (g, x, y, w, on) => { if (on) ov(g, x, y + 10, w * .9, 170, radial('#fffbe6', .5, .25)); rc(g, x - w / 2 - 10, y - 8, w + 20, 12, '#aab2c0', { rx: 4 }); rc(g, x - w / 2, y + 2, w, 12, on ? '#fffdf0' : '#f1f4f8', { rx: 6 }); };
// rising steam; returns its update
const steam = (g, x, y, n = 2) => { const s = []; for (let i = 0; i < n; i++) s.push(ln(g, '', '#fff', 6));
  return t => s.forEach((p, i) => { const f = (t * .45 + i / n) % 1, x0 = x + (i - (n - 1) / 2) * 22, w = 10 * Math.sin(t * 2 + i); p.setAttribute('d', `M${x0},${y - f * 70} q${w},-16 0,-32 q${-w},-14 0,-28`); p.setAttribute('opacity', (1 - f) * .5); }); };
// colours of the land seen through a moving window
const OUT = { day: { far: '#9db7cf', hill: '#8fc79a', field: '#7fc487', tree: '#4f9a63', wood: '#6a4a36', build: '#8fa9c4', win: '#dfeefa' },
  evening: { far: '#b8706a', hill: '#a9765f', field: '#b98f5a', tree: '#5f7f4f', wood: '#5a3d2b', build: '#a9685f', win: '#ffd98a' },
  night: { far: '#2a2c55', hill: '#1f2a4a', field: '#17223c', tree: '#184a38', wood: '#1a1a2a', build: '#23264d', win: '#ffd98a' },
  rain: { far: '#6f7d90', hill: '#5f8f72', field: '#4f7f62', tree: '#3f7a55', wood: '#4a4038', build: '#66748a', win: '#dfeefa' } };

// ---------- bedroom: a bed against the wall, a window with curtains, a wardrobe ----------
Story.place({ key: 'bedroom', name: 'Bedroom', words: ['bedroom', 'bed room', 'sone ka kamra', 'bistar', 'बेडरूम', 'शयनकक्ष', 'बिस्तर'], glow: '#b48ad6', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}, warm = isLit(L);
    rc(g, 0, 0, W, FLOOR, grad(warm ? ['#cbb9de', '#b49fcc'] : ['#ece2f5', '#dccdeb']));
    for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) ci(g, 60 + i * 120 + (j % 2) * 60, 60 + j * 120, 6, '#fff', { opacity: .25 });
    rc(g, 0, 796, W, 64, warm ? '#a58fc0' : '#c8b8de');
    const up = windowPane(g, 130, 170, 340, 360, L, 51);
    const curt = [pa(g, '', '#f29bb5'), pa(g, '', '#f29bb5')]; rc(g, 70, 132, 460, 18, '#8a5a3c', { rx: 9 });
    // a toy chest with a teddy under the window
    rc(g, 170, 700, 260, 160, '#d9b98a', { rx: 10 }); rc(g, 160, 690, 280, 24, '#c9a070', { rx: 8 }); rc(g, 280, 764, 40, 14, '#8a5a3c', { rx: 6 });
    const td = el('g', { transform: 'translate(300,690) scale(.8)' }, g);
    ci(td, -26, -128, 13, '#b57a44'); ci(td, 26, -128, 13, '#b57a44'); ci(td, -42, -50, 16, '#b57a44'); ci(td, 42, -50, 16, '#b57a44'); ci(td, 0, -44, 44, '#c58b52'); ci(td, 0, -100, 34, '#c58b52');
    ci(td, 0, -92, 14, '#e9c9a0'); ci(td, -12, -108, 4, '#23262f'); ci(td, 12, -108, 4, '#23262f'); ci(td, 0, -96, 4, '#23262f'); ci(td, -28, -8, 18, '#b57a44'); ci(td, 28, -8, 18, '#b57a44');
    // pictures and a clock
    frame(g, 800, 150, 220, 170, '#f6c7d4', '#ffd98a'); frame(g, 1070, 170, 170, 150, '#9cc3e6', '#b7e0c2');
    const ck = clock(g, 1500, 270, 50, '#7d5aa0');
    // the bed: padded headboard, pillows, quilt (seen from the foot end)
    rc(g, 720, 440, 680, 340, '#5f4a8a', { rx: 70 }); rc(g, 752, 472, 616, 290, '#7460a3', { rx: 50 });
    for (const bx of [870, 1060, 1250]) ci(g, bx, 540, 8, '#5f4a8a');
    rc(g, 700, 690, 720, 140, '#f4efe6', { rx: 28 });
    for (const px of [770, 1080]) { rc(g, px, 622, 270, 100, '#fffaf3', { rx: 38 }); rc(g, px + 24, 702, 222, 10, '#000', { rx: 5, opacity: .06 }); }
    rc(g, 690, 724, 740, 116, '#d9608f', { rx: 26 }); rc(g, 690, 724, 740, 36, '#f6c7d4', { rx: 18 });
    for (let i = 0; i < 9; i++) pa(g, `M${740 + i * 80},800 l22,-22 l22,22 l-22,22z`, '#fff', { opacity: .18 });
    for (const fx of [716, 1380]) rc(g, fx, 836, 24, 26, '#5a3d2b');
    // bedside tables, a lamp, an alarm clock
    lampGlow(g, 1500, 560, 320, warm);
    for (const nx of [556, 1434]) { rc(g, nx, 700, 140, 160, '#8a5a3c', { rx: 10 }); for (const dy of [722, 786]) { rc(g, nx + 14, dy, 112, 52, '#7a5137', { rx: 6 }); ci(g, nx + 70, dy + 26, 7, '#f2c14e'); } }
    rc(g, 1496, 620, 16, 80, '#5a3d2b'); pa(g, 'M1444,624 l30,-100 h60 l30,100z', warm ? '#fff1c4' : '#f4e2b8');
    ci(g, 606, 668, 30, '#e2574c'); ci(g, 606, 668, 21, '#f4efe6'); ln(g, 'M606,668 v-13 M606,668 h9', '#23262f', 4); rc(g, 644, 682, 44, 18, '#2f6fd6', { rx: 4 });
    // wardrobe with a mirror door
    rc(g, 1620, 220, 270, 640, '#8a5a3c', { rx: 10 }); rc(g, 1636, 240, 114, 596, '#9c6a48', { rx: 6 }); rc(g, 1760, 240, 114, 596, '#9c6a48', { rx: 6 });
    rc(g, 1776, 270, 82, 340, grad(['#eef8fc', '#c9dfea']), { rx: 6 }); ln(g, 'M1792,560 l44,-240 M1816,580 l26,-140', '#fff', 8, { opacity: .6 });
    rc(g, 1736, 500, 8, 70, '#f2c14e', { rx: 4 }); rc(g, 1766, 640, 8, 70, '#f2c14e', { rx: 4 });
    floorBand(g, ['#c9a57a', '#b08a60'], '#000', .08);
    ov(g, 960, 985, 700, 76, '#8e6bbf', { opacity: .45 }); ov(g, 960, 985, 620, 60, 'none', { stroke: '#fff', 'stroke-width': 6, opacity: .4 });
    R.people = el('g', {}, g);
    R.update = t => { up(t); ck(t); const sw = Math.sin(t * 1.1) * 8;
      curt[0].setAttribute('d', `M84,148 h120 q${-28 + sw},200 ${-46 + sw},410 h-74z`); curt[1].setAttribute('d', `M516,148 h-120 q${28 - sw},200 ${46 - sw},410 h74z`); };
    return R; } });

// ---------- dining room: a laid table against the wall, a crockery cabinet, a hanging lamp ----------
Story.place({ key: 'dining', name: 'Dining room', words: ['dining room', 'dining', 'dining table', 'dinner table', 'khane ki mez', 'khane ka kamra', 'डाइनिंग', 'खाने की मेज़'], glow: '#e9a15b', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}, warm = isLit(L);
    rc(g, 0, 0, W, FLOOR, grad(warm ? ['#ecd0a3', '#dcb682'] : ['#fbeed6', '#f1dcb6']));
    rc(g, 0, 610, W, 250, warm ? '#7fa39a' : '#9cc0b4'); rc(g, 0, 600, W, 14, '#5f8f84');
    for (let i = 0; i < 12; i++) rc(g, 20 + i * 160, 640, 130, 190, 'none', { stroke: '#fff', 'stroke-width': 4, opacity: .2, rx: 6 });
    const up = windowPane(g, 110, 170, 380, 320, L, 53);
    pa(g, `M70,118 h460 v56 ${scal(460, 6, 34)}z`, '#e2574c'); rc(g, 60, 108, 480, 18, '#8a5a3c', { rx: 9 });
    frame(g, 610, 190, 200, 150, '#ffd98a', '#f08a5d'); frame(g, 1120, 190, 220, 150, '#b7e0c2', '#9cc3e6');
    const ck = clock(g, 1410, 300, 42);
    // crockery cabinet
    rc(g, 1500, 240, 370, 620, '#7a5137', { rx: 12 }); rc(g, 1484, 226, 402, 26, '#5a3d2b', { rx: 8 });
    for (const dx of [1520, 1690]) rc(g, dx, 276, 160, 290, warm ? '#f6e6bd' : '#e8f1f2', { rx: 6 });
    for (let i = 0; i < 4; i++) { const px = 1560 + i * 84; ci(g, px, 334, 30, '#fff', { stroke: '#9cc3e6', 'stroke-width': 6 }); ci(g, px, 334, 12, '#9cc3e6', { opacity: .5 });
      rc(g, px - 20, 426, 40, 36, PAL[i], { rx: 8 }); ln(g, `M${px + 20},436 q14,8 0,18`, PAL[i], 5); }
    rc(g, 1540, 520, 90, 36, '#f4efe6', { rx: 14 }); rc(g, 1552, 506, 66, 14, '#f4efe6', { rx: 7 }); pa(g, 'M1700,556 q-10,-60 44,-64 q54,4 44,64z', '#f6c7d4'); ln(g, 'M1786,516 q34,-10 36,20', '#f6c7d4', 9); ci(g, 1744, 488, 8, '#e2574c');
    for (const sy of [370, 466, 560]) rc(g, 1516, sy, 338, 8, '#5a3d2b');
    rc(g, 1684, 276, 6, 290, '#7a5137');
    for (const dx of [1520, 1690]) { rc(g, dx, 590, 160, 250, '#8f6243', { rx: 6 }); ci(g, dx === 1520 ? 1660 : 1710, 715, 8, '#f2c14e'); }
    // the hanging lamp over the table
    lampGlow(g, 960, 280, 400, warm);
    rc(g, 957, 0, 6, 160, '#23262f'); pa(g, 'M870,262 q90,-150 180,0z', '#d9a441'); ov(g, 960, 262, 62, 14, warm ? '#fff1c4' : '#f4e2b8');
    // chairs at the ends, side on
    for (const [bx, sx, lx] of [[430, 430, 524], [1470, 1380, 1380]]) { rc(g, bx, 520, 20, 340, '#8a5a3c', { rx: 8 }); rc(g, sx, 716, 110, 22, '#8a5a3c', { rx: 8 }); rc(g, lx, 736, 16, 124, '#8a5a3c'); rc(g, sx + 6, 698, 98, 20, '#e2574c', { rx: 9 }); }
    // the table with a cloth, and dinner on it
    for (const lx of [590, 1306]) rc(g, lx, 780, 24, 80, '#7a5137');
    pa(g, `M540,694 h840 v76 ${scal(840, 12, 24)}z`, '#f4efe6'); rc(g, 540, 738, 840, 10, '#e2574c', { opacity: .65 });
    rc(g, 520, 680, 880, 22, '#a06a44', { rx: 10 });
    pa(g, 'M580,636 h120 q-6,44 -60,44 q-54,0 -60,-44z', '#3f8f7a'); ci(g, 618, 628, 20, '#f08a3c'); ci(g, 652, 624, 20, '#e2574c'); ci(g, 672, 634, 16, '#f2c14e');
    pa(g, 'M738,680 v-66 q0,-16 16,-16 h20 q16,0 16,16 v66z', '#c9ccd6'); ln(g, 'M790,620 q26,6 14,40', '#c9ccd6', 8);
    for (const gx of [826, 1078]) { rc(g, gx, 640, 28, 40, '#dde2ea', { rx: 5 }); rc(g, gx, 640, 28, 8, '#aab2c0', { rx: 4 }); }
    rc(g, 900, 628, 120, 52, '#c9ccd6', { rx: 14 }); rc(g, 890, 616, 140, 16, '#aab2c0', { rx: 8 }); ci(g, 960, 610, 9, '#23262f'); rc(g, 880, 642, 16, 10, '#23262f', { rx: 4 }); rc(g, 1024, 642, 16, 10, '#23262f', { rx: 4 });
    const st = steam(g, 960, 598, 2);
    for (let i = 0; i < 4; i++) rc(g, 1130, 670 - i * 9, 120, 9, '#fff', { rx: 4, stroke: '#9cc3e6', 'stroke-width': 2 });
    rc(g, 1276, 632, 84, 48, '#e2574c', { rx: 12 }); rc(g, 1270, 622, 96, 14, '#c9463c', { rx: 7 });
    floorBand(g, ['#c9a57a', '#b08a60'], '#000', .08);
    pa(g, 'M330,925 h1260 l70,125 h-1400z', '#3f8f7a', { opacity: .3 }); pa(g, 'M368,940 h1184 l52,95 h-1288z', 'none', { stroke: '#fff', 'stroke-width': 5, opacity: .3 });
    R.people = el('g', {}, g);
    R.update = t => { up(t); ck(t); st(t); };
    return R; } });

// ---------- office: a glass cabin, desks with computers, a whiteboard ----------
Story.place({ key: 'office', name: 'Office', words: ['office', 'daftar', 'workplace', 'company', 'ऑफिस', 'ऑफ़िस', 'दफ़्तर', 'दफ्तर'], glow: '#6f9fd8', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}, on = L !== 'day', dark = isLit(L);
    rc(g, 0, 0, W, FLOOR, grad(['#eef2f7', '#dbe3ee'])); rc(g, 0, 0, W, 56, '#cfd8e3'); rc(g, 0, 806, W, 54, '#c3cedd');
    for (const lx of [330, 960, 1590]) tube(g, lx, 56, 260, on);
    const up = windowPane(g, 1480, 160, 340, 290, L, 55);
    for (let i = 0; i < 5; i++) rc(g, 1480, 160 + i * 18, 340, 10, '#f4f6fa', { opacity: .85 });
    // the manager's glass cabin
    rc(g, 60, 200, 480, 660, '#3a4a63', { rx: 8 }); rc(g, 76, 262, 448, 598, dark ? '#f1e3bd' : '#dcecf5');
    if (dark) rc(g, 76, 262, 448, 598, radial('#ffd98a', .7, .5));
    rc(g, 120, 640, 160, 220, '#3a4a63', { opacity: .3, rx: 30 }); rc(g, 96, 730, 220, 130, '#3a4a63', { opacity: .35 }); frame(g, 110, 300, 130, 100, '#9cc3e6', '#f4efe6');
    rc(g, 76, 262, 448, 598, '#cfe6f5', { opacity: .45 }); for (let i = 0; i < 9; i++) rc(g, 76, 270 + i * 22, 448, 8, '#fff', { opacity: .4 });
    rc(g, 76, 700, 174, 160, '#fff', { opacity: .45 }); rc(g, 422, 700, 102, 160, '#fff', { opacity: .45 });
    for (const mx of [250, 410]) rc(g, mx, 262, 12, 598, '#3a4a63'); rc(g, 392, 560, 10, 70, '#c9ccd6', { rx: 5 });
    txt(g, 300, 244, 'MANAGER', { 'text-anchor': 'middle', 'font-size': 28, fill: '#f4efe6', 'letter-spacing': 5 });
    // whiteboard with a chart, and a clock
    rc(g, 690, 150, 500, 280, '#b8c2d0', { rx: 10 }); rc(g, 702, 162, 476, 256, '#ffffff', { rx: 4 });
    for (let i = 0; i < 4; i++) rc(g, 740 + i * 56, 360 - [60, 96, 78, 140][i], 36, [60, 96, 78, 140][i], ['#9cc3e6', '#2f6fd6', '#9cc3e6', '#3f8f7a'][i], { rx: 4 });
    ln(g, 'M730,366 h240', '#23262f', 4); ln(g, 'M1000,350 l50,-50 l40,24 l60,-90', '#e2574c', 7); pa(g, 'M1150,216 l10,36 l-34,-12z', '#e2574c');
    for (let i = 0; i < 3; i++) rc(g, 1010 + i * 52, 350, 42, 42, ['#ffd98a', '#f6c7d4', '#b7e0c2'][i]);
    rc(g, 860, 430, 160, 10, '#8f97a8', { rx: 5 }); rc(g, 880, 422, 34, 8, '#e2574c', { rx: 4 }); rc(g, 924, 422, 34, 8, '#2f6fd6', { rx: 4 });
    const ck = clock(g, 1330, 250, 48, '#3a4a63');
    // two desks with computers
    const scr = [];
    for (const dx of [620, 1050]) { rc(g, dx, 716, 380, 144, '#e3e9f1'); rc(g, dx + 230, 734, 130, 50, '#cfd8e3', { rx: 6 }); rc(g, dx + 230, 794, 130, 50, '#cfd8e3', { rx: 6 }); rc(g, dx + 276, 752, 38, 8, '#8f97a8', { rx: 4 }); rc(g, dx + 276, 812, 38, 8, '#8f97a8', { rx: 4 });
      rc(g, dx - 10, 696, 400, 22, '#c9a77a', { rx: 6 });
      rc(g, dx + 160, 672, 16, 26, '#5f6b7d'); rc(g, dx + 128, 690, 80, 8, '#5f6b7d', { rx: 4 }); rc(g, dx + 76, 566, 184, 112, '#2b3140', { rx: 10 }); scr.push(rc(g, dx + 86, 576, 164, 88, dark ? '#9fcbf5' : '#7fa9d6', { rx: 4 }));
      for (let i = 0; i < 4; i++) rc(g, dx + 98, 590 + i * 16, [90, 120, 70, 104][i], 6, '#fff', { opacity: .45, rx: 3 });
      rc(g, dx + 20, 662, 44, 34, dx === 620 ? '#e2574c' : '#f2c14e', { rx: 6 }); for (let i = 0; i < 3; i++) rc(g, dx + 286, 686 - i * 10, 86, 9, ['#f4efe6', '#9cc3e6', '#f6c7d4'][i], { rx: 2 }); }
    rc(g, 1016, 600, 18, 260, '#aebbd0', { rx: 6 });
    // filing cabinet, printer and water cooler
    rc(g, 1490, 580, 200, 280, '#aab4c4', { rx: 8 }); for (let i = 0; i < 3; i++) { rc(g, 1504, 596 + i * 86, 172, 74, '#bcc6d4', { rx: 6 }); rc(g, 1568, 624 + i * 86, 44, 10, '#6f7a8c', { rx: 5 }); }
    rc(g, 1510, 520, 160, 60, '#e9edf3', { rx: 10 }); rc(g, 1530, 504, 120, 20, '#fff', { rx: 3 }); rc(g, 1540, 548, 100, 8, '#5f6b7d', { rx: 4 });
    rc(g, 1740, 600, 120, 260, '#e9edf3', { rx: 12 }); rc(g, 1756, 470, 88, 130, '#8fc7f0', { rx: 26, opacity: .8 }); rc(g, 1782, 590, 36, 16, '#2f6fd6'); ci(g, 1780, 660, 9, '#2f6fd6'); ci(g, 1820, 660, 9, '#e2574c');
    const bub = [0, 1, 2].map(() => ci(g, 0, 0, 5, '#fff', { opacity: .7 }));
    floorBand(g, ['#9fb0c6', '#8697ae'], '#000', .08);
    plant(g, 1884, 792, .8, '#f4efe6');
    R.people = el('g', {}, g);
    R.update = t => { up(t); ck(t); scr.forEach((s, i) => s.setAttribute('opacity', .9 + .1 * Math.sin(t * 3 + i * 2)));
      bub.forEach((b, i) => { const f = (t * .35 + i / 3) % 1; b.setAttribute('cx', 1784 + i * 16 + Math.sin(t * 3 + i) * 4); b.setAttribute('cy', 584 - f * 96); b.setAttribute('opacity', (1 - f) * .7); }); };
    return R; } });

// ---------- classroom: a blackboard, wooden benches along the wall, fans ----------
Story.place({ key: 'classroom', name: 'Classroom', words: ['classroom', 'class room', 'class', 'kaksha', 'school classroom', 'school class', 'क्लासरूम', 'क्लास', 'कक्षा'], glow: '#7fb8c9', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, on = L !== 'day';
    rc(g, 0, 0, W, FLOOR, grad(['#fdf3d6', '#f6e3b4'])); rc(g, 0, 606, W, 254, '#8fc3d1'); rc(g, 0, 598, W, 12, '#4f8fa3');
    tube(g, 960, 70, 300, on);
    const f1 = fan(g, 300, 112, .85), f2 = fan(g, 1560, 112, .85);
    const up = windowPane(g, 90, 190, 290, 330, L, 57);
    for (let i = 1; i < 6; i++) if (i !== 3) rc(g, 90 + i * 48.3 - 3, 190, 6, 330, '#6a6f7a');
    // the blackboard
    rc(g, 470, 150, 980, 340, '#7a5137', { rx: 10 }); rc(g, 490, 170, 940, 300, grad(['#2f4f46', '#274239']));
    txt(g, 540, 250, 'A  B  C  D', { 'font-size': 56, fill: '#f4efe6', opacity: .9, 'font-weight': 600 }); txt(g, 540, 340, '2 + 2 = 4', { 'font-size': 52, fill: '#ffd98a', opacity: .9, 'font-weight': 600 });
    txt(g, 1390, 222, 'Mon', { 'font-size': 30, fill: '#f4efe6', opacity: .8, 'text-anchor': 'end', 'font-weight': 600 });
    ci(g, 1180, 330, 46, 'none', { stroke: '#f4efe6', 'stroke-width': 5, opacity: .8 }); for (let i = 0; i < 8; i++) ln(g, `M${1180 + Math.cos(i * .785) * 60},${330 + Math.sin(i * .785) * 60} l${Math.cos(i * .785) * 22},${Math.sin(i * .785) * 22}`, '#f4efe6', 5, { opacity: .8 });
    ln(g, 'M560,420 h300', '#f4efe6', 4, { opacity: .5 }); ln(g, 'M560,444 h220', '#f4efe6', 4, { opacity: .5 });
    rc(g, 620, 490, 680, 14, '#5a3d2b', { rx: 6 }); rc(g, 660, 478, 60, 14, '#8a5a3c', { rx: 4 }); rc(g, 660, 474, 60, 6, '#d7dbe6'); for (let i = 0; i < 3; i++) rc(g, 760 + i * 34, 482, 24, 8, ['#fff', '#f6c7d4', '#ffd98a'][i], { rx: 4 });
    const ck = clock(g, 960, 104, 34, '#4f8fa3');
    // a cupboard with a globe, under the window
    rc(g, 100, 680, 280, 180, '#8a5a3c', { rx: 8 }); rc(g, 116, 700, 118, 140, '#9c6a48', { rx: 4 }); rc(g, 246, 700, 118, 140, '#9c6a48', { rx: 4 }); ci(g, 224, 770, 6, '#f2c14e'); ci(g, 256, 770, 6, '#f2c14e');
    rc(g, 228, 664, 24, 16, '#5a3d2b'); ln(g, 'M186,610 a54,54 0 0 0 96,40', '#5a3d2b', 7); ci(g, 240, 612, 46, '#5aa9e0'); pa(g, 'M214,590 q20,-18 36,0 q6,22 -14,30 q-22,-4 -22,-30z M250,628 q16,-10 26,6 q-10,16 -24,10z', '#6fbf73');
    // the door and a chart
    rc(g, 1590, 250, 250, 610, '#6a8f5a', { rx: 8 }); rc(g, 1612, 276, 206, 250, '#5f8350', { rx: 6 }); rc(g, 1612, 546, 206, 290, '#5f8350', { rx: 6 }); ci(g, 1620, 560, 12, '#f2c14e');
    rc(g, 1640, 190, 150, 44, '#23262f', { rx: 8 }); txt(g, 1715, 223, 'CLASS 10', { 'text-anchor': 'middle', 'font-size': 24, fill: '#f4efe6' });
    // wooden benches against the wall, seen from behind
    for (let i = 0; i < 4; i++) { const bx = 450 + i * 268;
      rc(g, bx + 14, 640, 12, 220, '#7a5137'); rc(g, bx + 214, 640, 12, 220, '#7a5137');
      rc(g, bx + 10, 626, 220, 18, '#c79a6b', { rx: 6 }); rc(g, bx, 676, 240, 46, '#b98a5e', { rx: 8 }); rc(g, bx, 760, 240, 20, '#a87a50', { rx: 6 }); rc(g, bx + 20, 800, 200, 8, '#7a5137', { rx: 4 }); }
    pa(g, 'M560,650 h90 q14,0 14,14 v70 q0,14 -14,14 h-90 q-14,0 -14,-14 v-70 q0,-14 14,-14z', '#e2574c'); rc(g, 566, 690, 78, 40, '#c9463c', { rx: 8 }); ln(g, 'M580,650 q25,-34 50,0', '#c9463c', 8);
    floorBand(g, ['#cfc6b4', '#b5ab98'], '#000', .1);
    R.people = el('g', {}, g);
    R.update = t => { up(t); f1(t); f2(t + .7); ck(t); };
    return R; } });

// ---------- library: tall shelves, a window, a reading table with green lamps ----------
Story.place({ key: 'library', name: 'Library', words: ['library', 'pustakalaya', 'reading room', 'लाइब्रेरी', 'पुस्तकालय'], glow: '#c79a5b', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}, warm = isLit(L), r = rnd(59);
    rc(g, 0, 0, W, FLOOR, '#6a4a36'); rc(g, 790, 0, 340, FLOOR, grad(warm ? ['#e3c99c', '#cfb080'] : ['#f0e2c4', '#e0cba2']));
    const up = windowPane(g, 815, 200, 290, 330, L, 59);
    rc(g, 830, 96, 260, 60, '#23262f', { rx: 8 }); txt(g, 960, 137, 'SILENCE', { 'text-anchor': 'middle', 'font-size': 32, fill: '#ffd98a', 'letter-spacing': 8 });
    // six bays of shelves; the rows behind the heads are kept in quiet colours
    const bright = ['#e2574c', '#f2c14e', '#3f8f7a', '#2f6fd6', '#f4efe6', '#8e44ad'], quiet = ['#7f4a40', '#8a6a3c', '#4f6f5f', '#4a5f80', '#8a7a68', '#6a4a70'];
    for (const bx of [30, 280, 530, 1150, 1400, 1650]) { rc(g, bx, 100, 240, 760, '#7a5137', { rx: 6 });
      for (let s = 0; s < 5; s++) { const y0 = 116 + s * 148, cols = s === 2 || s === 3 ? quiet : bright; rc(g, bx + 12, y0, 216, 134, '#4a3122'); let x = bx + 16;
        while (x < bx + 196) { const bw = 22 + r() * 22, bh = 84 + r() * 40; if (r() > .12) rc(g, x, y0 + 134 - bh, bw, bh, cols[Math.floor(r() * 6)], { rx: 3, opacity: s === 2 || s === 3 ? .95 : .9 }); x += bw + 3; } } }
    rc(g, 0, 0, W, 100, '#5a3d2b'); rc(g, 0, 92, W, 12, '#7a5137');
    // a rolling ladder on the left shelves
    ln(g, 'M150,860 L206,150 M250,860 L306,150', '#c79a6b', 12); for (let i = 0; i < 7; i++) ln(g, `M${157 + i * 7.2},${770 - i * 92} h100`, '#c79a6b', 10);
    // the reading table with two lamps and an open book
    for (const lx of [650, 1250]) rc(g, lx, 730, 22, 130, '#7a5137'); rc(g, 640, 730, 640, 30, '#8a5a3c'); rc(g, 610, 706, 700, 26, '#a06a44', { rx: 8 });
    for (const lx of [730, 1190]) { lampGlow(g, lx, 660, warm ? 230 : 130, true, '#fff1c4'); rc(g, lx - 5, 640, 10, 60, '#d9a441'); rc(g, lx - 30, 696, 60, 12, '#d9a441', { rx: 6 }); pa(g, `M${lx - 60},648 q60,-50 120,0z`, '#2f7f5f'); ov(g, lx, 648, 52, 8, '#fff1c4'); }
    pa(g, 'M880,704 q40,-22 80,-4 q40,-18 80,4 v-30 q-40,-22 -80,-4 q-40,-18 -80,4z', '#fffaf0'); ln(g, 'M960,700 v-30', '#c9b99a', 3);
    for (let i = 0; i < 3; i++) rc(g, 1060 + i * 6, 690 - i * 16, 110, 16, ['#7f4a40', '#4a5f80', '#8a6a3c'][i], { rx: 3 });
    const motes = L === 'day' || L === 'evening' ? [0, 1, 2, 3, 4, 5].map(() => ci(g, 0, 0, 3, '#fff')) : [];
    floorBand(g, ['#8a5f42', '#6f4a32'], '#000', .14);
    ov(g, 960, 985, 720, 76, '#9c2f3a', { opacity: .45 }); ov(g, 960, 985, 640, 60, 'none', { stroke: '#ffd98a', 'stroke-width': 6, opacity: .45 });
    R.people = el('g', {}, g);
    R.update = t => { up(t); motes.forEach((m, i) => { const f = (t * .04 + i / 6) % 1; m.setAttribute('cx', 830 + i * 46 + Math.sin(t * .5 + i * 2) * 26); m.setAttribute('cy', 560 - f * 330); m.setAttribute('opacity', Math.sin(f * Math.PI) * .7); }); };
    return R; } });

// ---------- hospital room: a bed against the wall, a drip stand, a heart monitor ----------
Story.place({ key: 'hospital', name: 'Hospital room', words: ['hospital', 'hospital room', 'aspatal', 'clinic', 'ward', 'nursing home', 'अस्पताल', 'हॉस्पिटल', 'क्लिनिक'], glow: '#7fcfc2', seat: 'stool',
  build(g, mood) { const L = lightOf(mood), R = {}, on = L !== 'day';
    rc(g, 0, 0, W, FLOOR, grad(['#f4fbf9', '#e2f2ee'])); rc(g, 0, 606, W, 254, '#a9dcd2'); rc(g, 0, 596, W, 12, '#5fb3a5');
    tube(g, 1120, 96, 320, on);
    const up = windowPane(g, 1540, 180, 290, 320, L, 61);
    // the green curtain on its rail
    rc(g, 40, 122, 420, 10, '#8f97a8', { rx: 5 }); const curt = pa(g, '', '#7fcab8'), folds = ln(g, '', '#5fae9c', 5, { opacity: .6 });
    // signs and a clock
    rc(g, 1250, 150, 190, 60, '#2f8f7f', { rx: 10 }); txt(g, 1345, 192, 'ROOM 204', { 'text-anchor': 'middle', 'font-size': 28, fill: '#fff' });
    ci(g, 1345, 300, 46, '#fff', { stroke: '#e2574c', 'stroke-width': 6 }); rc(g, 1333, 270, 24, 60, '#e2574c', { rx: 4 }); rc(g, 1315, 288, 60, 24, '#e2574c', { rx: 4 });
    const ck = clock(g, 1060, 250, 44, '#5fb3a5');
    // the heart monitor on its wall arm
    rc(g, 760, 440, 18, 70, '#8f97a8'); rc(g, 650, 290, 240, 160, '#3a4252', { rx: 14 }); rc(g, 664, 304, 212, 112, '#0f1d1a', { rx: 6 });
    const ecg = ln(g, '', '#5dff9a', 4), bpm = txt(g, 862, 346, '72', { 'text-anchor': 'end', 'font-size': 30, fill: '#5dff9a' }), heart = pa(g, 'M840,372 c-6,-9 -19,0 -10,10 l10,9 l10,-9 c9,-10 -4,-19 -10,-10z', '#ff6b6b');
    for (let i = 0; i < 4; i++) ci(g, 690 + i * 26, 434, 6, ['#5dff9a', '#ffd98a', '#9cc3e6', '#e2574c'][i]);
    rc(g, 600, 524, 440, 22, '#d6e6e2', { rx: 8 });
    // drip stand
    rc(g, 536, 286, 8, 574, '#aab2c0'); ln(g, 'M500,854 h80', '#8f97a8', 10); ln(g, 'M512,292 q0,-12 12,-12 h32 q12,0 12,12', '#aab2c0', 6);
    rc(g, 492, 296, 44, 76, '#eaf6fb', { rx: 10, stroke: '#9cc3e6', 'stroke-width': 4 }); rc(g, 496, 330, 36, 38, '#9cd3f0', { rx: 6, opacity: .8 }); rc(g, 508, 372, 12, 12, '#8f97a8'); rc(g, 506, 384, 16, 34, '#eaf6fb', { rx: 6, stroke: '#9cc3e6', 'stroke-width': 3 });
    const drop = ci(g, 514, 392, 4, '#5aa9e0'); ln(g, 'M514,418 q-4,170 60,230 q40,36 110,44', '#9cc3e6', 4, { opacity: .9 });
    // the bed, side on, head end raised
    rc(g, 596, 560, 26, 300, '#c9ccd6', { rx: 10 }); rc(g, 1300, 640, 24, 220, '#c9ccd6', { rx: 10 }); rc(g, 610, 762, 704, 22, '#aab2c0', { rx: 6 });
    for (const wx of [640, 1284]) { rc(g, wx - 6, 784, 12, 56, '#8f97a8'); ci(g, wx, 848, 13, '#3a4252'); }
    pa(g, 'M626,716 L652,606 q8,-18 30,-10 L880,690 V716z', '#e6edf2'); rc(g, 626, 706, 676, 56, '#ffffff', { rx: 14 });
    rc(g, 664, 596, 190, 62, '#ffffff', { rx: 26, transform: 'rotate(24 760 630)', stroke: '#dfe6ee', 'stroke-width': 4 });
    rc(g, 900, 686, 404, 84, '#7fb8e0', { rx: 18 }); rc(g, 900, 686, 404, 24, '#b9dcf2', { rx: 12 });
    rc(g, 1286, 666, 52, 70, '#f4efe6', { rx: 4, stroke: '#8a5a3c', 'stroke-width': 5 }); for (let i = 0; i < 3; i++) rc(g, 1296, 684 + i * 14, 32, 5, '#8f97a8', { rx: 2 });
    // bedside cabinet with flowers, water and medicine
    rc(g, 1380, 690, 150, 170, '#e9edf3', { rx: 10 }); rc(g, 1394, 708, 122, 60, '#d5dde8', { rx: 6 }); rc(g, 1394, 780, 122, 60, '#d5dde8', { rx: 6 }); ci(g, 1455, 738, 6, '#8f97a8'); ci(g, 1455, 810, 6, '#8f97a8');
    rc(g, 1400, 640, 36, 50, '#9cc3e6', { rx: 8, opacity: .8 }); for (const [fx, fy, c] of [[1406, 618, '#ff8fa3'], [1426, 604, '#ffd98a'], [1438, 626, '#f6c7d4']]) { ln(g, `M1418,650 L${fx},${fy}`, '#3f8f5a', 4); ci(g, fx, fy, 12, c); }
    rc(g, 1460, 652, 24, 38, '#fff', { rx: 5, stroke: '#e2574c', 'stroke-width': 3 }); rc(g, 1492, 660, 20, 30, '#f2a65a', { rx: 5 }); rc(g, 1490, 652, 24, 10, '#fff', { rx: 3 });
    floorBand(g, ['#e6efed', '#cddcd8'], '#000', .08);
    for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) pa(g, `M${i * 150 - j * 60},${FLOOR + j * 110} h150 l-60,110 h-150z`, '#fff', { opacity: .16 });
    R.people = el('g', {}, g);
    R.update = t => { up(t); ck(t); const sw = Math.sin(t * .9) * 6;
      curt.setAttribute('d', `M60,132 h300 q${-10 + sw},330 ${14 + sw},660 q-38,22 -75,0 q-38,22 -75,0 q-38,22 -75,0 q-38,22 -75,0 q-10,-330 -14,-660z`);
      folds.setAttribute('d', [120, 195, 270].map(x => `M${x},136 q${sw - 4},330 ${sw},640`).join(' '));
      let d = ''; for (let i = 0; i <= 50; i++) { const ph = ((i / 50) * 2 - t * .9) % 1, f = (ph + 1) % 1; const y = f > .44 && f < .5 ? -36 * Math.sin((f - .44) / .06 * Math.PI) : f >= .5 && f < .55 ? 16 * Math.sin((f - .5) / .05 * Math.PI) : f > .7 && f < .8 ? -8 * Math.sin((f - .7) / .1 * Math.PI) : 0; d += (i ? 'L' : 'M') + (672 + i * 2.9) + ',' + (376 + y); }
      ecg.setAttribute('d', d); heart.setAttribute('opacity', (t * .9) % 1 < .3 ? 1 : .35);
      const f = (t * .8) % 1; drop.setAttribute('cy', 390 + f * 22); drop.setAttribute('opacity', 1 - f * .6); };
    return R; } });

// ---------- restaurant: arched windows, a long sofa seat, laid tables, hanging lights ----------
Story.place({ key: 'restaurant', name: 'Restaurant', words: ['restaurant', 'restraunt', 'resto', 'fine dining', 'dinner date', 'रेस्टोरेंट', 'रेस्तरां', 'रेस्तराँ'], glow: '#d9843f', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}, warm = isLit(L), wall = '#1f4b44';
    rc(g, 0, 0, W, FLOOR, wall); rc(g, 0, 0, W, FLOOR, radial('#3f8f7a', .5, .5));
    // arched windows
    const ups = [[120, 71], [1500, 72]].map(([x, sd]) => { const w = 300, y = 190, h = 400, up = sky(g, x, y, w, h, L, sd);
      pa(g, `M${x - 2},${y - 2} H${x + w + 2} V${y + w / 2} A${w / 2},${w / 2} 0 0 0 ${x},${y + w / 2} H${x - 2}z`, wall);
      ln(g, `M${x + w / 2},${y} V${y + h} M${x},${y + w / 2} H${x + w} M${x},${y + 290} H${x + w}`, '#d9b25f', 8);
      ln(g, `M${x},${y + h} V${y + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w},${y + w / 2} V${y + h}z`, '#d9b25f', 14); rc(g, x - 24, y + h, w + 48, 18, '#d9b25f', { rx: 6 }); return up; });
    for (const [px, pw] of [[520, 330], [1070, 330]]) rc(g, px, 300, pw, 250, 'none', { stroke: '#d9b25f', 'stroke-width': 4, opacity: .4, rx: 6 });
    frame(g, 620, 350, 130, 150, '#f6c7d4', '#ffd98a'); frame(g, 1170, 350, 130, 150, '#9cc3e6', '#b7e0c2');
    txt(g, 960, 356, 'ZAIKA', { 'text-anchor': 'middle', 'font-size': 62, fill: '#e6c477', 'letter-spacing': 12, 'font-weight': 600 }); ln(g, 'M850,380 h220', '#e6c477', 4); txt(g, 960, 418, 'FINE DINING', { 'text-anchor': 'middle', 'font-size': 20, fill: '#e6c477', 'letter-spacing': 8, 'font-weight': 600 });
    // wood panels below, and the long sofa seat
    rc(g, 0, 616, W, 244, '#5f3f2b'); rc(g, 0, 606, W, 10, '#d9b25f'); for (let i = 0; i < 12; i++) rc(g, 20 + i * 160, 640, 130, 196, '#000', { opacity: .1, rx: 6 });
    rc(g, 470, 556, 980, 220, '#8f2f3f', { rx: 34 }); for (let i = 0; i < 6; i++) { rc(g, 494 + i * 156, 576, 150, 176, '#9c3546', { rx: 26 }); }
    rc(g, 450, 744, 1020, 62, '#a53a4b', { rx: 22 }); rc(g, 480, 806, 960, 54, '#3a2420');
    // two laid tables with a candle and a rose
    const fl = [];
    for (const tx of [700, 1220]) { rc(g, tx - 14, 830, 28, 30, '#3a2420'); pa(g, `M${tx - 136},690 h272 l22,150 h-316z`, '#f4efe6'); pa(g, `M${tx - 136},690 h272 l8,54 q-144,28 -288,0z`, '#fff');
      rc(g, tx - 146, 680, 292, 16, '#fff', { rx: 8 });
      ci(g, tx, 640, 60, radial('#ffd98a', .55, .3)); rc(g, tx - 7, 644, 14, 36, '#fffaf0', { rx: 3 }); fl.push(ov(g, tx, 634, 6, 11, '#ffb347'));
      for (const s of [-1, 1]) { pa(g, `M${tx + s * 80 - 16},628 h32 q0,26 -16,28 q-16,-2 -16,-28z`, '#e9f4f8', { opacity: .75 }); rc(g, tx + s * 80 - 2, 656, 4, 22, '#e9f4f8', { opacity: .8 }); rc(g, tx + s * 80 - 12, 676, 24, 5, '#e9f4f8', { rx: 2, opacity: .8 }); }
      rc(g, tx - 50, 652, 20, 28, '#9cc3e6', { rx: 6, opacity: .85 }); ln(g, `M${tx - 40},654 v-22`, '#3f8f5a', 4); ci(g, tx - 40, 626, 10, '#e2574c'); }
    // hanging lights
    const gl = [];
    [330, 645, 960, 1275, 1590].forEach((lx, i) => { const ly = i % 2 ? 150 : 210; gl.push(ci(g, lx, ly + 34, 210, radial('#ffcf7a', warm ? .6 : .42, .2))); rc(g, lx - 2, 0, 4, ly, '#d9b25f'); pa(g, `M${lx - 18},${ly + 8} h36 l-6,-18 h-24z`, '#d9b25f'); ci(g, lx, ly + 34, 30, '#ffe9b0'); ci(g, lx, ly + 34, 30, 'none', { stroke: '#d9b25f', 'stroke-width': 4 }); });
    floorBand(g, ['#4a3228', '#38251e'], '#000', .2);
    ov(g, 960, 985, 760, 78, '#8f2f3f', { opacity: .4 }); ov(g, 960, 985, 680, 62, 'none', { stroke: '#d9b25f', 'stroke-width': 5, opacity: .45 });
    plant(g, 70, 776, 1, '#d9b25f'); plant(g, 1850, 776, 1, '#d9b25f');
    R.people = el('g', {}, g);
    R.update = t => { ups.forEach(u => u(t)); fl.forEach((f, i) => { f.setAttribute('ry', 11 + Math.sin(t * 11 + i * 2) * 2); f.setAttribute('cx', (i ? 1220 : 700) + Math.sin(t * 7 + i) * 1.5); });
      gl.forEach((c, i) => c.setAttribute('opacity', .9 + .1 * Math.sin(t * 1.3 + i * 1.9))); };
    return R; } });

// ---------- clothes shop: racks of clothes, mannequins, a tall mirror, a trial room ----------
Story.place({ key: 'clothshop', name: 'Clothes shop', words: ['clothes shop', 'cloth shop', 'clothing store', 'garment shop', 'kapdon ki dukaan', 'kapde ki dukaan', 'kapde ki dukan', 'showroom', 'boutique', 'कपड़ों की दुकान', 'कपड़े की दुकान', 'शोरूम'], glow: '#e58fb0', seat: 'stool',
  build(g, mood) { const L = lightOf(mood), R = {}, on = L !== 'day';
    rc(g, 0, 0, W, FLOOR, grad(['#fdf0f3', '#f7dde5'])); rc(g, 0, 0, W, 70, '#ecccd7'); rc(g, 0, 800, W, 60, '#eccbd6');
    // spot lights on a track
    rc(g, 80, 84, 1760, 8, '#8f97a8', { rx: 4 }); for (let i = 0; i < 6; i++) { const sx = 220 + i * 296; pa(g, `M${sx - 44},110 L${sx - 190},620 H${sx + 190} L${sx + 44},110z`, '#fff8d6', { opacity: on ? .2 : .09 }); rc(g, sx - 22, 90, 44, 34, '#3a3f55', { rx: 8 }); ov(g, sx, 124, 20, 6, '#fff1c4'); }
    // the shop sign and a sale badge
    rc(g, 700, 136, 520, 96, '#c2185b', { rx: 16 }); txt(g, 960, 202, 'FASHION HUB', { 'text-anchor': 'middle', 'font-size': 50, fill: '#fff', 'letter-spacing': 6 });
    const badge = el('g', {}, g); pa(badge, 'M0,-70 L16,-52 L40,-58 L44,-34 L66,-22 L54,0 L66,22 L44,34 L40,58 L16,52 L0,70 L-16,52 L-40,58 L-44,34 L-66,22 L-54,0 L-66,-22 L-44,-34 L-40,-58 L-16,-52z', '#f2c14e');
    txt(badge, 0, -4, 'SALE', { 'text-anchor': 'middle', 'font-size': 30, fill: '#c2185b' }); txt(badge, 0, 28, '50%', { 'text-anchor': 'middle', 'font-size': 28, fill: '#c2185b' });
    // a rack: a shelf of folded clothes, then kurtas and shirts on hangers
    rc(g, 370, 270, 360, 12, '#c9a0ae', { rx: 6 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) rc(g, 386 + i * 86, 252 - j * 18, 70, 16, PAL[(i * 2 + j) % 6], { rx: 5 });
    rc(g, 376, 340, 10, 520, '#8f97a8'); rc(g, 714, 340, 10, 520, '#8f97a8'); rc(g, 370, 336, 360, 10, '#8f97a8', { rx: 5 });
    const hang = [];
    for (let i = 0; i < 5; i++) { const hx = 414 + i * 68, c = ['#e2574c', '#f2c14e', '#3f8f7a', '#2f6fd6', '#8e44ad'][i], len = 210 + (i % 2) * 50, hg = el('g', {}, g); hang.push({ hg, hx });
      ln(hg, `M${hx},340 v14`, '#8f97a8', 4); pa(hg, `M${hx - 30},376 l18,-18 h24 l18,18 l14,34 l-16,8 l-8,-14 v${len} h-40 v${-len} l-8,14 l-16,-8z`, c); pa(hg, `M${hx - 8},358 h16 l-8,16z`, '#fff', { opacity: .6 }); rc(hg, hx - 20, 376 + len + 14, 40, 8, '#fff', { opacity: .35 }); }
    // two mannequins on a low stand, at the far left
    rc(g, 30, 826, 310, 34, '#e3bfcb', { rx: 8 });
    for (const [mx, kind] of [[120, 0], [262, 1]]) { const skin = '#e6d8cc'; rc(g, mx - 4, 700, 8, 126, '#8f97a8'); ov(g, mx, 468, 26, 32, skin); rc(g, mx - 8, 494, 16, 22, skin);
      if (kind === 0) { pa(g, `M${mx - 44},520 q44,-14 88,0 l8,96 h-104z`, '#c2185b'); pa(g, `M${mx - 48},614 h96 l52,206 h-200z`, '#e2574c'); pa(g, `M${mx - 96},800 h192 l4,20 h-200z`, '#f2c14e'); pa(g, `M${mx + 44},520 l26,150 l-22,8 l-30,-130z`, '#f2c14e', { opacity: .9 }); rc(g, mx - 60, 524, 16, 110, skin, { rx: 8 }); }
      else { pa(g, `M${mx - 50},520 q50,-16 100,0 l10,120 l-18,4 l-6,-70 v170 h-72 v-170 l-6,70 l-18,-4z`, '#2f6fd6'); rc(g, mx - 34, 742, 30, 84, '#f4efe6'); rc(g, mx + 4, 742, 30, 84, '#f4efe6'); ln(g, `M${mx},524 v70`, '#fff', 3, { opacity: .6 }); } }
    // folded clothes on wall shelves, and the bill counter under them
    for (let s = 0; s < 2; s++) { rc(g, 800, 370 + s * 96, 400, 12, '#c9a0ae', { rx: 6 }); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) rc(g, 812 + i * 78, 352 + s * 96 - j * 18, 64, 16, ['#f6c7d4', '#9cc3e6', '#ffd98a', '#b7e0c2', '#e2574c', '#8e44ad'][(i + j * 2 + s) % 6], { rx: 5 }); }
    rc(g, 800, 660, 400, 200, grad(['#fff', '#f1dfe5'])); rc(g, 800, 700, 400, 10, '#c2185b', { opacity: .7 }); rc(g, 786, 642, 428, 22, '#c9a0ae', { rx: 8 });
    pa(g, 'M850,642 l8,-70 h64 l8,70z', '#f6c7d4'); ln(g, 'M872,572 q18,-34 36,0', '#c2185b', 5); pa(g, 'M940,642 l6,-50 h50 l6,50z', '#fff'); ln(g, 'M958,592 q13,-26 26,0', '#c9a0ae', 5);
    rc(g, 1070, 596, 100, 46, '#3a3f55', { rx: 8 }); rc(g, 1082, 574, 76, 30, '#9cc3e6', { rx: 4 });
    // tall mirror, trial room, a rack of dupattas
    rc(g, 1262, 300, 180, 540, '#d9b25f', { rx: 26 }); rc(g, 1276, 314, 152, 512, grad(['#eef8fc', '#c6dde9']), { rx: 16 }); const shine = ln(g, '', '#fff', 10, { opacity: .55 }); rc(g, 1290, 838, 20, 22, '#b8862f'); rc(g, 1394, 838, 20, 22, '#b8862f');
    rc(g, 1500, 280, 200, 580, '#c9a0ae', { rx: 10 }); rc(g, 1514, 296, 172, 564, '#7a2a4a'); const tc = pa(g, '', '#c2185b'); rc(g, 1506, 300, 188, 10, '#8f97a8', { rx: 5 });
    rc(g, 1520, 226, 160, 42, '#3a3f55', { rx: 8 }); txt(g, 1600, 256, 'TRIAL ROOM', { 'text-anchor': 'middle', 'font-size': 21, fill: '#fff' });
    rc(g, 1736, 360, 10, 500, '#8f97a8'); rc(g, 1730, 356, 170, 10, '#8f97a8', { rx: 5 }); for (let i = 0; i < 4; i++) pa(g, `M${1752 + i * 38},366 h30 q8,200 -2,${330 + (i % 2) * 40} h-26 q-8,-170 -2,${-330 - (i % 2) * 40}z`, ['#f08a3c', '#3f8f7a', '#c2185b', '#f2c14e'][i]);
    floorBand(g, ['#efe2d6', '#dccbbb'], '#000', .08);
    R.people = el('g', {}, g);
    R.update = t => { hang.forEach((o, i) => o.hg.setAttribute('transform', `rotate(${Math.sin(t * 1.2 + i * .9) * 1.6} ${o.hx} 340)`)); badge.setAttribute('transform', `translate(1330,188) rotate(${Math.sin(t * 1.5) * 8}) scale(${1 + .04 * Math.sin(t * 3)})`);
      const s = (t * .12) % 1; shine.setAttribute('d', `M${1300 + s * 60},${700 - s * 60} l60,-300 M${1340 + s * 50},${760 - s * 50} l40,-190`);
      const sw = Math.sin(t) * 5; tc.setAttribute('d', `M1514,306 h172 q${-8 + sw},270 0,540 q-22,16 -43,0 q-22,16 -43,0 q-22,16 -43,0 q-22,16 -43,0 q${8 + sw},-270 0,-540z`); };
    return R; } });

// ---------- supermarket: shelves of packets, a glass-door fridge, crates of fruit ----------
Story.place({ key: 'supermarket', name: 'Supermarket', words: ['supermarket', 'super market', 'grocery store', 'grocery', 'kirana', 'kirana store', 'departmental store', 'mart', 'सुपरमार्केट', 'किराना', 'राशन की दुकान'], glow: '#7fc96b', seat: 'stool',
  build(g, mood) { const L = lightOf(mood), R = {}, on = L !== 'day', r = rnd(83);
    rc(g, 0, 0, W, FLOOR, grad(['#f6f9f3', '#e6eee2'])); rc(g, 0, 0, W, 76, '#dfe6dc'); rc(g, 0, 76, W, 16, '#3f9f4f');
    for (const lx of [330, 960, 1590]) tube(g, lx, 60, 280, on);
    // left: shelves of packets and tins (quieter colours where heads will be)
    rc(g, 40, 270, 600, 590, '#e3e7ee', { rx: 8 });
    const loud = ['#e2574c', '#f2c14e', '#3f8f7a', '#2f6fd6', '#f08a3c', '#8e44ad'], soft = ['#e9a9a3', '#f1d999', '#a3cdbd', '#a3bfe6', '#f0c3a0', '#c7abd6'];
    for (let s = 0; s < 5; s++) { const y0 = 286 + s * 114, cols = s === 2 || s === 3 ? soft : loud; rc(g, 52, y0, 576, 100, '#cfd6df'); let x = 60;
      while (x < 570) { const n = 2 + Math.floor(r() * 2), bw = 34 + r() * 20, bh = 56 + r() * 34, c = cols[Math.floor(r() * 6)], round = r() > .6 ? bw / 2.4 : 5;
        for (let k = 0; k < n && x < 590; k++) { rc(g, x, y0 + 100 - bh, bw, bh, c, { rx: round }); if (s !== 2 && s !== 3) rc(g, x + 5, y0 + 100 - bh * .62, bw - 10, bh * .26, '#fff', { opacity: .55, rx: 3 }); x += bw + 4; } x += 6; }
      rc(g, 46, y0 + 100, 588, 12, '#f2c14e'); }
    pa(g, 'M560,250 l14,22 l26,-6 l-6,26 l22,14 l-22,14 l6,26 l-26,-6 l-14,22 l-14,-22 l-26,6 l6,-26 l-22,-14 l22,-14 l-6,-26 l26,6z', '#e2574c'); txt(g, 560, 324, 'OFFER', { 'text-anchor': 'middle', 'font-size': 20, fill: '#fff' });
    // centre: the fridge with glass doors
    rc(g, 670, 250, 590, 610, '#c5d0da', { rx: 12 }); rc(g, 670, 250, 590, 56, '#2f6fd6', { rx: 12 }); txt(g, 965, 290, 'COLD DRINKS', { 'text-anchor': 'middle', 'font-size': 28, fill: '#fff', 'letter-spacing': 5 });
    for (let d = 0; d < 3; d++) { const dx = 684 + d * 190; rc(g, dx, 318, 182, 520, grad(['#e4f5fb', '#c8e7f2']), { rx: 6 }); if (on) rc(g, dx, 318, 182, 520, radial('#ffffff', .7, .5));
      for (let s = 0; s < 4; s++) { for (let i = 0; i < 5; i++) { const c = ['#f2a65a', '#e8707a', '#8fd0a0', '#ffffff', '#f1d999'][(s + d + (i > 2 ? 1 : 0)) % 5]; rc(g, dx + 14 + i * 32, 352 + s * 124, 24, 76, c, { rx: 8, opacity: .6 }); rc(g, dx + 20 + i * 32, 340 + s * 124, 12, 16, c, { rx: 3, opacity: .6 }); }
        rc(g, dx, 428 + s * 124, 182, 6, '#9fb7c6', { opacity: .7 }); }
      pa(g, `M${dx + 20},838 L${dx + 90},318 h40 L${dx + 60},838z`, '#fff', { opacity: .16 }); rc(g, dx + 160, 520, 10, 110, '#6f7a8c', { rx: 5 }); }
    // right: crates of fruit and vegetables, a hanging scale
    rc(g, 1300, 270, 590, 590, '#efe6d2', { rx: 8 }); rc(g, 1300, 270, 590, 64, '#3f9f4f', { rx: 8 }); txt(g, 1595, 314, 'FRESH FRUIT & VEG', { 'text-anchor': 'middle', 'font-size': 28, fill: '#fff', 'letter-spacing': 3 });
    ln(g, 'M1780,334 v60', '#6f7a8c', 5); ci(g, 1780, 436, 44, '#f4efe6', { stroke: '#6f7a8c', 'stroke-width': 7 }); const needle = ln(g, '', '#e2574c', 5); ln(g, 'M1750,474 l-14,58 M1810,474 l14,58', '#6f7a8c', 3); pa(g, 'M1726,532 h108 q-10,30 -54,30 q-44,0 -54,-30z', '#aab2c0');
    [[650, ['#f08a3c', '#e2574c']], [770, ['#f2c14e', '#6fbf73']]].forEach(([ty, cs]) => { for (let i = 0; i < 15; i++) { const half = i < 8 ? 0 : 1; ci(g, 1336 + i * 37 + (half ? 6 : 0), ty - 14 - (i % 2) * 16, 20, cs[half]); }
      rc(g, 1310, ty, 280, 62, '#b98a5e', { rx: 6 }); rc(g, 1606, ty, 274, 62, '#b98a5e', { rx: 6 }); for (const cx of [1310, 1606]) { rc(g, cx, ty + 18, 278, 6, '#8a5a3c', { opacity: .6 }); rc(g, cx, ty + 40, 278, 6, '#8a5a3c', { opacity: .6 }); } });
    rc(g, 1310, 832, 570, 28, '#8a5a3c');
    for (const bx of [1390, 1530]) { ln(g, `M${bx},334 v40`, '#6f7a8c', 5); for (let i = 0; i < 5; i++) ln(g, `M${bx - 4 + i * 2},372 q${-44 + i * 22},50 ${-30 + i * 15},104`, '#f2c14e', 17); rc(g, bx - 10, 364, 20, 16, '#8a6a3c', { rx: 5 }); }
    rc(g, 1614, 380, 84, 50, '#23262f', { rx: 6 }); txt(g, 1656, 414, 'Rs 40', { 'text-anchor': 'middle', 'font-size': 22, fill: '#ffd98a' });
    // hanging aisle signs
    const signs = [[340, 'SNACKS', '#e2574c'], [965, 'DAIRY', '#2f6fd6'], [1595, 'FRESH', '#3f9f4f']].map(([sx, s, c]) => { const sg = el('g', {}, g); ln(sg, `M${sx - 90},92 v48 M${sx + 90},92 v48`, '#8f97a8', 4); rc(sg, sx - 140, 138, 280, 78, c, { rx: 12 }); txt(sg, sx, 192, s, { 'text-anchor': 'middle', 'font-size': 40, fill: '#fff', 'letter-spacing': 5 }); return { sg, sx }; });
    floorBand(g, ['#eef1ec', '#d6dcd2'], '#000', .08);
    for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) pa(g, `M${i * 150 - j * 60},${FLOOR + j * 110} h150 l-60,110 h-150z`, '#fff', { opacity: .2 });
    R.people = el('g', {}, g);
    R.update = t => { signs.forEach((o, i) => o.sg.setAttribute('transform', `rotate(${Math.sin(t * .9 + i * 1.7) * 1.2} ${o.sx} 92)`)); const a = -.6 + Math.sin(t * 1.4) * .25; needle.setAttribute('d', `M1780,436 l${Math.sin(a) * 30},${-Math.cos(a) * 30}`); };
    return R; } });

// ---------- wedding hall: a mandap with marigolds and lights, two chairs on the stage ----------
Story.place({ key: 'wedding', name: 'Wedding hall', words: ['wedding hall', 'wedding', 'shaadi', 'shadi', 'marriage hall', 'marriage', 'mandap', 'banquet hall', 'vivah', 'शादी', 'मंडप', 'विवाह', 'बारात'], glow: '#f2a03d', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}, warm = isLit(L), gold = '#d9a441';
    rc(g, 0, 0, W, FLOOR, grad(['#7a1f35', '#5c1528'])); for (let i = 0; i < 12; i++) pa(g, `M${i * 160},0 q46,430 0,860 h80 q-46,-430 0,-860z`, '#fff', { opacity: .06 });
    ci(g, 960, 420, 760, radial('#ffcf7a', warm ? .5 : .36, .4));
    // curtains of tiny lights at the sides, high up
    const tw = [0, 1, 2, 3].map(() => el('g', {}, g)), r = rnd(91);
    for (let i = 0; i < 16; i++) { const sx = (i < 8 ? 40 : 1400) + (i % 8) * 68, n = 5 + Math.floor(r() * 3); ln(g, `M${sx},90 v${n * 52}`, '#ffe9a8', 2, { opacity: .35 }); for (let j = 0; j < n; j++) ci(tw[(i + j) % 4], sx, 130 + j * 52, 5, '#ffe9a8'); }
    for (let i = 0; i < 12; i++) pa(g, `M${i * 160},0 h160 v52 q-80,84 -160,0z`, i % 2 ? '#f2c14e' : gold);
    // the stage
    rc(g, 240, 800, 1440, 60, grad(['#c9973a', '#a87a28'])); rc(g, 240, 800, 1440, 12, '#e6c477'); for (let i = 0; i < 18; i++) pa(g, `M${260 + i * 80},830 l20,-14 l20,14 l-20,14z`, '#7a1f35', { opacity: .5 });
    // flower stands
    for (const fx of [330, 1590]) { rc(g, fx - 26, 600, 52, 200, '#f4efe6', { rx: 8 }); rc(g, fx - 40, 590, 80, 18, '#e6c477', { rx: 6 }); rc(g, fx - 40, 784, 80, 16, '#e6c477', { rx: 6 });
      [[0, -78, 0], [-44, -50, 1], [44, -50, 2], [-24, -20, 2], [24, -20, 1], [0, -44, 0], [-60, -14, 0], [60, -14, 0]].forEach(([dx, dy, c]) => ci(g, fx + dx, 590 + dy, 34, ['#ff8fa3', '#fff3e0', '#e2574c'][c])); }
    // the mandap: back posts, roof, front pillars with marigolds
    for (const px of [650, 1270]) rc(g, px - 14, 250, 28, 550, '#b8862f');
    pa(g, 'M430,236 L610,120 H1310 L1490,236z', '#b3202f'); pa(g, 'M610,120 H1310 l40,26 H570z', '#c9283b'); pa(g, 'M940,120 q20,-56 20,-64 q0,8 20,64z', gold); ci(g, 960, 62, 14, gold);
    txt(g, 960, 206, 'SHUBH VIVAH', { 'text-anchor': 'middle', 'font-size': 44, fill: '#ffe9a8', 'letter-spacing': 10 });
    rc(g, 420, 236, 1080, 44, gold, { rx: 8 }); for (let i = 0; i < 18; i++) pa(g, `M${420 + i * 60},280 h60 q-30,46 -60,0z`, i % 2 ? '#b3202f' : '#f2c14e');
    const swags = [];
    for (let s = 0; s < 4; s++) { const sg = el('g', {}, g), x0 = 500 + s * 230; swags.push({ sg, x: x0 + 115 }); for (let i = 0; i <= 10; i++) { const f = i / 10; ci(sg, x0 + f * 230, 296 + Math.sin(f * Math.PI) * 76, 15, i % 2 ? '#f08a1c' : '#f2c14e'); } }
    for (const px of [470, 1450]) { rc(g, px - 26, 280, 52, 520, gold, { rx: 8 }); rc(g, px - 36, 770, 72, 30, '#b8862f', { rx: 6 }); rc(g, px - 34, 280, 68, 22, '#b8862f', { rx: 6 });
      for (let i = 0; i < 11; i++) ci(g, px + (i % 2 ? 16 : -16), 322 + i * 42, 16, i % 2 ? '#f08a1c' : '#f2c14e'); for (let i = 0; i < 10; i++) ln(g, `M${px - 26},${344 + i * 42} l52,-24`, '#b3202f', 5, { opacity: .5 }); }
    for (const [hx, n] of [[540, 4], [590, 3], [1380, 4], [1330, 3]]) for (let i = 0; i < n; i++) ci(g, hx, 300 + i * 30, 12, i % 2 ? '#f2c14e' : '#f08a1c');
    // the two chairs for the bride and groom
    for (const cx of [850, 1070]) { rc(g, cx - 84, 520, 168, 270, gold, { rx: 80 }); rc(g, cx - 68, 538, 136, 240, '#b3202f', { rx: 66 }); ci(g, cx, 520, 16, gold); rc(g, cx - 96, 700, 24, 100, gold, { rx: 10 }); rc(g, cx + 72, 700, 24, 100, gold, { rx: 10 }); rc(g, cx - 80, 736, 160, 50, '#c9283b', { rx: 16 }); }
    floorBand(g, ['#d8b98a', '#bf9a68'], '#000', .08);
    pa(g, 'M760,860 h400 l150,220 h-700z', '#b3202f', { opacity: .9 }); pa(g, 'M790,860 h20 l-140,220 h-28z M1110,860 h20 l168,220 h-28z', '#e6c477', { opacity: .8 });
    R.people = el('g', {}, g);
    R.update = t => { tw.forEach((e, i) => e.setAttribute('opacity', .55 + .45 * Math.sin(t * 2.6 + i * 1.57))); swags.forEach((o, i) => o.sg.setAttribute('transform', `rotate(${Math.sin(t * 1.1 + i) * .8} ${o.x} 290)`)); };
    return R; } });

// ---------- train coach: blue berths, barred windows, the land going by ----------
Story.place({ key: 'train', name: 'Train coach', words: ['train', 'train coach', 'coach', 'rail', 'railgadi', 'rail gaadi', 'dibba', 'sleeper', 'ट्रेन', 'रेल', 'रेलगाड़ी', 'डिब्बा'], glow: '#5fa3d6', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, on = L !== 'day', o = OUT[L], hut = L === 'night' ? '#2a2c4a' : L === 'rain' ? '#b9b4a6' : '#e9dcc3';
    const up = sky(g, 0, 250, W, 340, L, 71);
    // outside: far hills slowly, then fields, then trees, a hut and poles going by fast
    const far = el('g', {}, g); for (let k = 0; k < 2; k++) pa(far, `M${k * 1920},480 q240,-120 480,-30 t480,-20 t480,30 t480,20 V600 H${k * 1920}z`, o.far, { opacity: .85 });
    rc(g, 0, 516, W, 84, o.field); const near = el('g', {}, g);
    for (let k = 0; k < 3; k++) { const x0 = k * 1600;
      for (const [tx, s] of [[260, 1], [900, .8], [1320, 1.15]]) { rc(near, x0 + tx - 7 * s, 600 - 150 * s, 14 * s, 150 * s, o.wood); ci(near, x0 + tx, 600 - 190 * s, 62 * s, o.tree); ci(near, x0 + tx - 44 * s, 600 - 150 * s, 44 * s, o.tree); ci(near, x0 + tx + 46 * s, 600 - 156 * s, 46 * s, o.tree); }
      rc(near, x0 + 560, 486, 130, 114, hut); pa(near, `M${x0 + 540},490 l85,-56 l85,56z`, L === 'night' ? '#3a2a3a' : '#c9463c'); rc(near, x0 + 606, 520, 34, 40, on ? '#ffd98a' : '#8a5a3c');
      for (let i = 0; i < 4; i++) { const px = x0 + 100 + i * 400; rc(near, px - 5, 300, 10, 300, o.wood); rc(near, px - 40, 318, 80, 8, o.wood); } }
    ln(g, `M0,322 H${W} M0,340 H${W}`, o.wood, 3, { opacity: .7 });
    // the coach wall with two window openings
    pa(g, `M0,0 H${W} V${FLOOR} H0z ${hole(300, 290, 460, 260, 26)} ${hole(1160, 290, 460, 260, 26)}`, grad(['#dcece6', '#c2dad2']), { 'fill-rule': 'evenodd' });
    rc(g, 0, 0, W, 100, '#eef3ee'); rc(g, 0, 96, W, 8, '#a9c6bd');
    for (const lx of [530, 1390]) tube(g, lx, 112, 220, on);
    for (const wx of [300, 1160]) { rc(g, wx - 7, 283, 474, 274, 'none', { stroke: '#7f9a94', 'stroke-width': 14, rx: 30 }); for (let i = 1; i < 5; i++) rc(g, wx, 286 + i * 52, 460, 8, '#5f6f7a', { rx: 4 });
      rc(g, wx + 200, 250, 60, 24, '#f4efe6', { rx: 4 }); txt(g, wx + 230, 269, wx === 300 ? '21' : '25', { 'text-anchor': 'middle', 'font-size': 18, fill: '#3a4a63' });
      rc(g, wx + 150, 562, 160, 12, '#8fa6a0', { rx: 4 }); ln(g, `M${wx + 176},574 l18,22 M${wx + 284},574 l-18,22`, '#8fa6a0', 6); }
    for (let i = 0; i < 3; i++) rc(g, 474, 524 - i * 16 + 22, 44, 14, '#c9ccd6', { rx: 5, stroke: '#8f97a8', 'stroke-width': 2 }); ln(g, 'M480,530 q16,-22 32,0', '#8f97a8', 4);
    pa(g, 'M560,562 h34 l-5,-36 h-24z', '#c98a5a'); rc(g, 1340, 506, 24, 56, '#9cd3f0', { rx: 8, opacity: .9 }); rc(g, 1345, 496, 14, 12, '#2f6fd6', { rx: 3 });
    // partitions, the pull chain
    rc(g, 0, 100, 96, 760, '#a9c6bd'); rc(g, 1824, 100, 96, 760, '#a9c6bd'); rc(g, 926, 100, 68, 760, '#b3cdc5'); rc(g, 926, 100, 6, 760, '#8fb0a6'); rc(g, 988, 100, 6, 760, '#8fb0a6');
    rc(g, 938, 286, 44, 16, '#e2574c', { rx: 6 }); const chain = el('g', {}, g); ln(chain, 'M960,302 v44', '#8f97a8', 4, { 'stroke-dasharray': '6 5' }); ci(chain, 960, 358, 12, 'none', { stroke: '#e2574c', 'stroke-width': 6 });
    const f = fan(g, 960, 150, .5, '#9aa6ae');
    // upper berths on chains, with luggage and a bedroll
    ln(g, 'M170,100 V200 M870,100 V200 M1050,100 V200 M1750,100 V200', '#8f97a8', 5, { 'stroke-dasharray': '10 6' });
    rc(g, 290, 128, 180, 66, '#e2574c', { rx: 10 }); rc(g, 350, 114, 60, 18, 'none', { stroke: '#7a2a2a', 'stroke-width': 6, rx: 8 }); rc(g, 500, 140, 130, 54, '#f2c14e', { rx: 22 }); rc(g, 1290, 136, 210, 58, '#f4efe6', { rx: 28 }); for (let i = 0; i < 3; i++) rc(g, 1340 + i * 50, 136, 14, 58, '#e2574c', { opacity: .55 });
    for (const bx of [120, 1000]) { rc(g, bx, 190, 800, 60, '#3f6fb0', { rx: 18 }); rc(g, bx + 10, 236, 780, 14, '#2f558a', { rx: 7 }); }
    // lower berths
    for (const bx of [120, 1000]) { rc(g, bx + 10, 776, 780, 84, '#7f9a94'); rc(g, bx + 40, 800, 720, 60, '#3a4a4a', { opacity: .45 }); rc(g, bx, 604, 800, 134, '#3f6fb0', { rx: 22 }); for (const s of [266, 532]) rc(g, bx + s, 616, 4, 110, '#2f558a', { opacity: .5 }); rc(g, bx - 10, 722, 820, 58, '#4a7fc4', { rx: 18 }); }
    // a bag and a towel on hooks, swinging
    const bag = el('g', {}, g); ci(g, 48, 330, 8, '#6f7a8c'); ln(bag, 'M48,330 q-24,50 -18,90 M48,330 q24,50 18,90', '#7a5137', 6); rc(bag, 14, 416, 68, 84, '#f08a3c', { rx: 14 }); rc(bag, 26, 440, 44, 26, '#d9742c', { rx: 6 });
    const towel = el('g', {}, g); ci(g, 1872, 330, 8, '#6f7a8c'); pa(towel, 'M1850,330 h44 v150 q-22,14 -44,0z', '#f6c7d4'); rc(towel, 1850, 440, 44, 10, '#e2749a');
    floorBand(g, ['#8f9aa0', '#767f86'], '#000', .14);
    R.people = el('g', {}, g);
    R.update = t => { up(t); f(t); far.setAttribute('transform', `translate(${-((t * 36) % 1920)},0)`); near.setAttribute('transform', `translate(${-((t * 560) % 1600)},0)`);
      const s = Math.sin(t * 2.3) * 3 + Math.sin(t * 5.1) * 1.2; bag.setAttribute('transform', `rotate(${s} 48 330)`); towel.setAttribute('transform', `rotate(${-s * .8} 1872 330)`); chain.setAttribute('transform', `rotate(${s * 1.4} 960 302)`); };
    return R; } });

// ---------- inside a bus: wide windows with the city going by, seats, a yellow rail with straps ----------
Story.place({ key: 'bus', name: 'Inside a bus', words: ['bus', 'inside bus', 'bus ke andar', 'bus mein', 'bus ka safar', 'बस', 'बस में'], glow: '#e0b04a', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, on = L !== 'day', o = OUT[L], r = rnd(103);
    const up = sky(g, 0, 200, W, 380, L, 73);
    // outside: buildings slowly, then trees, a shop and street lamps going by
    const far = el('g', {}, g), near = el('g', {}, g), bl = []; let x = 0;
    while (x < 1900) { const w = Math.min(1920 - x, 150 + r() * 150), h = 130 + r() * 170; bl.push([x, w, h, Math.floor(r() * 4)]); x += w; }
    for (let k = 0; k < 2; k++) bl.forEach(([bx, w, h, q]) => { rc(far, k * 1920 + bx, 590 - h, w + 1, h, o.build, { opacity: .8 }); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) rc(far, k * 1920 + bx + 26 + i * 50, 612 - h + j * 52, 24, 30, o.win, { opacity: on ? ((i + j + q) % 3 ? .85 : .2) : .45 }); });
    const glow = on ? radial('#ffd98a', .5, .2) : null;
    for (let k = 0; k < 3; k++) { const x0 = k * 1500;
      rc(near, x0 + 520, 420, 300, 180, shade(o.build, .8)); rc(near, x0 + 560, 476, 220, 124, on ? '#ffd98a' : '#3a2a22', { opacity: .8 }); pa(near, `M${x0 + 506},420 h328 l14,46 h-356z`, L === 'night' ? '#7a2a2a' : '#e2574c');
      for (const [tx, s] of [[200, 1.1], [1150, .9]]) { rc(near, x0 + tx - 8 * s, 600 - 170 * s, 16 * s, 170 * s, o.wood); ci(near, x0 + tx, 600 - 220 * s, 70 * s, o.tree); ci(near, x0 + tx - 50 * s, 600 - 170 * s, 50 * s, o.tree); ci(near, x0 + tx + 52 * s, 600 - 176 * s, 52 * s, o.tree); }
      for (const lx of [400, 1400]) { if (on) ci(near, x0 + lx - 44, 332, 90, glow); rc(near, x0 + lx - 5, 320, 10, 280, '#3a3f55'); rc(near, x0 + lx - 52, 316, 52, 8, '#3a3f55'); ov(near, x0 + lx - 44, 330, 22, 9, on ? '#fff1c4' : '#d7dbe6'); } }
    // the bus wall with four window openings
    pa(g, `M0,0 H${W} V${FLOOR} H0z ` + [70, 520, 970, 1420].map(wx => hole(wx, 230, 420, 310, 22)).join(' '), grad(['#eee8d6', '#ddd5be']), { 'fill-rule': 'evenodd' });
    for (const wx of [70, 520, 970, 1420]) { rc(g, wx - 5, 225, 430, 320, 'none', { stroke: '#8f8a78', 'stroke-width': 10, rx: 26 }); rc(g, wx + 206, 230, 8, 310, '#8f8a78'); rc(g, wx, 300, 420, 6, '#8f8a78', { opacity: .7 }); }
    rc(g, 0, 562, W, 14, '#e2574c'); rc(g, 0, 640, W, 220, '#c4bca3'); rc(g, 0, 0, W, 100, '#d9d2bd'); rc(g, 0, 96, W, 8, '#b5ad94');
    for (const lx of [300, 960, 1620]) { if (on) ov(g, lx, 112, 240, 150, radial('#fffbe6', .5, .25)); ov(g, lx, 106, 64, 11, on ? '#fffdf0' : '#f4f1e6'); }
    // signs
    rc(g, 470, 180, 150, 38, '#f6c7d4', { rx: 6 }); txt(g, 545, 207, 'LADIES', { 'text-anchor': 'middle', 'font-size': 22, fill: '#a0235a' });
    rc(g, 1262, 180, 196, 38, '#fff', { rx: 6 }); txt(g, 1360, 207, 'NO SMOKING', { 'text-anchor': 'middle', 'font-size': 21, fill: '#c8202f' });
    // the yellow rail and hanging straps
    for (const bx of [200, 760, 1320, 1880]) rc(g, bx - 4, 104, 8, 50, '#c9a03a'); rc(g, 0, 150, W, 12, '#f2c14e', { rx: 6 });
    const straps = []; for (let i = 0; i < 7; i++) { const sx = 140 + i * 270, sg = el('g', {}, g); rc(sg, sx - 4, 160, 8, 44, '#3a3f55', { rx: 3 }); ci(sg, sx, 222, 18, 'none', { stroke: '#4a4f5a', 'stroke-width': 7 }); straps.push({ sg, sx }); }
    // seats, side on, facing the driver on the left
    for (let i = 0; i < 6; i++) { const sx = 60 + i * 350, tr = `rotate(6 ${sx + 28} 790)`;
      rc(g, sx - 150, 792, 16, 68, '#6f7480'); rc(g, sx + 14, 792, 16, 68, '#6f7480');
      rc(g, sx - 10, 566, 76, 230, '#3f8f7a', { rx: 30, transform: tr }); rc(g, sx - 2, 574, 60, 58, '#e9e2cf', { rx: 22, opacity: .8, transform: tr }); ln(g, `M${sx + 6},566 q34,-30 62,4`, '#f2c14e', 9);
      rc(g, sx - 190, 740, 252, 56, '#2f7f6f', { rx: 22 }); }
    floorBand(g, ['#6f747c', '#5a5f67'], '#000', .2); rc(g, 0, 862, W, 10, '#f2c14e', { opacity: .6 });
    R.people = el('g', {}, g);
    R.update = t => { up(t); far.setAttribute('transform', `translate(${-((t * 70) % 1920)},0)`); near.setAttribute('transform', `translate(${-((t * 460) % 1500)},0)`);
      straps.forEach((s, i) => s.sg.setAttribute('transform', `rotate(${Math.sin(t * 2.6 + i * .8) * 6 + Math.sin(t * 6.3 + i) * 1.5} ${s.sx} 156)`)); };
    return R; } });

// ---------- hostel room: a bunk bed, a study table, posters, a guitar ----------
Story.place({ key: 'hostel', name: 'Hostel room', words: ['hostel', 'hostel room', 'pg', 'pg room', 'dorm', 'boys hostel', 'girls hostel', 'हॉस्टल', 'होस्टल', 'छात्रावास', 'पीजी'], glow: '#6fa8c9', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}, warm = isLit(L), on = L !== 'day', steel = '#4a5568';
    rc(g, 0, 0, W, FLOOR, grad(warm ? ['#cfdfe2', '#b9cdd2'] : ['#e6f0f1', '#d2e2e5'])); rc(g, 0, 800, W, 60, '#b4c8cd');
    ov(g, 760, 520, 150, 46, '#fff', { opacity: .12 }); ov(g, 1420, 640, 110, 34, '#fff', { opacity: .1 });
    const f = fan(g, 760, 112, .8); tube(g, 1180, 100, 240, on);
    const up = windowPane(g, 1530, 170, 300, 310, L, 63);
    // the bunk bed
    for (const px of [70, 608]) rc(g, px, 226, 22, 634, steel, { rx: 6 });
    rc(g, 92, 304, 516, 50, '#f4efe6', { rx: 12 }); rc(g, 100, 276, 130, 44, '#ffffff', { rx: 18 }); rc(g, 250, 296, 358, 60, '#e2574c', { rx: 14 }); for (let i = 0; i < 5; i++) rc(g, 280 + i * 66, 296, 14, 60, '#fff', { opacity: .35 });
    rc(g, 70, 350, 560, 16, steel); rc(g, 92, 258, 300, 10, steel, { rx: 5 }); for (const vx of [150, 270, 386]) rc(g, vx, 262, 8, 90, steel);
    pa(g, 'M418,258 h76 v104 q-38,16 -76,0z', '#f2c14e'); rc(g, 418, 330, 76, 10, '#d9a441');
    rc(g, 92, 592, 516, 50, '#f4efe6', { rx: 12 }); rc(g, 100, 566, 130, 44, '#ffffff', { rx: 18 }); rc(g, 230, 584, 378, 60, '#2f6fd6', { rx: 14 }); for (let i = 0; i < 5; i++) rc(g, 262 + i * 70, 584, 10, 60, '#fff', { opacity: .3 }); rc(g, 230, 610, 378, 8, '#fff', { opacity: .3 });
    rc(g, 70, 640, 560, 16, steel);
    rc(g, 524, 366, 10, 494, steel); rc(g, 580, 366, 10, 494, steel); for (let i = 0; i < 4; i++) rc(g, 524, 440 + i * 100, 66, 8, steel);
    rc(g, 120, 764, 230, 96, '#5f7f9f', { rx: 8 }); rc(g, 120, 790, 230, 8, '#3f5f7f'); rc(g, 222, 782, 26, 26, '#f2c14e', { rx: 5 }); pa(g, 'M392,790 h84 l-9,70 h-66z', '#e2574c'); ln(g, 'M396,792 q38,-44 76,0', '#aab2c0', 5);
    // a shirt and a cap on hooks
    rc(g, 664, 300, 170, 10, '#8a5a3c', { rx: 5 }); for (const hx of [700, 800]) ci(g, hx, 310, 7, '#5a3d2b');
    pa(g, 'M670,346 l18,-18 h24 l18,18 l14,34 l-16,8 l-8,-14 v130 h-40 v-130 l-8,14 l-16,-8z', '#3f8f7a'); pa(g, 'M772,330 q28,-30 56,0 l14,10 h-70z', '#23262f');
    // posters and the timetable over the table
    rc(g, 870, 170, 176, 250, '#23262f', { transform: 'rotate(-2 958 295)' }); pa(g, 'M958,214 l16,40 l44,2 l-34,28 l12,42 l-38,-24 l-38,24 l12,-42 l-34,-28 l44,-2z', '#f2c14e'); txt(g, 958, 388, 'ROCK ON', { 'text-anchor': 'middle', 'font-size': 30, fill: '#f4efe6', 'letter-spacing': 3 });
    rc(g, 1076, 176, 200, 136, '#2f6fd6'); rc(g, 1150, 196, 22, 84, '#e9c99a', { rx: 6, transform: 'rotate(32 1161 238)' }); ci(g, 1226, 222, 15, '#e2574c'); txt(g, 1176, 300, 'INDIA', { 'text-anchor': 'middle', 'font-size': 26, fill: '#fff', 'letter-spacing': 4 });
    rc(g, 1076, 332, 200, 86, '#f2c14e', { transform: 'rotate(1.5 1176 375)' }); txt(g, 1176, 386, 'DREAM BIG', { 'text-anchor': 'middle', 'font-size': 28, fill: '#23262f' });
    rc(g, 1306, 190, 160, 200, '#f4efe6'); rc(g, 1306, 190, 160, 36, '#e2574c'); for (let i = 1; i < 4; i++) ln(g, `M${1306 + i * 40},226 v164`, '#b8bfcc', 2); for (let i = 1; i < 4; i++) ln(g, `M1306,${226 + i * 41} h160`, '#b8bfcc', 2);
    for (const [bx, by, c] of [[1316, 236, '#9cc3e6'], [1396, 277, '#ffd98a'], [1356, 318, '#b7e0c2'], [1436, 236, '#f6c7d4'], [1316, 359, '#f6c7d4']]) rc(g, bx, by, 22, 22, c);
    for (const [tx, ty] of [[940, 160], [1160, 168], [1370, 182]]) rc(g, tx, ty, 40, 16, '#fff', { opacity: .7 });
    // the study table: laptop, books, lamp
    lampGlow(g, 1290, 630, 260, warm);
    rc(g, 880, 712, 18, 148, '#7a5137'); rc(g, 1362, 712, 18, 148, '#7a5137'); rc(g, 1190, 712, 180, 118, '#a87a50', { rx: 4 }); ci(g, 1280, 770, 8, '#5a3d2b'); rc(g, 860, 690, 540, 24, '#b98a5e', { rx: 6 });
    rc(g, 950, 582, 160, 104, '#2b3140', { rx: 8 }); const scr = rc(g, 960, 590, 140, 84, warm ? '#9fcbf5' : '#7fa9d6', { rx: 4 }); rc(g, 936, 684, 188, 8, '#8f97a8', { rx: 4 });
    for (let i = 0; i < 4; i++) rc(g, 1150 - i * 4, 672 - i * 18, 112, 18, PAL[i], { rx: 3 });
    rc(g, 886, 650, 34, 40, '#f4efe6', { rx: 6 }); ln(g, 'M896,652 l-6,-30 M906,652 l4,-34 M912,652 l12,-26', '#2f6fd6', 4);
    rc(g, 1300, 680, 70, 10, '#23262f', { rx: 5 }); ln(g, 'M1340,680 L1356,606 L1306,580', '#23262f', 7); pa(g, 'M1262,572 l52,-12 l14,40 l-56,24z', '#e2574c'); if (warm) pa(g, 'M1272,626 l56,-24 l40,88 h-150z', '#fff1c4', { opacity: .3 });
    // a steel cupboard with a kettle, and a guitar leaning on the wall
    rc(g, 1650, 560, 220, 300, '#8fa3ad', { rx: 8 }); rc(g, 1664, 576, 92, 268, '#9db1bb', { rx: 4 }); rc(g, 1764, 576, 92, 268, '#9db1bb', { rx: 4 }); rc(g, 1742, 690, 8, 40, '#5f6b7d', { rx: 4 }); rc(g, 1770, 690, 8, 40, '#5f6b7d', { rx: 4 });
    for (let i = 0; i < 3; i++) rc(g, 1684, 596 + i * 12, 52, 5, '#6f7a8c', { rx: 2 }); ci(g, 1810, 630, 18, '#f2c14e'); pa(g, 'M1800,760 c-8,-12 -24,0 -13,13 l13,12 l13,-12 c11,-13 -5,-25 -13,-13z', '#e2574c');
    pa(g, 'M1690,560 q-8,-60 34,-64 q42,4 34,64z', '#c9ccd6'); ln(g, 'M1756,520 q30,-8 30,24', '#c9ccd6', 8); rc(g, 1716, 488, 16, 10, '#23262f', { rx: 4 });
    rc(g, 1554, 540, 16, 190, '#5a3d2b', { transform: 'rotate(5 1562 760)' }); rc(g, 1560, 520, 30, 44, '#3a2a22', { rx: 6, transform: 'rotate(5 1562 760)' }); ci(g, 1560, 730, 38, '#c9853f'); ci(g, 1556, 796, 54, '#c9853f'); ci(g, 1558, 772, 17, '#3a2a22'); rc(g, 1538, 812, 40, 8, '#3a2a22', { rx: 3 });
    floorBand(g, ['#c9c2b4', '#b0a898'], '#000', .1);
    pa(g, 'M700,925 h520 l44,110 h-608z', '#3f8f7a', { opacity: .4 }); pa(g, 'M690,950 h540 l6,14 h-552z M674,1000 h572 l6,14 h-584z', '#fff', { opacity: .25 });
    R.people = el('g', {}, g);
    R.update = t => { up(t); f(t); scr.setAttribute('opacity', .9 + .1 * Math.sin(t * 3)); };
    return R; } });

// ---------- gym: a mirror wall, a squat rack, dumbbells, a punching bag, a treadmill ----------
Story.place({ key: 'gym', name: 'Gym', words: ['gym', 'gymnasium', 'fitness centre', 'fitness center', 'workout', 'akhada', 'जिम', 'व्यायामशाला', 'अखाड़ा'], glow: '#f08a3c', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, lit = isLit(L), ir = '#1d2027';
    rc(g, 0, 0, W, FLOOR, grad(['#2c313c', '#3a404d'])); rc(g, 0, 262, W, 12, '#f08a3c'); rc(g, 0, 790, W, 70, '#23262f');
    for (const lx of [330, 960, 1590]) { ov(g, lx, 100, 330, 230, radial('#fff1c4', lit ? .5 : .32, .2)); rc(g, lx - 70, 84, 140, 16, '#fffdf0', { rx: 8 }); }
    txt(g, 930, 214, 'NO PAIN', { 'text-anchor': 'end', 'font-size': 84, fill: '#f4efe6', 'letter-spacing': 8 }); txt(g, 990, 214, 'NO GAIN', { 'font-size': 84, fill: '#f08a3c', 'letter-spacing': 8 });
    rc(g, 1610, 130, 220, 92, '#111318', { rx: 10 }); const tm = txt(g, 1720, 196, '00:00', { 'text-anchor': 'middle', 'font-size': 56, fill: '#ff5a4a', 'letter-spacing': 4 });
    // the mirror wall
    rc(g, 392, 302, 1136, 486, ir, { rx: 6 }); for (let i = 0; i < 4; i++) { rc(g, 400 + i * 280, 310, 276, 470, grad(['#b4c4d3', '#93a7ba'])); pa(g, `M${440 + i * 280},780 l90,-470 h46 l-90,470z`, '#fff', { opacity: .13 }); }
    // rolled mats and a punching bag on the left
    rc(g, 50, 640, 38, 220, '#8e44ad', { rx: 19 }); rc(g, 96, 664, 38, 196, '#3f8f7a', { rx: 19 }); ci(g, 69, 652, 9, '#6a2f8a'); ci(g, 115, 676, 9, '#2f6f5f');
    const bag = el('g', {}, g); ln(bag, 'M230,0 V190', '#8f97a8', 6, { 'stroke-dasharray': '10 6' }); rc(bag, 176, 190, 108, 350, '#b3202f', { rx: 46 }); rc(bag, 176, 250, 108, 14, '#7a1525'); rc(bag, 176, 450, 108, 14, '#7a1525'); rc(bag, 192, 214, 16, 300, '#fff', { opacity: .14, rx: 8 });
    for (const kx of [310, 372]) { ln(g, `M${kx - 16},808 q16,-40 32,0`, ir, 11); ci(g, kx, 830, 30, ir); ci(g, kx, 830, 12, kx === 310 ? '#f2c14e' : '#e2574c'); }
    // dumbbell rack
    rc(g, 420, 640, 16, 220, ir); rc(g, 800, 640, 16, 220, ir); rc(g, 420, 716, 396, 12, '#4a4f5a'); rc(g, 420, 812, 396, 12, '#4a4f5a');
    for (let i = 0; i < 5; i++) { const dx = 466 + i * 76, c = ['#e2574c', '#f2c14e', '#3f8f7a', '#2f6fd6', '#8e44ad'][i]; rc(g, dx - 22, 692, 44, 10, '#c9ccd6'); rc(g, dx - 32, 678, 16, 38, c, { rx: 4 }); rc(g, dx + 16, 678, 16, 38, c, { rx: 4 }); }
    for (let i = 0; i < 4; i++) { const dx = 476 + i * 96; rc(g, dx - 26, 780, 52, 12, '#c9ccd6'); rc(g, dx - 42, 760, 22, 52, ir, { rx: 5 }); rc(g, dx + 20, 760, 22, 52, ir, { rx: 5 }); }
    // squat rack with a loaded bar, kept above head height
    for (const ux of [940, 1222]) { rc(g, ux, 380, 20, 480, '#c9ccd6', { rx: 6 }); rc(g, ux - 30, 846, 80, 14, '#8f97a8', { rx: 6 }); rc(g, ux - 6, 468, 32, 14, '#f08a3c', { rx: 5 }); } rc(g, 940, 380, 302, 16, '#c9ccd6', { rx: 6 });
    rc(g, 836, 452, 510, 12, '#dfe3ea', { rx: 6 });
    for (const [px, pw, ph, c] of [[862, 24, 130, ir], [890, 20, 100, '#e2574c'], [914, 14, 72, '#f2c14e'], [1296, 24, 130, ir], [1272, 20, 100, '#e2574c'], [1254, 14, 72, '#f2c14e']]) rc(g, px, 458 - ph / 2, pw, ph, c, { rx: 8 });
    rc(g, 1010, 746, 162, 34, ir, { rx: 14 }); rc(g, 1082, 780, 18, 80, '#4a4f5a'); rc(g, 1040, 848, 100, 12, '#4a4f5a', { rx: 5 });
    // exercise ball and treadmill on the right
    ci(g, 1446, 800, 60, '#3f8f7a'); ov(g, 1424, 772, 20, 12, '#fff', { opacity: .3 });
    const tg = el('g', { transform: 'translate(-56,0)' }, g);
    rc(tg, 1570, 806, 320, 36, ir, { rx: 14 }); const belt = [0, 1, 2, 3].map(() => rc(tg, 0, 812, 26, 6, '#6f7480', { rx: 3 })); rc(tg, 1590, 842, 20, 18, '#4a4f5a'); rc(tg, 1850, 842, 20, 18, '#4a4f5a');
    ln(tg, 'M1852,806 L1806,570', '#c9ccd6', 16); ln(tg, 'M1806,640 H1680', '#c9ccd6', 12); rc(tg, 1748, 520, 124, 72, ir, { rx: 10, transform: 'rotate(-12 1810 556)' }); rc(tg, 1766, 534, 88, 40, '#f08a3c', { rx: 6, transform: 'rotate(-12 1810 556)' });
    floorBand(g, ['#4a4f5a', '#3a3e48'], '#000', .22);
    pa(g, 'M300,900 h1320 l70,140 h-1460z', '#2f8f9f', { opacity: .22 }); pa(g, 'M330,915 h1260 l52,110 h-1364z', 'none', { stroke: '#fff', 'stroke-width': 4, opacity: .15 });
    R.people = el('g', {}, g);
    R.update = t => { bag.setAttribute('transform', `rotate(${Math.sin(t * 1.3) * 3} 230 0)`); const s = Math.floor(t) % 3600; tm.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
      belt.forEach((b, i) => b.setAttribute('x', 1590 + ((i * 70 + t * 160) % 270))); };
    return R; } });

// ---------- cinema hall: the glowing screen, red curtains, rows of seats along the wall ----------
Story.place({ key: 'cinema', name: 'Cinema hall', words: ['cinema', 'cinema hall', 'movie hall', 'movie theatre', 'movie theater', 'theatre', 'theater', 'multiplex', 'picture hall', 'talkies', 'सिनेमा', 'सिनेमा हॉल', 'थिएटर'], glow: '#6a5acd', seat: 'armchair',
  build(g, mood) { const R = {};
    rc(g, 0, 0, W, FLOOR, grad(['#191530', '#261d40']));
    const halo = ov(g, 960, 330, 940, 440, radial('#b9c8ff', .42, .45));
    // the screen, showing a sunset love scene
    rc(g, 372, 100, 1176, 452, '#0c0a18', { rx: 8 }); rc(g, 390, 116, 1140, 420, grad(['#ffc98b', '#f08a5d', '#9a5a8a']));
    const sun = ci(g, 1180, 400, 74, '#fff1c4'); ci(g, 1180, 400, 150, radial('#fff1c4', .5, .3));
    pa(g, 'M390,536 V452 q200,-92 420,-22 q260,82 430,-40 q150,-52 290,28 V536z', '#4a2f5a');
    rc(g, 652, 330, 14, 120, '#2a1a3a'); ci(g, 660, 300, 60, '#2a1a3a'); ci(g, 610, 336, 40, '#2a1a3a'); ci(g, 708, 332, 42, '#2a1a3a');
    for (const [fx, h] of [[840, 0], [886, 8]]) { ci(g, fx, 392 + h, 15, '#2a1a3a'); rc(g, fx - 14, 406 + h, 28, 60, '#2a1a3a', { rx: 12 }); } ln(g, 'M852,430 l24,6', '#2a1a3a', 8);
    const flick = rc(g, 390, 116, 1140, 420, '#fff', { opacity: 0 });
    rc(g, 360, 552, 1200, 16, '#3a2f5a', { rx: 6 });
    // red curtains at the sides
    for (let i = 0; i < 5; i++) { rc(g, i * 62, 0, 63, FLOOR, i % 2 ? '#7a1525' : '#8f1c2e'); rc(g, W - 62 - i * 62, 0, 63, FLOOR, i % 2 ? '#7a1525' : '#8f1c2e'); }
    for (let i = 0; i < 12; i++) pa(g, `M${i * 160},0 h160 v74 q-80,70 -160,0z`, i % 2 ? '#8f1c2e' : '#a02236'); rc(g, 0, 70, W, 8, '#d9b25f', { opacity: .7 });
    // exit sign and wall lamps
    ci(g, 1715, 327, 120, radial('#7dffb0', .28, .3)); rc(g, 1650, 300, 130, 54, '#0f3d24', { rx: 8 }); txt(g, 1715, 340, 'EXIT', { 'text-anchor': 'middle', 'font-size': 34, fill: '#7dffb0', 'letter-spacing': 4 });
    for (const lx of [340, 1580]) { ci(g, lx, 420, 140, radial('#ffcf7a', .45, .25)); pa(g, `M${lx - 22},398 h44 l-9,46 h-26z`, '#ffd98a'); rc(g, lx - 8, 444, 16, 10, '#d9b25f'); }
    // two rows of seats along the bottom of the wall
    for (let i = 0; i < 15; i++) rc(g, -30 + i * 140, 632, 128, 200, '#5a1020', { rx: 30 });
    rc(g, 0, 800, W, 60, '#4a0d1a');
    for (let i = 0; i < 14; i++) { const sx = 40 + i * 140; rc(g, sx, 716, 128, 144, '#9a1c30', { rx: 30 }); rc(g, sx, 800, 128, 60, '#9a1c30'); rc(g, sx + 14, 728, 100, 16, '#c2364a', { rx: 8, opacity: .55 }); rc(g, sx + 120, 776, 26, 84, '#3a0c18', { rx: 8 }); }
    floorBand(g, ['#2a2440', '#1c1830'], '#000', .3);
    pa(g, 'M860,860 h200 l70,220 h-340z', '#7a1525', { opacity: .6 });
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const lx = 960 + s * (124 + i * 22), ly = 890 + i * 56; ov(g, lx, ly, 46, 13, radial('#ffd98a', .5, .3)); ov(g, lx, ly, 12, 4, '#fff1c4'); }
    R.people = el('g', {}, g);
    R.update = t => { flick.setAttribute('opacity', Math.max(0, .05 + .06 * Math.sin(t * 7.3) * Math.sin(t * 1.9))); halo.setAttribute('opacity', .88 + .12 * Math.sin(t * 2.1) * Math.sin(t * .7)); sun.setAttribute("cy", 404 + Math.sin(t * .25) * 16); };
    return R; } });

// ---------- police station: the lock-up, the inspector's desk, a notice board ----------
Story.place({ key: 'police', name: 'Police station', words: ['police station', 'police', 'thana', 'thaana', 'police chowki', 'chowki', 'पुलिस स्टेशन', 'पुलिस', 'थाना'], glow: '#c2a36b', seat: 'bench',
  build(g, mood) { const L = lightOf(mood), R = {}, on = L !== 'day';
    rc(g, 0, 0, W, FLOOR, grad(['#f5e9c9', '#ead8aa'])); rc(g, 0, 606, W, 254, '#6f86a6'); rc(g, 0, 596, W, 12, '#3f5578');
    tube(g, 1250, 110, 260, on); const f = fan(g, 560, 118, .8);
    // the sign: red over blue
    rc(g, 700, 96, 520, 50, '#c8202f'); rc(g, 700, 146, 520, 50, '#1f3f8f'); rc(g, 700, 96, 520, 100, 'none', { stroke: '#f4efe6', 'stroke-width': 6, rx: 4 }); txt(g, 960, 162, 'POLICE STATION', { 'text-anchor': 'middle', 'font-size': 46, fill: '#fff', 'letter-spacing': 5 });
    // the lock-up: a dark cell with a tiny window, then the bars
    rc(g, 50, 250, 430, 610, '#4a4f5a', { rx: 8 }); rc(g, 70, 270, 390, 590, grad(['#2a2d38', '#1c1e27']));
    const cup = sky(g, 300, 310, 120, 80, L, 65); for (let i = 1; i < 4; i++) rc(g, 300 + i * 30 - 3, 310, 6, 80, '#1c1e27'); rc(g, 110, 720, 260, 18, '#3a3f4c', { rx: 6 }); rc(g, 130, 738, 14, 122, '#3a3f4c'); rc(g, 336, 738, 14, 122, '#3a3f4c');
    for (let i = 0; i < 9; i++) rc(g, 88 + i * 44, 270, 12, 590, '#9aa3b2', { rx: 5 }); rc(g, 70, 430, 390, 14, '#7f8898'); rc(g, 70, 700, 390, 14, '#7f8898');
    rc(g, 424, 540, 50, 70, '#c9ccd6', { rx: 8 }); ci(g, 449, 566, 9, '#23262f'); rc(g, 445, 566, 8, 26, '#23262f');
    rc(g, 180, 196, 170, 44, '#23262f', { rx: 8 }); txt(g, 265, 228, 'LOCK-UP', { 'text-anchor': 'middle', 'font-size': 26, fill: '#f4efe6', 'letter-spacing': 3 });
    // notice board with WANTED posters, keys, a clock
    rc(g, 590, 240, 440, 250, '#b98a5e', { rx: 8 }); rc(g, 590, 240, 440, 250, 'none', { stroke: '#7a5137', 'stroke-width': 14, rx: 8 });
    for (const wx of [616, 756]) { rc(g, wx, 266, 120, 160, '#f4efe6', { rx: 3 }); txt(g, wx + 60, 292, 'WANTED', { 'text-anchor': 'middle', 'font-size': 20, fill: '#c8202f' }); ci(g, wx + 60, 334, 24, '#5a5f6b'); pa(g, `M${wx + 22},402 q38,-58 76,0z`, '#5a5f6b'); rc(g, wx + 24, 408, 72, 6, '#8f97a8', { rx: 3 }); ci(g, wx + 60, 268, 6, '#e2574c'); }
    for (const [nx, ny, c] of [[896, 266, '#ffd98a'], [896, 372, '#b7e0c2']]) { rc(g, nx, ny, 110, 90, c, { rx: 3 }); for (let i = 0; i < 4; i++) rc(g, nx + 12, ny + 18 + i * 16, 60 + (i % 2) * 24, 5, '#5a5f6b', { rx: 2, opacity: .6 }); ci(g, nx + 55, ny + 4, 6, '#2f6fd6'); }
    rc(g, 1090, 380, 190, 90, '#5a3d2b', { rx: 6 }); for (let i = 0; i < 5; i++) { ci(g, 1116 + i * 35, 400, 5, '#c9ccd6'); rc(g, 1113 + i * 35, 402, 6, 26 + (i % 2) * 10, '#f2c14e', { rx: 3 }); ci(g, 1116 + i * 35, 436 + (i % 2) * 10, 8, '#f2c14e'); }
    const ck = clock(g, 1186, 290, 44, '#3f5578');
    // a barred window, and a bench for visitors under it
    const up = windowPane(g, 1470, 200, 300, 270, L, 67); for (let i = 1; i < 6; i++) if (i !== 3) rc(g, 1470 + i * 50 - 3, 200, 6, 270, '#4a4f5a');
    for (const bx of [1420, 1790]) rc(g, bx, 640, 18, 220, '#7a5137'); rc(g, 1400, 640, 430, 26, '#b98a5e', { rx: 8 }); rc(g, 1400, 684, 430, 26, '#b98a5e', { rx: 8 }); rc(g, 1390, 744, 450, 26, '#a87a50', { rx: 8 });
    // the desk: files, a red phone, a nameplate, a cap
    rc(g, 700, 712, 600, 148, '#7a5137'); for (let i = 0; i < 3; i++) rc(g, 716 + i * 196, 728, 176, 116, '#8f6243', { rx: 6 }); rc(g, 680, 690, 640, 24, '#a06a44', { rx: 6 });
    for (let i = 0; i < 5; i++) rc(g, 720 + (i % 2) * 8, 678 - i * 13, 130, 12, ['#d9b98a', '#c9a070', '#e2574c', '#d9b98a', '#9cc3e6'][i], { rx: 2 });
    rc(g, 880, 660, 90, 30, '#c8202f', { rx: 8 }); pa(g, 'M872,656 q53,-34 106,0 l-8,12 q-45,-22 -90,0z', '#a01825'); ci(g, 925, 676, 9, '#f4efe6');
    rc(g, 1010, 660, 190, 30, '#23262f', { rx: 4 }); txt(g, 1105, 682, 'INSPECTOR', { 'text-anchor': 'middle', 'font-size': 19, fill: '#f2c14e', 'letter-spacing': 2 });
    pa(g, 'M1226,690 q0,-44 42,-44 q42,0 42,44z', '#b99a5a'); rc(g, 1220, 680, 96, 12, '#7a5a2a', { rx: 5 }); ci(g, 1268, 664, 8, '#f2c14e');
    floorBand(g, ['#b9ad98', '#a09480'], '#000', .1);
    R.people = el('g', {}, g);
    R.update = t => { up(t); cup(t); f(t); ck(t); };
    return R; } });

// ---------- bank: counters behind glass, a token display, an ATM ----------
Story.place({ key: 'bank', name: 'Bank', words: ['bank', 'atm', 'बैंक', 'एटीएम'], glow: '#4f8fd0', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}, on = L !== 'day', blue = '#1f4f9f';
    rc(g, 0, 0, W, FLOOR, grad(['#f3f6fb', '#e0e7f1'])); rc(g, 0, 0, W, 80, '#cfd8e6'); rc(g, 0, 80, W, 20, blue);
    for (const lx of [420, 1500]) tube(g, lx, 72, 260, on);
    // the bank's board, the token display, a clock and a poster
    rc(g, 100, 140, 420, 110, blue, { rx: 12 }); ci(g, 160, 195, 34, '#f2c14e'); pa(g, 'M160,172 l22,14 h-44z M142,190 h36 v6 h-36z M146,198 h6 v16 h-6z M157,198 h6 v16 h-6z M168,198 h6 v16 h-6z M140,214 h40 v6 h-40z', blue); txt(g, 356, 212, 'APNA BANK', { 'text-anchor': 'middle', 'font-size': 44, fill: '#fff', 'letter-spacing': 3 });
    rc(g, 720, 130, 480, 160, '#111318', { rx: 12 }); rc(g, 720, 130, 480, 160, 'none', { stroke: '#5f6b7d', 'stroke-width': 8, rx: 12 });
    txt(g, 840, 178, 'TOKEN', { 'text-anchor': 'middle', 'font-size': 26, fill: '#ffb347', 'letter-spacing': 5 }); txt(g, 1080, 178, 'COUNTER', { 'text-anchor': 'middle', 'font-size': 26, fill: '#ffb347', 'letter-spacing': 5 }); rc(g, 956, 150, 6, 120, '#5f6b7d', { opacity: .6 });
    const tk = txt(g, 840, 262, '27', { 'text-anchor': 'middle', 'font-size': 78, fill: '#ff5a4a', 'letter-spacing': 6 }), cn = txt(g, 1080, 262, '2', { 'text-anchor': 'middle', 'font-size': 78, fill: '#5dff9a' });
    const ck = clock(g, 1330, 200, 46, blue);
    rc(g, 1470, 140, 300, 180, '#f2c14e', { rx: 10 }); pa(g, 'M1510,250 v-44 l50,-36 l50,36 v44z', blue); rc(g, 1548, 220, 24, 30, '#f2c14e'); txt(g, 1690, 214, 'HOME', { 'text-anchor': 'middle', 'font-size': 32, fill: blue }); txt(g, 1690, 250, 'LOAN', { 'text-anchor': 'middle', 'font-size': 32, fill: blue }); txt(g, 1620, 300, 'EASY EMI', { 'text-anchor': 'middle', 'font-size': 24, fill: '#c8202f', 'letter-spacing': 3 });
    // three counters behind glass
    ['CASH', 'DEPOSIT', 'ENQUIRY'].forEach((s, i) => { const x = 300 + i * 420;
      rc(g, x + 90, 560, 120, 86, '#5f6b7d', { opacity: .3, rx: 8 }); rc(g, x + 250, 540, 90, 110, '#5f6b7d', { opacity: .22, rx: 30 });
      rc(g, x + 8, 422, 404, 228, '#bfe0f2', { opacity: .42 }); pa(g, `M${x + 40},650 l80,-228 h50 l-80,228z`, '#fff', { opacity: .22 });
      ci(g, x + 210, 540, 17, 'none', { stroke: '#8a97ab', 'stroke-width': 5, opacity: .7 }); rc(g, x + 150, 628, 120, 22, '#8a97ab', { rx: 8, opacity: .8 });
      rc(g, x + 110, 336, 200, 54, blue, { rx: 8 }); txt(g, x + 210, 374, s, { 'text-anchor': 'middle', 'font-size': 28, fill: '#fff', 'letter-spacing': 3 }); });
    rc(g, 294, 404, 1272, 18, '#8a97ab', { rx: 6 }); for (let i = 0; i < 4; i++) rc(g, 294 + i * 420, 404, 12, 250, '#8a97ab');
    rc(g, 300, 672, 1260, 188, grad(['#2a5fae', blue])); for (let i = 0; i < 6; i++) rc(g, 320 + i * 208, 700, 184, 136, '#fff', { opacity: .08, rx: 6 }); rc(g, 300, 690, 1260, 8, '#f2c14e'); rc(g, 280, 650, 1300, 26, '#eee4cf', { rx: 8 });
    // a stand of forms on the left, the ATM on the right
    rc(g, 90, 600, 160, 260, '#e9edf3', { rx: 10 }); for (let i = 0; i < 3; i++) { rc(g, 104, 620 + i * 76, 132, 60, '#cfd8e6', { rx: 6 }); rc(g, 116, 612 + i * 76, 108, 40, ['#f6c7d4', '#ffd98a', '#b7e0c2'][i], { rx: 3 }); }
    rc(g, 100, 548, 140, 40, blue, { rx: 6 }); txt(g, 170, 576, 'FORMS', { 'text-anchor': 'middle', 'font-size': 22, fill: '#fff', 'letter-spacing': 3 });
    rc(g, 1610, 400, 230, 460, '#e3e7ee', { rx: 14 }); rc(g, 1610, 400, 230, 74, '#c8202f', { rx: 14 }); txt(g, 1725, 454, 'ATM', { 'text-anchor': 'middle', 'font-size': 46, fill: '#fff', 'letter-spacing': 6 });
    rc(g, 1646, 500, 158, 112, '#23262f', { rx: 8 }); const as = rc(g, 1656, 510, 138, 92, '#6fa8e6', { rx: 4 }); for (let i = 0; i < 3; i++) rc(g, 1672, 528 + i * 22, 80 + (i % 2) * 26, 8, '#fff', { opacity: .6, rx: 4 });
    rc(g, 1680, 640, 90, 66, '#aab2c0', { rx: 6 }); for (let i = 0; i < 9; i++) rc(g, 1690 + (i % 3) * 26, 648 + Math.floor(i / 3) * 18, 18, 12, '#f4f6fa', { rx: 3 }); rc(g, 1660, 730, 130, 12, '#23262f', { rx: 5 }); rc(g, 1786, 644, 34, 8, '#23262f', { rx: 3 }); const led = ci(g, 1803, 666, 6, '#5dff9a');
    floorBand(g, ['#e3e6ea', '#c9ced6'], '#000', .08);
    for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) pa(g, `M${i * 150 - j * 60},${FLOOR + j * 110} h150 l-60,110 h-150z`, '#fff', { opacity: .16 });
    R.people = el('g', {}, g);
    R.update = t => { ck(t); const n = Math.floor(t / 6); tk.textContent = String(27 + n % 60); cn.textContent = String(1 + (n + 1) % 3); tk.setAttribute('opacity', (t % 6) < 1.2 && Math.floor(t * 5) % 2 ? .3 : 1);
      led.setAttribute('opacity', Math.floor(t * 2) % 2 ? 1 : .25); as.setAttribute('opacity', .9 + .1 * Math.sin(t * 2.5)); };
    return R; } });

// ---------- airport: a wall of glass with a plane outside, a departure board, rows of seats ----------
Story.place({ key: 'airport', name: 'Airport', words: ['airport', 'air port', 'hawai adda', 'terminal', 'departure', 'एयरपोर्ट', 'हवाई अड्डा', 'हवाईअड्डा'], glow: '#8ecae6', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}, on = L !== 'day', night = L === 'night', o = OUT[L];
    const up = sky(g, 0, 100, W, 560, L, 77);
    // outside: far buildings, the control tower, the tarmac
    for (const [bx, bw, bh] of [[0, 300, 70], [1240, 420, 56], [1700, 220, 90]]) rc(g, bx, 580 - bh, bw, bh, o.far, { opacity: .8 });
    rc(g, 1492, 330, 24, 250, o.build); pa(g, 'M1462,330 h84 l-12,-44 h-60z', o.build); rc(g, 1474, 296, 60, 20, on ? '#ffd98a' : '#dfeefa'); rc(g, 1502, 250, 4, 40, o.build); const beacon = ci(g, 1504, 248, 7, '#ff5a4a');
    rc(g, 0, 576, W, 90, night ? '#3a4050' : L === 'rain' ? '#6f7885' : L === 'evening' ? '#8f7f7f' : '#9aa3ae'); for (let i = 0; i < 10; i++) rc(g, 40 + i * 200, 624, 110, 8, '#f2c14e', { opacity: .7 });
    if (on) for (let i = 0; i < 14; i++) ci(g, 60 + i * 140, 584, 5, i % 2 ? '#5aa9ff' : '#ffd98a');
    // a plane taking off, far away
    const fly = el('g', {}, g); pa(fly, 'M-60,0 q0,-12 20,-12 h70 q34,2 40,12 q-10,10 -40,10 h-70 q-20,0 -20,-10z', night ? '#aab4c8' : '#ffffff'); pa(fly, 'M-52,-10 l-16,-30 h18 l24,30z', '#e2574c'); pa(fly, 'M-4,2 l-30,26 h20 l36,-26z', night ? '#8f98ac' : '#dfe6ee'); const blink = ci(fly, 6, 12, 4, '#ff5a4a');
    // the parked plane, side on
    const body = night ? '#c5cede' : '#f6f9fc';
    pa(g, 'M250,426 l-56,-150 h76 l124,150z', '#2f6fd6'); pa(g, 'M214,330 l18,48 h100 l-40,-48z', '#f2c14e');
    pa(g, 'M190,470 l-50,-34 h130 l60,34z', night ? '#aab4c8' : '#dfe6ee');
    pa(g, 'M200,480 q-30,-52 60,-58 H900 q140,8 190,62 q-50,44 -190,44 H330 q-90,0 -130,-48z', body); pa(g, 'M240,504 H1070 q-60,24 -170,24 H330 q-56,0 -90,-24z', '#000', { opacity: .08 });
    ln(g, 'M214,474 H1076', '#2f6fd6', 7); pa(g, 'M1010,450 q44,6 62,26 h-74z', '#23364f');
    for (let i = 0; i < 17; i++) rc(g, 380 + i * 34, 440, 15, 20, on ? '#ffe9a8' : '#3a5f8f', { rx: 6 }); rc(g, 320, 436, 28, 58, 'none', { stroke: '#aab4c2', 'stroke-width': 4, rx: 8 }); rc(g, 940, 436, 28, 58, 'none', { stroke: '#aab4c2', 'stroke-width': 4, rx: 8 });
    rc(g, 610, 524, 120, 46, '#8f9bb0', { rx: 23 }); ov(g, 724, 547, 10, 20, '#3a4252'); pa(g, 'M520,500 h260 l-150,74 h-150z', night ? '#aab4c8' : '#dfe6ee');
    for (const gx of [470, 940]) { rc(g, gx - 4, 524, 8, 44, '#6f7a8c'); ci(g, gx - 12, 574, 14, '#23262f'); ci(g, gx + 12, 574, 14, '#23262f'); }
    // the glass wall: frames, the ceiling, the low wall under the glass
    for (const mx of [60, 560, 1060, 1560]) rc(g, mx - 7, 100, 14, 566, '#5f6f86'); rc(g, 0, 300, W, 8, '#5f6f86', { opacity: .8 }); rc(g, 0, 0, W, 104, grad(['#e9eef5', '#d5dde8'])); rc(g, 0, 100, W, 10, '#5f6f86');
    for (const lx of [330, 960, 1590]) { if (on) ov(g, lx, 100, 300, 170, radial('#fffbe6', .45, .25)); rc(g, lx - 110, 84, 220, 12, on ? '#fffdf0' : '#f4f6fa', { rx: 6 }); }
    rc(g, 0, 660, W, 200, grad(['#e1e7f0', '#c9d2df'])); rc(g, 0, 654, W, 14, '#5f6f86'); rc(g, 0, 820, W, 40, '#b4bfcf');
    // signs hanging from the ceiling: the gate, the departure board
    rc(g, 150, 104, 6, 36, '#5f6f86'); rc(g, 400, 104, 6, 36, '#5f6f86'); rc(g, 120, 138, 320, 92, '#f2c14e', { rx: 10 }); txt(g, 236, 202, 'GATE 4', { 'text-anchor': 'middle', 'font-size': 50, fill: '#23262f' }); pa(g, 'M350,184 h44 v-16 l34,26 l-34,26 v-16 h-44z', '#23262f');
    rc(g, 1240, 104, 6, 30, '#5f6f86'); rc(g, 1760, 104, 6, 30, '#5f6f86'); rc(g, 1180, 130, 640, 250, '#141821', { rx: 10 }); txt(g, 1206, 172, 'DEPARTURES', { 'font-size': 28, fill: '#ffd98a', 'letter-spacing': 5 }); rc(g, 1200, 184, 600, 3, '#3a4252');
    const rows = [['06:15', 'DELHI', '6E 201', 'BOARDING', '#5dff9a'], ['06:40', 'MUMBAI', 'AI 635', 'ON TIME', '#f4efe6'], ['07:05', 'BENGALURU', 'UK 811', 'DELAYED', '#ff6b5a'], ['07:30', 'JAIPUR', 'SG 142', 'ON TIME', '#f4efe6']]; let brd = null;
    rows.forEach(([a, b, c, d, col], i) => { const y = 226 + i * 44, o2 = { 'font-size': 24, fill: '#ffd98a', 'font-weight': 600 }; txt(g, 1206, y, a, o2); txt(g, 1300, y, b, o2); txt(g, 1500, y, c, o2); const e = txt(g, 1796, y, d, { 'font-size': 24, fill: col, 'text-anchor': 'end' }); if (!i) brd = e; });
    // seats against the low wall, and luggage
    for (const bx of [330, 1010]) { rc(g, bx + 60, 800, 16, 60, '#8f97a8'); rc(g, bx + 524, 800, 16, 60, '#8f97a8'); rc(g, bx + 40, 852, 56, 8, '#6f7a8c', { rx: 4 }); rc(g, bx + 504, 852, 56, 8, '#6f7a8c', { rx: 4 }); rc(g, bx, 790, 600, 14, '#8f97a8', { rx: 6 });
      for (let i = 0; i < 4; i++) { rc(g, bx + 8 + i * 148, 676, 136, 96, '#2f6fd6', { rx: 18 }); rc(g, bx + 8 + i * 148, 762, 136, 30, '#3a7be0', { rx: 10 }); } for (let i = 0; i <= 4; i++) rc(g, bx - 2 + i * 148, 744, 14, 40, '#6f7a8c', { rx: 5 }); }
    rc(g, 1680, 730, 110, 130, '#e2574c', { rx: 12 }); rc(g, 1710, 700, 50, 34, 'none', { stroke: '#6f7a8c', 'stroke-width': 7, rx: 8 }); rc(g, 1680, 780, 110, 8, '#b3342a'); rc(g, 1796, 780, 76, 80, '#f2c14e', { rx: 10 }); rc(g, 1820, 762, 28, 22, 'none', { stroke: '#6f7a8c', 'stroke-width': 6, rx: 6 });
    floorBand(g, ['#dde3ea', '#c2cbd6'], '#000', .08);
    for (let i = 0; i < 9; i++) pa(g, `M${i * 240 - 80},${FLOOR} l-120,220 h70 l120,-220z`, '#fff', { opacity: .16 });
    plant(g, 150, 788, .85, '#f4efe6');
    R.people = el('g', {}, g);
    R.update = t => { up(t); const f = (t / 16) % 1; fly.setAttribute('transform', `translate(${-160 + f * 2300},${520 - f * 420 - Math.sin(f * Math.PI) * 60}) rotate(${-14 + f * 6}) scale(.9)`); blink.setAttribute('opacity', Math.floor(t * 2.5) % 2 ? 1 : .15);
      beacon.setAttribute('opacity', Math.floor(t * 1.4) % 2 ? 1 : .2); brd.setAttribute('opacity', Math.floor(t * 1.6) % 2 ? 1 : .35); };
    return R; } });

// ---------- hotel lobby: the reception desk, a chandelier, lift doors, a luggage trolley ----------
Story.place({ key: 'hotel', name: 'Hotel lobby', words: ['hotel', 'hotel lobby', 'lobby', 'reception', 'resort', 'lodge', 'होटल', 'रिसेप्शन', 'लॉबी'], glow: '#e0b86a', seat: 'armchair',
  build(g, mood) { const L = lightOf(mood), R = {}, warm = isLit(L), gold = '#d9b25f', dg = '#b8862f';
    rc(g, 0, 0, W, FLOOR, grad(warm ? ['#efdcb6', '#dfc594'] : ['#f8eedb', '#ecdcbb'])); rc(g, 0, 0, W, 84, '#e6d3ab'); rc(g, 0, 84, W, 10, gold);
    for (const [px, pw] of [[400, 730], [1640, 250]]) rc(g, px, 270, pw, 300, 'none', { stroke: gold, 'stroke-width': 5, opacity: .55, rx: 6 });
    rc(g, 0, 780, W, 80, '#dcc9a2'); rc(g, 0, 772, W, 8, gold);
    // a tall window with drapes, and the luggage trolley under it
    const up = windowPane(g, 110, 180, 230, 400, L, 79); pa(g, 'M84,150 h90 q-10,230 -50,460 h-40z', '#b3202f'); pa(g, 'M366,150 h-90 q10,230 50,460 h40z', '#b3202f'); rc(g, 70, 140, 310, 20, dg, { rx: 10 });
    ln(g, 'M126,822 V650 q100,-80 200,0 V822', gold, 9); rc(g, 108, 818, 236, 14, dg, { rx: 6 }); ci(g, 140, 846, 13, '#3a3f55'); ci(g, 312, 846, 13, '#3a3f55');
    rc(g, 146, 738, 164, 80, '#7a3f2f', { rx: 12 }); rc(g, 146, 770, 164, 8, '#5a2a1f'); rc(g, 170, 676, 116, 62, '#2f5f8f', { rx: 12 }); rc(g, 212, 664, 32, 16, 'none', { stroke: '#23262f', 'stroke-width': 5, rx: 6 });
    // RECEPTION, three clocks, the desk
    txt(g, 765, 346, 'RECEPTION', { 'text-anchor': 'middle', 'font-size': 60, fill: dg, 'letter-spacing': 14 }); rc(g, 560, 368, 410, 5, gold);
    const cks = ['DELHI', 'LONDON', 'TOKYO'].map((s, i) => { txt(g, 620 + i * 145, 500, s, { 'text-anchor': 'middle', 'font-size': 18, fill: '#8a6a3a', 'letter-spacing': 3 }); return clock(g, 620 + i * 145, 436, 34, dg, i * 1.3); });
    rc(g, 420, 646, 690, 214, grad(['#6a4630', '#553623']), { rx: 6 }); for (let i = 0; i < 4; i++) rc(g, 444 + i * 166, 716, 144, 124, '#000', { opacity: .12, rx: 6 }); rc(g, 420, 696, 690, 8, gold); rc(g, 400, 624, 730, 26, '#f6efe2', { rx: 8 });
    pa(g, 'M500,624 q0,-34 34,-34 q34,0 34,34z', gold); ci(g, 534, 586, 7, dg); rc(g, 490, 618, 88, 8, dg, { rx: 4 });
    rc(g, 690, 604, 130, 20, '#7a3f2f', { rx: 4 }); rc(g, 696, 596, 118, 12, '#fffaf0', { rx: 3 }); ln(g, 'M834,620 l26,-30', '#23262f', 5);
    lampGlow(g, 1040, 560, warm ? 240 : 150, true, '#ffe3a0'); pa(g, 'M1012,624 q-8,-50 28,-52 q36,2 28,52z', '#9cc3e6'); for (const [fx, fy, c] of [[1010, 540, '#ff8fa3'], [1040, 518, '#fff3e0'], [1070, 540, '#e2574c'], [1026, 560, '#f6c7d4'], [1056, 562, '#ff8fa3']]) { ln(g, `M1040,580 L${fx},${fy}`, '#3f8f5a', 4); ci(g, fx, fy, 16, c); }
    // the lift
    rc(g, 1240, 310, 340, 550, dg, { rx: 8 }); rc(g, 1256, 326, 308, 534, '#8f97a8'); rc(g, 1262, 332, 146, 528, grad(['#d3dae3', '#aab2c0'])); rc(g, 1412, 332, 146, 528, grad(['#d3dae3', '#aab2c0'])); for (const dx of [1290, 1440]) pa(g, `M${dx},860 l60,-528 h30 l-60,528z`, '#fff', { opacity: .2 });
    rc(g, 1340, 236, 140, 54, '#141821', { rx: 8 }); const fl = txt(g, 1396, 276, '1', { 'text-anchor': 'middle', 'font-size': 36, fill: '#ffb347' }), ar = pa(g, 'M1438,278 l14,-26 l14,26z', '#ffb347');
    rc(g, 1598, 560, 30, 76, '#c9ccd6', { rx: 6 }); ci(g, 1613, 582, 8, '#ffb347'); ci(g, 1613, 612, 8, '#8f97a8');
    // an armchair and a painting on the right
    frame(g, 1690, 300, 150, 190, '#f6c7d4', '#ffd98a');
    rc(g, 1670, 640, 200, 170, '#8f2f3f', { rx: 40 }); rc(g, 1650, 720, 240, 110, '#a53a4b', { rx: 30 }); rc(g, 1690, 660, 160, 80, '#b5485a', { rx: 26 }); rc(g, 1672, 826, 20, 34, dg); rc(g, 1848, 826, 20, 34, dg);
    // the chandelier
    lampGlow(g, 960, 190, warm ? 470 : 360, true, '#ffe3a0');
    rc(g, 957, 0, 6, 126, dg); const cr = [el('g', {}, g), el('g', {}, g)];
    for (const [y, rx, n] of [[136, 70, 5], [186, 170, 11], [238, 120, 8]]) { ov(g, 960, y, rx, 14, 'none', { stroke: dg, 'stroke-width': 9 }); for (let i = 0; i < n; i++) { const cx = 960 - rx + (i + .5) * (2 * rx / n); pa(cr[i % 2], `M${cx},${y + 12} l8,20 l-8,24 l-8,-24z`, '#fff7d6', { stroke: dg, 'stroke-width': 2 }); } }
    for (let i = 0; i < 6; i++) { const cx = 820 + i * 56; rc(g, cx - 5, 148, 10, 30, '#fffaf0', { rx: 3 }); ov(g, cx, 140, 6, 10, '#ffb347'); }
    pa(g, 'M960,252 l14,30 l-14,34 l-14,-34z', '#fff7d6', { stroke: dg, 'stroke-width': 2 });
    floorBand(g, ['#efe6d6', '#d9cbb2'], '#000', .07);
    ov(g, 960, 985, 520, 70, 'none', { stroke: gold, 'stroke-width': 8, opacity: .5 }); ov(g, 960, 985, 380, 50, gold, { opacity: .16 }); pa(g, 'M960,925 l150,60 l-150,60 l-150,-60z', gold, { opacity: .25 });
    plant(g, 1206, 786, .85, gold);
    R.people = el('g', {}, g);
    R.update = t => { up(t); cks.forEach(c => c(t)); cr.forEach((c, i) => c.setAttribute('opacity', .7 + .3 * Math.sin(t * 2.4 + i * 3.14)));
      const k = Math.floor(t / 2.5) % 8, n = k < 5 ? k + 1 : 9 - k; fl.textContent = String(n); ar.setAttribute('transform', k < 4 ? '' : 'rotate(180 1452 265)'); };
    return R; } });

// ---------- party room: balloons, a HAPPY BIRTHDAY banner, fairy lights, the cake table ----------
Story.place({ key: 'party', name: 'Party room', words: ['party', 'party room', 'birthday', 'birthday party', 'janamdin', 'celebration', 'पार्टी', 'जन्मदिन', 'बर्थडे'], glow: '#ff8fb3', seat: 'chair',
  build(g, mood) { const L = lightOf(mood), R = {}, warm = isLit(L), r = rnd(113), cols = ['#ff5a7a', '#ffc93c', '#4fc3f7', '#7ddc8a', '#b57aff', '#ff8a3c'];
    rc(g, 0, 0, W, FLOOR, grad(['#3b2f73', '#4d3c94'])); rc(g, 0, 796, W, 64, '#35296a');
    ci(g, 960, 520, 700, radial('#ffcf9a', warm ? .34 : .22, .4));
    // paper streamers from the ceiling
    for (let i = 0; i < 9; i++) { const sx = 130 + i * 208; ln(g, `M${sx},60 q26,26 0,52 q-26,26 0,52`, cols[i % 6], 9, { opacity: .85 }); }
    // fairy lights
    const tw = [0, 1, 2, 3].map(() => el('g', {}, g)); const glows = ['#ffd98a', '#ff8fa3', '#9cc3e6', '#b7e0c2'].map(c => radial(c, .4, .25)); ln(g, 'M0,96 Q480,190 960,104 Q1440,190 1920,96', '#23262f', 3);
    for (let i = 0; i <= 30; i++) { const f = i / 30, half = f < .5 ? f * 2 : (f - .5) * 2, y = (f < .5 ? lerp(96, 104, half) : lerp(104, 96, half)) + Math.sin(half * Math.PI) * 44, c = ['#ffd98a', '#ff8fa3', '#9cc3e6', '#b7e0c2'][i % 4]; ci(tw[i % 4], f * W, y + 10, 26, glows[i % 4]); ci(tw[i % 4], f * W, y + 10, 8, c); }
    // the banner
    'HAPPY BIRTHDAY'.split('').forEach((ch, i) => { if (ch === ' ') return; const bx = 336 + i * 92, by = 232 + Math.sin(i / 13 * Math.PI) * 36; pa(g, `M${bx},${by} h84 v84 l-42,26 l-42,-26z`, cols[i % 6]); txt(g, bx + 42, by + 66, ch, { 'text-anchor': 'middle', 'font-size': 58, fill: '#fff' }); });
    ln(g, 'M300,226 Q960,296 1620,226', '#f4efe6', 4);
    // bunches of balloons in the corners
    const bal = [];
    for (const [cx, sd] of [[190, 1], [1730, -1]]) { const bg = el('g', {}, g); bal.push(bg);
      [[0, 300, 0], [-86, 380, 1], [84, 372, 2], [-30, 470, 3], [70, 500, 4], [-110, 540, 5]].forEach(([dx, y, c], i) => { const x = cx + dx * sd; ln(bg, `M${x},${y + 70} Q${cx + dx * sd * .3},${y + 200} ${cx},800`, '#f4efe6', 2, { opacity: .6 }); ov(bg, x, y, 58, 70, cols[(c + (sd > 0 ? 0 : 3)) % 6]); pa(bg, `M${x - 8},${y + 76} l8,-10 l8,10z`, cols[(c + (sd > 0 ? 0 : 3)) % 6]); ov(bg, x - 20, y - 26, 12, 20, '#fff', { opacity: .35 }); }); }
    rc(g, 170, 800, 40, 60, '#f2c14e', { rx: 8 }); rc(g, 1710, 800, 40, 60, '#f2c14e', { rx: 8 });
    // presents against the wall
    for (const [px, py, pw, ph, c, rb] of [[470, 740, 150, 120, '#4fc3f7', '#ffc93c'], [548, 664, 100, 76, '#ff5a7a', '#fff'], [1300, 730, 130, 130, '#7ddc8a', '#ff5a7a'], [1440, 770, 110, 90, '#b57aff', '#ffc93c']]) { rc(g, px, py, pw, ph, c, { rx: 8 }); rc(g, px + pw / 2 - 9, py, 18, ph, rb); rc(g, px, py + ph / 2 - 8, pw, 16, rb, { opacity: .9 }); pa(g, `M${px + pw / 2},${py} q-34,-40 -42,-8 q8,14 42,8 q34,6 42,-8 q-8,-32 -42,8z`, rb); }
    // the cake table
    rc(g, 730, 820, 18, 40, '#7a5137'); rc(g, 1172, 820, 18, 40, '#7a5137'); pa(g, `M700,700 h520 v126 ${scal(520, 8, 26)}z`, '#fff7fb'); for (let i = 0; i < 9; i++) ci(g, 740 + i * 55, 760 + (i % 2) * 30, 9, cols[i % 6], { opacity: .6 }); rc(g, 688, 688, 544, 20, '#ffffff', { rx: 9 });
    ci(g, 960, 520, 150, radial('#ffd98a', .5, .3));
    ov(g, 960, 688, 170, 12, '#e9dcc3'); rc(g, 850, 612, 220, 76, '#f6a5c0', { rx: 12 }); pa(g, 'M850,626 v-4 q0,-10 12,-10 h196 q12,0 12,10 v4 q-14,24 -28,2 q-13,26 -27,0 q-14,26 -28,0 q-13,24 -27,0 q-14,26 -28,0 q-13,26 -27,0 q-14,24 -28,0 q-13,22 -27,-2z', '#fff7fb');
    rc(g, 890, 548, 140, 66, '#fff0d6', { rx: 10 }); pa(g, 'M890,560 v-2 q0,-10 10,-10 h120 q10,0 10,10 v2 q-12,22 -23,0 q-12,24 -24,0 q-11,24 -23,0 q-12,24 -24,0 q-11,24 -23,0 q-11,20 -23,0z', '#ff8fb3');
    for (let i = 0; i < 6; i++) ci(g, 872 + i * 35, 666, 8, i % 2 ? '#ffc93c' : '#e2574c');
    const fl = []; for (let i = 0; i < 5; i++) { const cx = 912 + i * 24; rc(g, cx - 4, 518, 8, 32, cols[i], { rx: 3 }); fl.push({ e: ov(g, cx, 508, 5, 10, '#ffb347'), cx }); }
    for (let i = 0; i < 3; i++) pa(g, `M${740 + i * 34},688 l22,-64 l22,64z`, cols[(i * 2 + 1) % 6]); ci(g, 762, 622, 7, '#fff'); ci(g, 796, 622, 7, '#fff'); ci(g, 830, 622, 7, '#fff');
    for (let i = 0; i < 3; i++) { rc(g, 1100 + i * 38, 640, 28, 48, '#fff', { rx: 5, opacity: .9 }); rc(g, 1100 + i * 38, 660, 28, 28, cols[(i + 2) % 6], { rx: 5, opacity: .8 }); ln(g, `M${1120 + i * 38},640 l8,-26`, '#f4efe6', 4); }
    floorBand(g, ['#c9a57a', '#b08a60'], '#000', .08);
    for (let i = 0; i < 34; i++) { const cx = 40 + r() * 1840, cy = 880 + r() * 180, c = cols[Math.floor(r() * 6)]; if (r() > .5) ov(g, cx, cy, 9, 4, c, { opacity: .8 }); else rc(g, cx, cy, 18, 6, c, { opacity: .8, transform: `rotate(${r() * 60 - 30} ${cx} ${cy})` }); }
    R.people = el('g', {}, g);
    R.update = t => { tw.forEach((e, i) => e.setAttribute('opacity', .6 + .4 * Math.sin(t * 2.4 + i * 1.57))); bal.forEach((b, i) => b.setAttribute('transform', `translate(${Math.sin(t * .8 + i * 2) * 6},${Math.sin(t * 1.1 + i) * 8})`));
      fl.forEach((o, i) => { o.e.setAttribute('ry', 10 + Math.sin(t * 12 + i * 1.7) * 2); o.e.setAttribute('cx', o.cx + Math.sin(t * 8 + i) * 1.2); }); };
    return R; } });

})();
