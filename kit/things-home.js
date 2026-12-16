// Scriptly: a fifth set of things: the kitchen and the house, festivals, games, street food, music, and a swing.
// Drawn around (0,0) = the hand (or the ground point for things that stand beside someone), in the rig's units.
(function () {
const T = def => Story.thing(def);
const line = (g, d, c, w = 6, extra) => el('path', Object.assign({ d, stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, extra || {}), g);
const box = (g, x, y, w, h, fill, rx = 0, extra) => el('rect', Object.assign({ x, y, width: w, height: h, rx, fill }, extra || {}), g);
const dot = (g, cx, cy, r, fill, extra) => el('circle', Object.assign({ cx, cy, r, fill }, extra || {}), g);
const shape = (g, d, fill, extra) => el('path', Object.assign({ d, fill }, extra || {}), g);

// ---- kitchen and house
T({ key: 'belan', name: 'Rolling pin', words: ['belan', 'rolling pin', 'velan'], seen: 'बेलन', arm: 60, scale: 1.4,
  make: g => { box(g, -9, -150, 18, 140, '#d9a86a', 8); box(g, -6, -170, 12, 24, '#a87a40', 5); box(g, -6, -14, 12, 24, '#a87a40', 5); return {}; } });
T({ key: 'cooker', name: 'Pressure cooker', words: ['pressure cooker', 'cooker', 'kukar', 'pateela', 'handi', 'cooking pot'], seen: 'कुकर|हांडी', arm: 30,
  make: g => { box(g, -60, -110, 120, 100, '#c8ccd6', 18); box(g, -66, -120, 132, 18, '#9aa0b0', 8); line(g, 'M60,-112 h70', '#23262f', 12); box(g, -8, -150, 16, 32, '#23262f', 4); return {}; } });
T({ key: 'iron', name: 'Iron', words: ['iron', 'press', 'clothes iron', 'istri'], seen: 'इस्त्री|प्रेस', arm: 40, scale: 1.3,
  make: g => { shape(g, 'M-70,-20 Q-70,-70 0,-70 L60,-70 Q70,-20 60,-20Z', '#2f6fd6'); box(g, -76, -24, 146, 10, '#c8ccd6', 4); line(g, 'M-40,-70 Q-20,-110 30,-104 L40,-70', '#23262f', 10); return {}; } });
T({ key: 'fridge', name: 'Fridge', words: ['fridge', 'refrigerator', 'freeze'], seen: 'फ्रिज', ground: true, offset: 330,
  make: g => { box(g, -120, -640, 240, 640, '#e3e7ee', 20); line(g, 'M-120,-420 H120', '#b8bec9', 4); box(g, 80, -600, 12, 120, '#9aa0b0', 6); box(g, 80, -380, 12, 160, '#9aa0b0', 6); dot(g, -60, -560, 16, '#ff8fa3'); dot(g, -20, -540, 12, '#f2c14e'); return {}; } });
T({ key: 'stove', name: 'Gas stove', words: ['gas stove', 'stove', 'chulha', 'gas', 'burner', 'cooking gas'], seen: 'चूल्हा|गैस', ground: true, offset: 300,
  make: g => { box(g, -170, -380, 340, 380, '#8a5a3c'); box(g, -190, -400, 380, 30, '#a87a50'); box(g, -150, -440, 300, 40, '#3a3f55', 10); const fl = [-80, 80].map(x => { dot(g, x, -446, 26, '#23262f'); return shape(g, '', '#2f8fff', { opacity: .85 }); }); return { fl }; },
  tick: (o, t) => o.fl.forEach((f, i) => { const x = i ? 80 : -80, h = 14 + 4 * Math.sin(t * 20 + i); f.setAttribute('d', `M${x - 22},-446 Q${x - 10},${-446 - h} ${x},-446 Q${x + 10},${-446 - h} ${x + 22},-446Z`); }) });
T({ key: 'tablefan', name: 'Fan', words: ['fan', 'table fan', 'pankha fan', 'cooler', 'ceiling fan'], seen: 'पंखा|कूलर', ground: true, offset: 260,
  make: g => { box(g, -60, -20, 120, 20, '#3a3f55', 8); line(g, 'M0,-20 V-260', '#3a3f55', 14); dot(g, 0, -320, 90, 'none', { stroke: '#9aa0b0', 'stroke-width': 6 }); const b = el('g', { transform: 'translate(0,-320)' }, g);
    for (let i = 0; i < 3; i++) shape(b, 'M0,0 Q30,-70 0,-80 Q-30,-70 0,0Z', '#9cc3e6', { transform: `rotate(${i * 120})` }); dot(g, 0, -320, 16, '#3a3f55'); return { b }; },
  tick: (o, t) => o.b.setAttribute('transform', `translate(0,-320) rotate(${(t * 900) % 360})`) });
T({ key: 'sewing', name: 'Sewing machine', words: ['sewing machine', 'silai machine', 'sewing', 'silai'], seen: 'सिलाई मशीन', ground: true, offset: 300,
  make: g => { box(g, -160, -300, 320, 30, '#8a5a3c'); for (const x of [-150, 130]) box(g, x, -270, 20, 270, '#3a3f55'); shape(g, 'M-110,-300 V-420 H90 Q120,-420 120,-390 V-340 H-40 V-300Z', '#23262f');
    dot(g, 110, -380, 30, '#c8ccd6'); box(g, -20, -340, 8, 40, '#c8ccd6'); return {}; } });
T({ key: 'jhoola', name: 'Swing', words: ['jhoola', 'swing', 'jhula', 'jhoola swing', 'garden swing', 'sawan ka jhoola'], seen: 'झूला', ground: true, offset: 360,
  make: g => { for (const x of [-200, 200]) line(g, `M${x},0 L${x * .8},-700`, '#6a4430', 22); line(g, 'M-180,-700 H180', '#6a4430', 22); const s = el('g', {}, g);
    line(s, 'M-110,-700 V-240 M110,-700 V-240', '#c9a46a', 6); box(s, -140, -250, 280, 26, '#8a5a3c', 8); for (let i = 0; i < 6; i++) dot(s, -100 + i * 40, -700 + (i % 2) * 20 + 80, 10, ['#ff4f7b', '#f2c14e'][i % 2]); return { s }; },
  tick: (o, t) => o.s.setAttribute('transform', `rotate(${(6 * Math.sin(t * 1.6)).toFixed(2)} 0 -700)`) });
// ---- festivals
T({ key: 'gulal', name: 'Holi colours', words: ['gulal', 'holi colours', 'holi colors', 'colours', 'colors', 'rang', 'abir', 'holi rang', 'color plate'], seen: 'गुलाल|रंग|अबीर', arm: 30,
  make: g => { el('ellipse', { cx: 0, cy: -20, rx: 80, ry: 20, fill: '#c8ccd6' }, g); for (const [x, c] of [[-44, '#ff4f7b'], [0, '#f2c14e'], [44, '#3f8f5a'], [-22, '#2f6fd6'], [22, '#b45cff']]) el('ellipse', { cx: x, cy: x % 44 === 0 ? -32 : -44, rx: 22, ry: 12, fill: c }, g); return {}; } });
T({ key: 'pichkari', name: 'Pichkari', words: ['pichkari', 'water gun', 'holi gun', 'squirt gun'], seen: 'पिचकारी', arm: 76, scale: 1.3,
  make: g => { box(g, -16, -70, 32, 60, '#ff4f7b', 10); box(g, -12, -150, 120, 40, '#f2c14e', 14); shape(g, 'M108,-140 l40,8 l-40,8z', '#ff4f7b'); box(g, -40, -136, 30, 12, '#2f6fd6', 4); return {}; } });
T({ key: 'sparkler', name: 'Sparkler', words: ['sparkler', 'phuljhadi', 'phooljhadi', 'fuljhadi', 'crackers', 'patakha', 'firecracker', 'cracker'], seen: 'फुलझड़ी|पटाखा|पटाखे', arm: 110,
  make: g => { line(g, 'M0,0 V-170', '#8f97a8', 5); const sp = []; for (let i = 0; i < 12; i++) sp.push(line(g, '', ['#ffd34d', '#fff1a8', '#ffa24a'][i % 3], 3)); dot(g, 0, -170, 40, '#ffd98a', { opacity: .35 }); return { sp }; },
  tick: (o, t) => o.sp.forEach((l, i) => { const a = i / 12 * 6.28 + t * 3, r = 20 + 30 * Math.abs(Math.sin(t * 13 + i)); l.setAttribute('d', `M${Math.cos(a) * 8},${-170 + Math.sin(a) * 8} L${Math.cos(a) * r},${-170 + Math.sin(a) * r}`); }) });
T({ key: 'rangoli', name: 'Rangoli', words: ['rangoli', 'kolam', 'alpana', 'mandana'], seen: 'रंगोली', ground: true, offset: 300,
  make: g => { const k = el('g', { transform: 'translate(0,-20) scale(1,.32)' }, g); for (const [r, c] of [[170, '#ff4f7b'], [130, '#f2c14e'], [90, '#3f8f5a'], [50, '#2f6fd6'], [20, '#fff']]) dot(k, 0, 0, r, c);
    for (let i = 0; i < 8; i++) shape(k, 'M0,-200 Q30,-150 0,-110 Q-30,-150 0,-200Z', '#b45cff', { transform: `rotate(${i * 45})` }); return {}; } });
T({ key: 'sindoor', name: 'Sindoor box', words: ['sindoor', 'sindur', 'kumkum', 'vermilion', 'sindoor box', 'sindoor dibbi'], seen: 'सिंदूर|कुमकुम', arm: 60, scale: 1.4,
  make: g => { box(g, -26, -50, 52, 40, '#b82a2a', 10); el('ellipse', { cx: 0, cy: -50, rx: 26, ry: 10, fill: '#d93a3a' }, g); el('ellipse', { cx: 0, cy: -52, rx: 18, ry: 6, fill: '#ff3d2a' }, g); return {}; } });
T({ key: 'mehendicone', name: 'Mehendi cone', words: ['mehendi cone', 'mehndi cone', 'henna', 'mehendi', 'mehndi'], seen: 'मेहंदी', arm: 60, scale: 1.4,
  make: g => { shape(g, 'M-18,-120 L18,-120 L0,-10Z', '#3f6a2a'); box(g, -20, -132, 40, 16, '#f2c14e', 4); return {}; } });
T({ key: 'handbell', name: 'Bell', words: ['bell', 'ghanti', 'puja bell', 'hand bell', 'temple bell'], seen: 'घंटी', arm: 100, scale: 1.4,
  make: g => { box(g, -6, -60, 12, 50, '#8a5a3c', 4); shape(g, 'M-34,-60 Q-34,-130 0,-134 Q34,-130 34,-60Z', '#e0b03a'); dot(g, 0, -56, 9, '#c99a2a'); return {}; } });
T({ key: 'partyhat', name: 'Party hat', words: ['party hat', 'birthday hat', 'birthday cap', 'cone hat'], wear: 'head',
  make: g => { shape(g, 'M-50,-756 L0,-900 L50,-756Z', '#b45cff'); for (let i = 0; i < 3; i++) dot(g, -20 + i * 20, -790 - i * 30, 8, ['#f2c14e', '#ff4f7b', '#7fd6c2'][i]); dot(g, 0, -904, 14, '#f2c14e'); return {}; } });
T({ key: 'popper', name: 'Party popper', words: ['party popper', 'popper', 'confetti popper'], arm: 120, scale: 1.3,
  make: g => { shape(g, 'M-16,0 L16,0 L40,-110 L-40,-110Z', '#2f6fd6'); for (let i = 0; i < 10; i++) box(g, -50 + (i * 23) % 100, -140 - (i * 37) % 70, 10, 16, ['#ff4f7b', '#f2c14e', '#7fd6c2'][i % 3], 2); return {}; } });
T({ key: 'ringbox', name: 'Ring box', words: ['ring box', 'engagement ring box', 'proposal ring', 'velvet box'], seen: 'अंगूठी का डिब्बा', arm: 70, scale: 1.4,
  make: g => { box(g, -34, -46, 68, 40, '#b82a3a', 8); shape(g, 'M-34,-46 L-30,-96 H30 L34,-46Z', '#d93a4a'); box(g, -26, -88, 52, 36, '#f6c7d4', 4); dot(g, 0, -66, 12, 'none', { stroke: '#e0b03a', 'stroke-width': 5 }); shape(g, 'M-6,-80 l6,-10 l6,10z', '#dff3fb'); return {}; } });
// ---- games
T({ key: 'ball', name: 'Ball', words: ['ball', 'cricket ball', 'tennis ball', 'gend', 'rubber ball'], seen: 'गेंद', arm: 60, scale: 1.4,
  make: g => { dot(g, 0, -30, 26, '#d93a3a'); line(g, 'M-18,-48 Q0,-30 -18,-12 M18,-48 Q0,-30 18,-12', '#fff', 3); return {}; } });
T({ key: 'carrom', name: 'Carrom board', words: ['carrom', 'carrom board', 'karam'], seen: 'कैरम', ground: true, offset: 320,
  make: g => { for (const x of [-120, 100]) box(g, x, -230, 20, 230, '#6a4430'); const k = el('g', { transform: 'translate(0,-250) scale(1,.4)' }, g); box(k, -170, -170, 340, 340, '#6a4430', 10); box(k, -150, -150, 300, 300, '#f2d8a0');
    for (const [x, y] of [[-140, -140], [140, -140], [-140, 140], [140, 140]]) dot(k, x, y, 16, '#23262f'); for (let i = 0; i < 8; i++) dot(k, Math.cos(i) * 40, Math.sin(i) * 40, 12, i % 2 ? '#23262f' : '#f4efe6'); dot(k, 0, 0, 12, '#d93a3a'); return {}; } });
T({ key: 'chess', name: 'Chess', words: ['chess', 'chess board', 'shatranj', 'ludo', 'board game', 'snakes and ladders', 'saanp seedhi'], seen: 'शतरंज|लूडो', arm: 30,
  make: g => { const k = el('g', { transform: 'translate(0,-30)' }, g); box(k, -70, -50, 140, 100, '#6a4430', 4); for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) box(k, -66 + c * 22, -46 + r * 23, 22, 23, (r + c) % 2 ? '#f4efe6' : '#3a3f55');
    box(k, -10, -80, 12, 30, '#f4efe6', 4); dot(k, -4, -84, 8, '#f4efe6'); box(k, 20, -76, 12, 26, '#23262f', 4); dot(k, 26, -80, 8, '#23262f'); return {}; } });
// ---- street food
T({ key: 'jalebi', name: 'Jalebi', words: ['jalebi', 'jilebi', 'imarti'], seen: 'जलेबी', arm: 30,
  make: g => { el('ellipse', { cx: 0, cy: -20, rx: 70, ry: 18, fill: '#c8ccd6' }, g); for (const x of [-30, 10, 34]) line(g, `M${x},-34 a14,10 0 1 1 1,0 a24,16 0 1 0 -1,0`, '#f28c38', 7); return {}; } });
T({ key: 'panipuri', name: 'Pani puri', words: ['pani puri', 'golgappa', 'gol gappa', 'puchka', 'chaat plate', 'bhel', 'bhel puri', 'dahi puri', 'papdi chaat'], seen: 'गोलगप्पा|गोलगप्पे|चाट', arm: 30,
  make: g => { shape(g, 'M-70,-20 Q0,10 70,-20 Q60,-40 -60,-40Z', '#3f8f5a'); for (const x of [-36, 0, 36]) { dot(g, x, -48, 20, '#e0b07a'); dot(g, x, -54, 6, '#8a5a3c'); } return {}; } });
// ---- music
// found missing while testing ten stories: binoculars, a begging bowl, a water pot, and a small boat to row
T({ key: 'binoculars', name: 'Binoculars', words: ['binoculars', 'binocular', 'durbeen', 'doorbeen', 'field glasses'], seen: 'दूरबीन', arm: 70,
  make: g => { for (const x of [-26, 26]) { box(g, x - 20, -70, 40, 64, '#2a2d36', 12); dot(g, x, -70, 18, '#3a3f55'); dot(g, x, -70, 11, '#9cc3e6'); } box(g, -8, -60, 16, 30, '#3a3f55', 4); return {}; } });
T({ key: 'bowl', name: 'Begging bowl', words: ['bowl', 'katora', 'begging bowl', 'tin bowl', 'kasora'], seen: 'कटोरा', arm: 40,
  make: g => { shape(g, 'M-50,-40 Q-46,6 0,8 Q46,6 50,-40Z', '#9aa0ae'); el('ellipse', { cx: 0, cy: -40, rx: 50, ry: 12, fill: '#c8ccd6' }, g); for (const x of [-14, 10]) dot(g, x, -42, 7, '#e0b03a'); return {}; } });
T({ key: 'matka', name: 'Water pot', words: ['matka', 'pot', 'water pot', 'ghada', 'gagri', 'kalash', 'clay pot'], seen: 'मटका|घड़ा|कलश', arm: 30,
  make: g => { shape(g, 'M-26,-150 L26,-150 L34,-130 Q80,-110 74,-60 Q66,-4 0,4 Q-66,-4 -74,-60 Q-80,-110 -34,-130Z', '#c2693a'); line(g, 'M-60,-80 Q0,-62 60,-80', '#f2c14e', 6); box(g, -32, -160, 64, 14, '#a8552a', 6); return {}; } });
T({ key: 'rowboat', name: 'Boat', words: ['boat', 'rowboat', 'row boat', 'naav', 'nav', 'kashti', 'canoe', 'shikara boat'], seen: 'नाव|कश्ती', ground: true, offset: 0, scale: 1,
  make: g => { shape(g, 'M-300,-150 L300,-150 Q270,-20 180,0 L-180,0 Q-270,-20 -300,-150Z', '#a8552a'); box(g, -300, -166, 600, 22, '#7a3e1f', 8); line(g, 'M-260,-110 H260', '#c97b4a', 6);
    line(g, 'M140,-150 L330,40', '#8a5a3c', 10); shape(g, 'M310,20 l40,50 l-30,10z', '#8a5a3c'); for (let x = -340; x < 360; x += 70) line(g, `M${x},6 q18,-10 36,0`, '#dff1ff', 5, { opacity: .8 }); return {}; } });
T({ key: 'banana', name: 'Banana', words: ['banana', 'kela', 'bananas', 'kele'], seen: 'केला|केले', arm: 30,
  make: g => { shape(g, 'M-40,-70 Q-30,-10 30,-6 Q46,-6 50,-14 Q0,-20 -26,-74Z', '#f2d14e', { stroke: '#c9a227', 'stroke-width': 4 }); line(g, 'M-40,-70 l-6,-10', '#6a4f20', 6); return {}; } });
T({ key: 'sitar', name: 'Sitar', words: ['sitar', 'veena', 'tanpura', 'ektara', 'sarod'], seen: 'सितार|वीणा', arm: 34,
  make: gg => { const g = el('g', { transform: 'rotate(18)' }, gg); dot(g, 0, 40, 60, '#c26a3a'); box(g, -10, -260, 20, 300, '#8a5a3c', 6); dot(g, 0, -200, 22, '#c26a3a'); line(g, 'M-4,-250 V60 M4,-250 V60', '#f4efe6', 1.5); for (let i = 0; i < 8; i++) line(g, `M-12,${-230 + i * 28} h24`, '#e0b03a', 2); return {}; } });
})();
