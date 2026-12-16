// Scriptly: a fourth set of things. Drawn around (0,0) = the hand (or the ground point for things that stand beside
// someone, or the body for things worn), in the rig's units: a person is about 800 tall, a head 200 wide.
(function () {
const T = def => Story.thing(def);
const line = (g, d, c, w = 6, extra) => el('path', Object.assign({ d, stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, extra || {}), g);
const box = (g, x, y, w, h, fill, rx = 0, extra) => el('rect', Object.assign({ x, y, width: w, height: h, rx, fill }, extra || {}), g);
const dot = (g, cx, cy, r, fill, extra) => el('circle', Object.assign({ cx, cy, r, fill }, extra || {}), g);
const shape = (g, d, fill, extra) => el('path', Object.assign({ d, fill }, extra || {}), g);

// ---- worn
T({ key: 'specs', name: 'Glasses', words: ['glasses', 'specs', 'spectacles', 'eyeglasses', 'reading glasses', 'chashma', 'ainak', 'chasma'], seen: 'चश्मा|ऐनक', wear: 'face',
  make: g => { for (const s of [-1, 1]) { dot(g, s * 38, -656, 30, '#dff3fb', { opacity: .35 }); dot(g, s * 38, -656, 30, 'none', { stroke: '#3a2a20', 'stroke-width': 6 }); }
    line(g, 'M-8,-658 h16 M-68,-660 L-100,-668 M68,-660 L100,-668', '#3a2a20', 6); return {}; } });

// ---- in the hand
T({ key: 'gun', name: 'Pistol', words: ['gun', 'pistol', 'revolver', 'bandook', 'bandooq', 'tamancha'], seen: 'बंदूक|पिस्तौल', arm: 70,
  make: g => { shape(g, 'M-16,-20 L-4,-90 L90,-90 L90,-66 L20,-66 L14,-20Z', '#2b2f3a'); box(g, -10, -70, 30, 60, '#3a3f4a', 6); line(g, 'M14,-54 q14,8 0,22', '#2b2f3a', 5); return {}; } });
T({ key: 'album', name: 'Photo album', words: ['photo album', 'album', 'old photos', 'purani tasveerein', 'memories book'], seen: 'एल्बम|तस्वीरें', arm: 40,
  make: g => { box(g, -70, -110, 140, 100, '#8a3a4a', 8); box(g, -56, -98, 54, 40, '#f4efe6', 3); box(g, 4, -98, 54, 40, '#f4efe6', 3); box(g, -50, -92, 42, 28, '#9cc3e6'); box(g, 10, -92, 42, 28, '#f6c7d4'); line(g, 'M0,-110 v100', '#6a2a3a', 4); return {}; } });
T({ key: 'sketchbook', name: 'Sketchbook', words: ['sketchbook', 'sketch book', 'drawing', 'sketch', 'drawing book', 'painting', 'canvas'], seen: 'ड्रॉइंग|चित्र', arm: 46,
  make: g => { box(g, -60, -130, 120, 120, '#fffaf0', 6, { stroke: '#c9b089', 'stroke-width': 4 }); dot(g, -10, -86, 22, 'none', { stroke: '#2f6fd6', 'stroke-width': 4 }); line(g, 'M-40,-40 q30,-30 60,-10 t30,-10', '#d93a3a', 4); line(g, 'M64,-120 l-40,70', '#f2c14e', 8); return {}; } });
T({ key: 'paintbrush', name: 'Paintbrush', words: ['paintbrush', 'paint brush', 'brush and paint', 'paint', 'paints', 'painting colours'], seen: 'रंग|ब्रश', arm: 60, scale: 1.5,
  make: g => { line(g, 'M0,-10 L0,-90', '#8a5a3c', 8); box(g, -6, -104, 12, 16, '#c8ccd6', 2); shape(g, 'M-6,-104 q6,-30 12,0z', '#d93a3a'); return {}; } });
T({ key: 'fruits', name: 'Fruit basket', words: ['fruits', 'fruit', 'fruit basket', 'basket', 'apple', 'apples', 'mango', 'aam', 'phal', 'tokri'], seen: 'फल|सेब|आम|केला|टोकरी', arm: 22,
  make: g => { shape(g, 'M-70,-40 L-56,30 L56,30 L70,-40Z', '#c9a46a'); for (let i = 0; i < 4; i++) line(g, `M-64,${-30 + i * 16} H64`, '#a8844f', 3); line(g, 'M-60,-40 Q0,-110 60,-40', '#a8844f', 7);
    dot(g, -34, -52, 20, '#d93a3a'); dot(g, 4, -58, 20, '#f2a541'); shape(g, 'M20,-50 q30,-40 50,-10 q-20,0 -50,10z', '#f2d16b'); dot(g, -12, -40, 16, '#7fb77e'); return {}; } });
T({ key: 'tablet', name: 'iPad', words: ['ipad', 'tab', 'tablet computer', 'android tablet', 'kindle', 'e reader'], arm: 50,
  make: g => { box(g, -50, -140, 100, 136, '#23262f', 12); box(g, -42, -130, 84, 112, '#9cd3f0', 4); box(g, -30, -110, 60, 30, '#fff', 3, { opacity: .7 }); return {}; } });
T({ key: 'remote', name: 'TV remote', words: ['remote', 'tv remote', 'remote control'], seen: 'रिमोट', arm: 56, scale: 1.6,
  make: g => { box(g, -12, -86, 24, 80, '#2b2f3a', 8); dot(g, 0, -72, 5, '#d93a3a'); for (let i = 0; i < 6; i++) dot(g, (i % 2 ? 5 : -5), -54 + Math.floor(i / 2) * 12, 3, '#c8ccd6'); return {}; } });
T({ key: 'makeup', name: 'Lipstick', words: ['lipstick', 'makeup', 'make up', 'kajal', 'compact', 'lip gloss'], seen: 'लिपस्टिक|मेकअप|काजल', arm: 120, scale: 1.6,
  make: g => { box(g, -10, -50, 20, 44, '#e0b03a', 4); box(g, -8, -74, 16, 26, '#d93a3a', 3); shape(g, 'M-8,-74 l16,-10 v10z', '#b82a2a'); return {}; } });
T({ key: 'perfume', name: 'Perfume', words: ['perfume', 'scent', 'deo', 'deodorant', 'itr', 'attar', 'body spray'], seen: 'परफ्यूम|इत्र', arm: 60, scale: 1.4,
  make: g => { box(g, -26, -80, 52, 70, '#f6c7d4', 14, { opacity: .9 }); box(g, -10, -98, 20, 20, '#e0b03a', 4); box(g, -18, -60, 36, 20, '#fff', 4, { opacity: .6 }); return {}; } });
T({ key: 'doll', name: 'Doll', words: ['doll', 'gudiya doll', 'barbie', 'toy doll', 'putli', 'kathputli'], seen: 'गुड़िया|कठपुतली', arm: 30,
  make: g => { shape(g, 'M-30,0 L-18,-70 L18,-70 L30,0Z', '#ff8fa3'); dot(g, 0, -92, 24, '#e8b98f'); shape(g, 'M-26,-96 Q0,-130 26,-96 Q26,-70 18,-60 L18,-96 L-18,-96 L-18,-60 Q-26,-70 -26,-96Z', '#5a3d2b'); dot(g, -8, -94, 3, '#2a2030'); dot(g, 8, -94, 3, '#2a2030'); return {}; } });
T({ key: 'toycar', name: 'Toy car', words: ['toy car', 'toy', 'toys', 'khilona', 'khilone', 'remote car'], seen: 'खिलौना|खिलौने', arm: 26,
  make: g => { shape(g, 'M-60,-20 v-30 q4,-10 16,-10 l14,-24 h50 l20,24 q20,0 20,14 v26z', '#2f6fd6'); box(g, -24, -80, 26, 20, '#cfe6f5'); box(g, 8, -80, 26, 20, '#cfe6f5'); dot(g, -36, -16, 14, '#23262f'); dot(g, 40, -16, 14, '#23262f'); return {}; } });
T({ key: 'flag', name: 'Flag', words: ['flag', 'tiranga', 'jhanda', 'national flag', 'indian flag'], seen: 'झंडा|तिरंगा', arm: 150, scale: 1.1,
  make: g => { line(g, 'M0,0 V-240', '#8a5a3c', 8); box(g, 0, -240, 150, 34, '#ff9933'); box(g, 0, -206, 150, 34, '#ffffff'); box(g, 0, -172, 150, 34, '#138808'); dot(g, 75, -189, 13, 'none', { stroke: '#000080', 'stroke-width': 3 }); return {}; } });
T({ key: 'placard', name: 'Placard', words: ['placard', 'banner', 'sign', 'signboard', 'board saying', 'poster', 'i love you board', 'cardboard sign'], seen: 'पोस्टर|बैनर', arm: 150, scale: 1.1,
  make: g => { line(g, 'M0,0 V-190', '#8a5a3c', 8); box(g, -90, -300, 180, 120, '#fffaf0', 6, { stroke: '#d93a3a', 'stroke-width': 6 }); shape(g, HEART, '#d93a3a', { transform: 'translate(0,-242) scale(.9)' }); return {}; } });
T({ key: 'syringe', name: 'Injection', words: ['injection', 'syringe', 'vaccine', 'sui', 'teeka'], seen: 'इंजेक्शन|टीका', arm: 70, scale: 1.5,
  make: g => { box(g, -8, -80, 16, 60, '#dff3fb', 3, { stroke: '#9aa0b0', 'stroke-width': 3 }); box(g, -7, -60, 14, 38, '#9cd3f0'); line(g, 'M0,-80 v-24', '#9aa0b0', 2); line(g, 'M0,-20 v14 M-12,-6 h24', '#3a3f55', 4); return {}; } });
T({ key: 'crutch', name: 'Crutch', words: ['crutch', 'crutches', 'baisakhi', 'plaster', 'broken leg', 'injured'], seen: 'बैसाखी|प्लास्टर', arm: 12,
  make: g => { line(g, 'M-8,-60 L0,250 M8,-60 L0,250', '#9aa0b0', 8); box(g, -30, -76, 60, 18, '#3a3f55', 8); box(g, -18, 30, 36, 12, '#3a3f55', 4); return {}; } });
T({ key: 'lantern', name: 'Lantern', words: ['lantern', 'lalten', 'laltain', 'lamp in hand', 'hurricane lamp', 'kerosene lamp'], seen: 'लालटेन', arm: 24,
  make: g => { line(g, 'M-26,-130 Q0,-170 26,-130', '#3a3f55', 5); box(g, -30, -130, 60, 14, '#3a3f55', 4); shape(g, 'M-26,-116 Q-40,-70 -26,-30 H26 Q40,-70 26,-116Z', '#fff1c4', { opacity: .9 });
    const f = shape(g, '', '#ffb03a'); box(g, -34, -30, 68, 22, '#3a3f55', 6); dot(g, 0, -72, 70, '#ffd98a', { opacity: .18 }); return { f }; },
  tick: (o, t) => { const k = 1 + .12 * Math.sin(t * 11); o.f.setAttribute('d', `M-8,-60 Q0,${-60 - 34 * k} 8,-60 Q0,-50 -8,-60Z`); } });
T({ key: 'handfan', name: 'Hand fan', words: ['hand fan', 'pankha', 'pankhi', 'paper fan', 'fan in hand'], seen: 'पंखा|पंखी', arm: 70, scale: 1.3,
  make: g => { line(g, 'M0,0 V-40', '#8a5a3c', 7); shape(g, 'M0,-40 L-60,-110 A90,90 0 0 1 60,-110Z', '#f28c38'); for (const a of [-40, -20, 0, 20, 40]) line(g, `M0,-40 L${Math.sin(a * Math.PI / 180) * 80},${-40 - Math.cos(a * Math.PI / 180) * 80}`, '#c96a20', 3); return {}; } });
T({ key: 'matka', name: 'Clay pot', words: ['matka', 'clay pot', 'pot of water', 'ghada', 'gagri', 'kalash', 'surahi'], seen: 'मटका|घड़ा|कलश|गगरी', arm: 30,
  make: g => { shape(g, 'M-24,-130 h48 l6,16 Q70,-90 60,-40 Q40,0 0,0 Q-40,0 -60,-40 Q-70,-90 -30,-114z', '#c26a3a'); line(g, 'M-50,-70 Q0,-56 50,-70', '#f2c14e', 6); box(g, -28, -138, 56, 12, '#a85a2f', 4); return {}; } });
// ---- music
T({ key: 'flute', name: 'Flute', words: ['flute', 'bansuri', 'basuri', 'murli', 'flute music'], seen: 'बांसुरी|बाँसुरी|मुरली', arm: 120, scale: 1.4,
  make: g => { const k = el('g', { transform: 'rotate(-70)' }, g); box(k, -110, -8, 200, 16, '#c9a46a', 8); for (let i = 0; i < 6; i++) dot(k, -70 + i * 24, 0, 4, '#5a3d2b'); line(k, 'M-100,-8 v16', '#d93a3a', 6); return {}; } });
T({ key: 'dhol', name: 'Dhol', words: ['dhol', 'dholak', 'drum', 'drums', 'nagada', 'baja'], seen: 'ढोल|ढोलक|नगाड़ा', arm: 24,
  make: g => { const k = el('g', { transform: 'rotate(90) translate(-60,0)' }, g); box(k, -60, -50, 120, 100, '#d93a3a', 30); for (let i = 0; i < 5; i++) line(k, `M${-50 + i * 25},-46 L${-38 + i * 25},46`, '#f2c14e', 4);
    el('ellipse', { cx: -60, cy: 0, rx: 14, ry: 50, fill: '#f4e2b8' }, k); el('ellipse', { cx: 60, cy: 0, rx: 14, ry: 50, fill: '#f4e2b8' }, k); return {}; } });
T({ key: 'violin', name: 'Violin', words: ['violin', 'fiddle', 'sarangi'], seen: 'वायलिन|सारंगी', arm: 130,
  make: gg => { const g = el('g', { transform: 'rotate(-35)' }, gg); shape(g, 'M0,-40 C26,-40 30,-14 20,0 C36,10 40,60 0,60 C-40,60 -36,10 -20,0 C-30,-14 -26,-40 0,-40Z', '#a8542a'); box(g, -6, -120, 12, 84, '#3b2418', 3); line(g, 'M-60,-60 L70,40', '#c9a46a', 3); return {}; } });
T({ key: 'tabla', name: 'Tabla', words: ['tabla', 'tabla set', 'mridangam'], seen: 'तबला', ground: true, offset: 230, scale: 1.6,
  make: g => { for (const [x, w] of [[-60, 46], [60, 56]]) { shape(g, `M${x - w},-150 h${w * 2} l-10,150 h-${w * 2 - 20}z`, x < 0 ? '#8a5a3c' : '#b8a090'); el('ellipse', { cx: x, cy: -150, rx: w, ry: 14, fill: '#f4e2b8' }, g); dot(g, x, -150, w * .4, '#23262f', { transform: `translate(0,0)` }); } return {}; } });
T({ key: 'harmonium', name: 'Harmonium', words: ['harmonium', 'baaja', 'peti baaja', 'keyboard', 'piano', 'casio'], seen: 'हारमोनियम|पियानो', ground: true, offset: 250,
  make: g => { box(g, -140, -180, 280, 180, '#7a4a2a', 10); box(g, -130, -140, 260, 40, '#f6f3ec', 4); for (let i = 0; i < 12; i++) box(g, -126 + i * 21, -140, 6, 26, '#23262f'); for (let i = 0; i < 6; i++) line(g, `M${-120 + i * 48},-80 v60`, '#5a3220', 4); return {}; } });
// ---- beside them, on the ground
T({ key: 'bed', name: 'Bed', words: ['bed', 'palang', 'bistar', 'charpai', 'cot', 'khaat', 'double bed'], seen: 'बिस्तर|पलंग|चारपाई|खाट', ground: true, offset: 470,
  make: g => { box(g, 220, -380, 40, 380, '#6a4430', 8); box(g, -260, -250, 40, 250, '#6a4430', 8); box(g, -250, -200, 500, 110, '#8a5a3c', 6); box(g, -240, -250, 480, 60, '#f4efe6', 24); box(g, 120, -290, 110, 50, '#9cc3e6', 22);
    box(g, -240, -236, 330, 50, '#b4a5ff', 18); return {}; } });
T({ key: 'sofa', name: 'Sofa', words: ['sofa', 'couch', 'settee', 'diwan', 'divan'], seen: 'सोफ़ा|सोफा|दीवान', ground: true, offset: 480,
  make: g => { box(g, -260, -300, 520, 170, '#c2185b', 40); box(g, -280, -200, 80, 170, '#ad1457', 30); box(g, 200, -200, 80, 170, '#ad1457', 30); box(g, -210, -170, 420, 90, '#d81b60', 20);
    for (const x of [-250, 230]) box(g, x, -40, 20, 40, '#5a3d2b', 4); box(g, -160, -260, 90, 80, '#f2c14e', 20); return {}; } });
T({ key: 'tv', name: 'TV', words: ['tv', 'television', 'tv set', 'led tv', 'tee vee'], seen: 'टीवी|टी.वी.', ground: true, offset: 420,
  make: g => { box(g, -150, -140, 300, 140, '#8a5a3c', 8); box(g, -200, -400, 400, 240, '#23262f', 12); const s = box(g, -186, -386, 372, 212, '#5f8fd6', 4); box(g, -20, -160, 40, 20, '#23262f'); return { s }; },
  tick: (o, t) => o.s.setAttribute('fill', ['#5f8fd6', '#7fb77e', '#f2a541', '#b4a5ff'][Math.floor(t / 1.3) % 4]) });
T({ key: 'lamp', name: 'Lamp', words: ['lamp', 'table lamp', 'floor lamp', 'night lamp', 'light'], seen: 'लैंप|बत्ती', ground: true, offset: 220,
  make: g => { box(g, -40, -16, 80, 16, '#3a3f55', 6); line(g, 'M0,-16 V-380', '#3a3f55', 8); shape(g, 'M-60,-380 L-40,-470 H40 L60,-380Z', '#f6e3b0'); dot(g, 0, -400, 140, '#ffd98a', { opacity: .16 }); return {}; } });
})();
// ---- vehicles and animals: drawn facing right, standing on the ground (y 0). Windows are see-through, so someone sitting
// inside shows through them. Where the seat is, for riding and driving, is in Story.RIDE (kit/story.js).
(function () {
const T = def => Story.thing(def);
const box = (g, x, y, w, h, fill, rx = 0, extra) => el('rect', Object.assign({ x, y, width: w, height: h, rx, fill }, extra || {}), g);
const dot = (g, cx, cy, r, fill, extra) => el('circle', Object.assign({ cx, cy, r, fill }, extra || {}), g);
const shape = (g, d, fill, extra) => el('path', Object.assign({ d, fill }, extra || {}), g);
const line = (g, d, c, w = 6) => el('path', { d, stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
const GLASS = { fill: '#cfe6f5', opacity: .42 };
function wheel(g, x, r, hub = '#c8ccd6') { const w = el('g', { transform: `translate(${x},${-r})` }, g); dot(w, 0, 0, r, '#23262f'); dot(w, 0, 0, r * .45, hub); for (let i = 0; i < 4; i++) line(w, `M0,0 L${Math.cos(i * 1.57) * r * .42},${Math.sin(i * 1.57) * r * .42}`, '#5a606e', 4); return w; }
const spin = (ws, t, r) => ws.forEach(w => { const m = w.getAttribute('transform').match(/translate\(([-\d.]+),([-\d.]+)\)/); w.setAttribute('transform', `translate(${m[1]},${m[2]}) rotate(${(t * 240) % 360})`); });
function carBody(g, c, roof) { shape(g, `M-300,-60 L-300,-170 Q-290,-200 -250,-205 L-170,-210 L-110,-${roof} Q-90,-${roof + 20} -50,-${roof + 20} L140,-${roof + 20} Q180,-${roof + 20} 200,-${roof - 10} L260,-210 Q300,-205 310,-170 L310,-60Z`, c);
  shape(g, `M-90,-${roof - 10} L-30,-${roof - 10} L-30,-215 L-150,-215Z M0,-${roof - 10} L130,-${roof - 10} Q160,-${roof - 10} 175,-${roof - 35} L220,-215 L0,-215Z`, GLASS.fill, { opacity: GLASS.opacity }); }
T({ key: 'taxi', name: 'Taxi', words: ['taxi', 'cab', 'kaali peeli', 'ola', 'uber', 'yellow taxi'], seen: 'टैक्सी', ground: true, offset: 520, scale: .9,
  make: g => { carBody(g, '#f2c14e', 320); box(g, -300, -120, 610, 18, '#23262f'); box(g, -40, -372, 110, 32, '#23262f', 6); el('text', { x: 15, y: -348, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: '#f2c14e', 'font-family': 'Figtree, sans-serif' }, g).textContent = 'TAXI';
    const ws = [wheel(g, -180, 60), wheel(g, 190, 60)]; return { ws }; }, tick: (o, t) => spin(o.ws, t) });
T({ key: 'policejeep', name: 'Police jeep', words: ['police jeep', 'police car', 'police gaadi', 'jeep', 'gypsy', 'thar', 'patrol car'], seen: 'पुलिस की गाड़ी|जीप', ground: true, offset: 540, scale: .9,
  make: g => { shape(g, 'M-300,-60 V-230 L-200,-240 L-170,-360 H180 L230,-240 L310,-230 V-60Z', '#f4f6fa'); box(g, -300, -170, 610, 40, '#2f6fd6'); shape(g, 'M-150,-345 H-10 V-245 H-180Z M10,-345 H165 L205,-245 H10Z', GLASS.fill, GLASS);
    const lr = box(g, -60, -388, 60, 26, '#d93a3a', 6), lb = box(g, 0, -388, 60, 26, '#2f6fd6', 6); el('text', { x: 0, y: -137, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 800, fill: '#fff', 'font-family': 'Figtree, sans-serif' }, g).textContent = 'POLICE';
    const ws = [wheel(g, -185, 66), wheel(g, 195, 66)]; return { ws, lr, lb }; }, tick: (o, t) => { spin(o.ws, t); const on = Math.floor(t * 4) % 2; o.lr.setAttribute('opacity', on ? 1 : .3); o.lb.setAttribute('opacity', on ? .3 : 1); } });
T({ key: 'ambulance', name: 'Ambulance', words: ['ambulance', '108', 'emergency van'], seen: 'एम्बुलेंस|एंबुलेंस', ground: true, offset: 560, scale: .85,
  make: g => { shape(g, 'M-340,-60 V-420 H160 L240,-260 L320,-240 V-60Z', '#f6f3ec'); shape(g, 'M168,-405 L232,-265 H168Z', GLASS.fill, GLASS); box(g, 60, -400, 90, 120, GLASS.fill, 6, GLASS);
    box(g, -340, -200, 660, 26, '#d93a3a'); box(g, -190, -360, 40, 120, '#d93a3a'); box(g, -230, -320, 120, 40, '#d93a3a'); const lr = box(g, -40, -446, 80, 26, '#2f6fd6', 8);
    const ws = [wheel(g, -230, 62), wheel(g, 200, 62)]; return { ws, lr }; }, tick: (o, t) => { spin(o.ws, t); o.lr.setAttribute('fill', Math.floor(t * 5) % 2 ? '#2f6fd6' : '#d93a3a'); } });
T({ key: 'van', name: 'Van', words: ['van', 'omni', 'maruti van', 'minivan', 'school van', 'tempo traveller'], seen: 'वैन', ground: true, offset: 540, scale: .88,
  make: g => { shape(g, 'M-320,-60 V-380 Q-320,-400 -300,-400 H190 L300,-230 V-60Z', '#c8ccd6'); shape(g, 'M200,-388 L290,-240 H200Z', GLASS.fill, GLASS); box(g, 30, -380, 150, 130, GLASS.fill, 6, GLASS); box(g, -290, -380, 290, 130, GLASS.fill, 6, GLASS);
    box(g, -320, -140, 620, 16, '#8f97a8'); const ws = [wheel(g, -200, 58), wheel(g, 190, 58)]; return { ws }; }, tick: (o, t) => spin(o.ws, t) });
T({ key: 'truck', name: 'Truck', words: ['truck', 'lorry', 'tempo', 'mini truck', 'tata truck', 'goods truck'], seen: 'ट्रक|लॉरी', ground: true, offset: 640, scale: .8,
  make: g => { box(g, -460, -480, 560, 390, '#3f8f5a', 10); for (let i = 0; i < 6; i++) box(g, -440 + i * 90, -460, 60, 350, '#4fa36a', 6); box(g, -460, -120, 560, 40, '#f2c14e');
    el('text', { x: -180, y: -90, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 800, fill: '#d93a3a', 'font-family': 'Figtree, sans-serif' }, g).textContent = 'HORN OK PLEASE';
    shape(g, 'M110,-80 V-430 H330 L400,-260 V-80Z', '#f28c38'); shape(g, 'M200,-415 H320 L380,-270 H200Z', GLASS.fill, GLASS); box(g, 110, -470, 220, 40, '#d93a3a', 8);
    const ws = [wheel(g, -360, 74), wheel(g, -210, 74), wheel(g, 300, 74)]; return { ws }; }, tick: (o, t) => spin(o.ws, t) });
T({ key: 'tractor', name: 'Tractor', words: ['tractor', 'traktor', 'mahindra tractor'], seen: 'ट्रैक्टर', ground: true, offset: 470, scale: .9,
  make: g => { box(g, -20, -260, 300, 110, '#d93a3a', 16); box(g, 180, -320, 100, 70, '#d93a3a', 10); line(g, 'M230,-320 V-400', '#3a3f55', 14); box(g, -100, -300, 90, 30, '#23262f', 10);
    line(g, 'M-20,-300 L-60,-300 L-60,-200', '#3a3f55', 10); line(g, 'M90,-260 L60,-360 M40,-370 h50', '#23262f', 8);
    const ws = [wheel(g, -120, 150, '#f2c14e'), wheel(g, 240, 80, '#f2c14e')]; return { ws }; }, tick: (o, t) => spin(o.ws, t) });
T({ key: 'autorickshaw', name: 'Auto rickshaw', words: ['auto', 'auto rickshaw', 'autorickshaw', 'rickshaw', 'tuk tuk', 'three wheeler', 'e rickshaw', 'tempo auto'], seen: 'ऑटो|रिक्शा', ground: true, offset: 470, scale: .9,
  make: g => { shape(g, 'M-260,-80 V-330 Q-240,-420 -60,-420 H140 Q210,-420 230,-330 L260,-200 V-80Z', '#23262f'); shape(g, 'M-240,-90 V-300 H130 L230,-200 V-90Z', '#f2c14e');
    shape(g, 'M-220,-300 H120 L200,-210 H-220Z', GLASS.fill, { opacity: .3 }); box(g, -240, -170, 470, 80, '#3f8f5a'); line(g, 'M150,-300 L190,-240', '#23262f', 8);
    const ws = [wheel(g, -170, 54), wheel(g, 200, 54)]; return { ws }; }, tick: (o, t) => spin(o.ws, t) });
T({ key: 'cyclerickshaw', name: 'Cycle rickshaw', words: ['cycle rickshaw', 'rickshaw cycle', 'pedal rickshaw', 'rikshaw'], seen: 'साइकिल रिक्शा', ground: true, offset: 500, scale: .9,
  make: g => { const ws = [wheel(g, -260, 90), wheel(g, 200, 90)]; line(g, 'M-260,-90 L-100,-90 L40,-300 L200,-90 M40,-300 L60,-330 M20,-330 h70', '#3a3f55', 10);
    box(g, -360, -300, 220, 40, '#d93a3a', 12); box(g, -350, -460, 30, 160, '#3a3f55'); shape(g, 'M-370,-470 Q-250,-560 -120,-460 L-130,-440 Q-250,-520 -360,-450Z', '#23262f'); box(g, 10, -320, 70, 22, '#23262f', 8); return { ws }; }, tick: (o, t) => spin(o.ws, t) });
T({ key: 'bullockcart', name: 'Bullock cart', words: ['bullock cart', 'bail gaadi', 'bailgadi', 'cart', 'tonga', 'horse cart', 'bel gadi'], seen: 'बैलगाड़ी|तांगा', ground: true, offset: 560, scale: .85,
  make: g => { box(g, -320, -260, 360, 50, '#8a5a3c', 6); for (let i = 0; i < 5; i++) box(g, -310 + i * 80, -330, 14, 80, '#6a4430'); const ws = [wheel(g, -150, 140, '#c9a46a')];
    line(g, 'M40,-235 L260,-250', '#6a4430', 14); const bull = el('g', { transform: 'translate(380,0)' }, g); shape(bull, 'M-130,-150 Q-140,-300 -40,-310 H90 Q150,-310 160,-250 L200,-260 Q230,-200 180,-180 L150,-170 L140,-90 H110 L100,-150 H-60 L-70,-90 H-100Z', '#f4efe6');
    shape(bull, 'M170,-300 l20,-40 M200,-290 l30,-30', 'none', { stroke: '#c9a46a', 'stroke-width': 10 }); dot(bull, 180, -240, 6, '#23262f'); return { ws }; }, tick: (o, t) => spin(o.ws, t) });
T({ key: 'horse', name: 'Horse', words: ['horse', 'ghoda', 'ghodi', 'pony', 'stallion'], seen: 'घोड़ा|घोड़ी', ground: true, offset: 470, scale: .85,
  make: g => { const c = '#8a5a3c'; for (const x of [-150, -90, 110, 170]) box(g, x - 16, -260, 32, 260, shade(c, .9), 10); shape(g, 'M-200,-260 Q-220,-420 -80,-430 H120 Q190,-430 210,-380 L270,-520 Q300,-560 340,-520 L360,-470 Q350,-440 320,-450 L260,-330 Q240,-260 160,-250 H-160Z', c);
    shape(g, 'M260,-510 Q230,-470 240,-380', 'none', { stroke: '#3b2418', 'stroke-width': 26 }); line(g, 'M-200,-380 Q-280,-330 -260,-200', '#3b2418', 20); dot(g, 318, -505, 6, '#23262f');
    shape(g, 'M-60,-440 H60 Q70,-400 40,-390 H-40 Q-70,-400 -60,-440Z', '#d93a3a'); return {}; } });
T({ key: 'cow', name: 'Cow', words: ['cow', 'gaay', 'gai', 'buffalo', 'bhains', 'calf', 'bachhda'], seen: 'गाय|भैंस|बछड़ा', ground: true, offset: 460, scale: .8,
  make: g => { for (const x of [-170, -110, 100, 160]) box(g, x - 18, -230, 36, 230, '#e9e5dc', 10); shape(g, 'M-230,-230 Q-250,-420 -100,-420 H150 Q210,-420 220,-360 L300,-380 Q340,-330 300,-280 L230,-270 Q210,-230 150,-220 H-200Z', '#f6f3ec');
    for (const [x, y, r] of [[-120, -340, 50], [40, -370, 40], [-20, -280, 30]]) dot(g, x, y, r, '#8a5a3c'); shape(g, 'M280,-385 l-10,-40 M310,-375 l20,-36', 'none', { stroke: '#c9a46a', 'stroke-width': 10 });
    dot(g, 290, -340, 6, '#23262f'); shape(g, 'M296,-300 q20,-10 22,10 q-10,16 -26,6z', '#f6c7d4'); line(g, 'M-230,-380 Q-280,-300 -260,-200', '#e9e5dc', 10); return {}; } });
T({ key: 'parrot', name: 'Parrot', words: ['parrot', 'tota', 'mithu', 'popat', 'tota maina'], seen: 'तोता|मिट्ठू', ground: true, offset: 220,
  make: g => { line(g, 'M-40,0 V-120 M-70,-120 h60', '#8a5a3c', 8); const b = el('g', { transform: 'translate(-40,-120)' }, g); shape(b, 'M-26,0 Q-40,-70 0,-90 Q34,-90 30,-50 Q28,-10 10,0Z', '#3f8f5a'); shape(b, 'M10,0 L30,50 L0,20Z', '#2f6f45');
    dot(b, 6, -70, 6, '#fff'); dot(b, 8, -70, 3, '#23262f'); shape(b, 'M26,-70 q22,4 10,24 q-6,-12 -14,-14z', '#d93a3a'); return {}; } });
T({ key: 'door', name: 'Door', words: ['door', 'darwaza', 'darwaaza', 'front door', 'gate door'], seen: 'दरवाज़ा|दरवाजा', ground: true, offset: 330,
  make: g => { box(g, -130, -640, 260, 640, '#5a3d2b', 6); box(g, -110, -620, 220, 620, '#2a1d16'); const d = el('g', {}, g); shape(d, 'M-110,-620 L40,-660 L40,40 L-110,0Z', '#8a5a3c'); dot(d, 20, -300, 10, '#e0b03a');
    box(g, -150, -10, 300, 14, '#3a2a20'); return { d }; } });
})();
