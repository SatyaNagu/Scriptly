// Scriptly: more things to hold, wear or have beside a person. Drawn around (0,0) = the hand (or the ground point for
// things that stand beside someone), in the rig's units: a person is about 800 tall, a head 200 wide.
(function () {
const T = (def) => Story.thing(def);
const line = (g, d, c, w = 6) => el('path', { d, stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
// ---- in the hand
T({ key: 'knife', name: 'Knife', words: ['knife', 'chaaku', 'chaku', 'chhuri'], seen: 'चाकू|छुरी', arm: 40,
  make: g => { el('rect', { x: -9, y: -40, width: 18, height: 44, rx: 6, fill: '#5a3d2b' }, g); el('path', { d: 'M-8,-40 L8,-40 L4,-130 Q0,-140 -10,-120Z', fill: '#d7dbe6', stroke: '#9aa0b0', 'stroke-width': 3 }, g); return {}; } });
T({ key: 'stick', name: 'Walking stick', words: ['walking stick', 'stick', 'lathi', 'cane', 'chhadi', 'danda'], seen: 'लाठी|छड़ी', arm: 14, scale: 1,
  make: g => { line(g, 'M0,-40 V260', '#7a5137', 16); line(g, 'M0,-40 Q0,-80 40,-80 Q70,-80 70,-50', '#7a5137', 16); return {}; } });
T({ key: 'medicine', name: 'Medicine', words: ['medicine', 'medicines', 'tablet', 'tablets', 'pills', 'dawai', 'dawa', 'goli'], seen: 'दवाई|दवा', arm: 46,
  make: g => { el('rect', { x: -44, y: -96, width: 46, height: 92, rx: 10, fill: '#f28c38' }, g); el('rect', { x: -48, y: -110, width: 54, height: 20, rx: 6, fill: '#f4efe6' }, g); el('rect', { x: -38, y: -70, width: 34, height: 30, fill: '#fff' }, g);
    el('rect', { x: 8, y: -80, width: 48, height: 70, rx: 6, fill: '#c8ccd6' }, g); for (let i = 0; i < 6; i++) el('circle', { cx: 20 + (i % 2) * 24, cy: -66 + Math.floor(i / 2) * 22, r: 7, fill: '#fff', stroke: '#9aa0b0', 'stroke-width': 2 }, g); return {}; } });
T({ key: 'plate', name: 'Plate of food', words: ['plate of food', 'food plate', 'food', 'khana', 'thali of food', 'roti', 'rice', 'dal chawal', 'biryani', 'meal', 'dinner plate'], seen: 'खाना|रोटी|बिरयानी', arm: 30,
  make: g => { el('ellipse', { cx: 0, cy: -20, rx: 80, ry: 22, fill: '#c8ccd6', stroke: '#9aa0b0', 'stroke-width': 3 }, g); el('ellipse', { cx: -30, cy: -28, rx: 30, ry: 10, fill: '#f4e2b8' }, g);
    el('ellipse', { cx: 18, cy: -30, rx: 20, ry: 9, fill: '#f2c14e' }, g); el('ellipse', { cx: 46, cy: -24, rx: 16, ry: 7, fill: '#3f8f5a' }, g); el('circle', { cx: -40, cy: -40, r: 18, fill: '#e8b877' }, g); return {}; } });
T({ key: 'waterglass', name: 'Glass of water', words: ['glass of water', 'water glass', 'glass', 'paani ka glass', 'glass of milk', 'milk', 'doodh', 'chhaas'], seen: 'पानी का गिलास|दूध', arm: 50,
  make: g => { el('path', { d: 'M-24,-110 h48 l-6,108 h-36z', fill: '#dff3fb', stroke: '#9cc3e6', 'stroke-width': 4 }, g); el('path', { d: 'M-21,-70 h42 l-3,66 h-36z', fill: '#9cd3f0', opacity: .8 }, g); return {}; } });
T({ key: 'baby', name: 'Baby', words: ['baby', 'bachcha', 'bacha', 'infant', 'newborn', 'munna', 'munni baby', 'little one'], seen: 'बच्चा|बच्ची|नवजात', arm: 58, scale: 1.25,
  make: g => { el('path', { d: 'M-80,-30 Q-90,-110 0,-118 Q90,-110 80,-30 Q40,10 0,6 Q-40,10 -80,-30Z', fill: '#f6c7d4', stroke: '#e8a5b8', 'stroke-width': 4 }, g);
    el('circle', { cx: -38, cy: -96, r: 34, fill: '#e8b98f' }, g); el('path', { d: 'M-70,-116 Q-38,-150 -6,-116 Q-38,-128 -70,-116Z', fill: '#f6c7d4' }, g); el('path', { d: 'M-52,-96 q5,4 10,0 M-34,-96 q5,4 10,0', stroke: '#5a3d2b', 'stroke-width': 3, fill: 'none' }, g);
    el('circle', { cx: -38, cy: -82, r: 4, fill: '#d9707a' }, g); return {}; } });
T({ key: 'rakhi', name: 'Rakhi', words: ['rakhi', 'rakshabandhan', 'raksha bandhan', 'raakhi'], seen: 'राखी', arm: 54,
  make: g => { line(g, 'M-90,-50 Q0,-30 90,-50', '#d93a3a', 6); el('circle', { cx: 0, cy: -44, r: 30, fill: '#f2c14e' }, g); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; el('circle', { cx: Math.cos(a) * 30, cy: -44 + Math.sin(a) * 30, r: 9, fill: i % 2 ? '#d93a3a' : '#f28c38' }, g); }
    el('circle', { cx: 0, cy: -44, r: 12, fill: '#fff8e0' }, g); return {}; } });
T({ key: 'passport', name: 'Passport', words: ['passport', 'visa', 'documents for travel'], seen: 'पासपोर्ट', arm: 50,
  make: g => { el('rect', { x: -36, y: -100, width: 72, height: 96, rx: 6, fill: '#1f3a6b' }, g); el('circle', { cx: 0, cy: -60, r: 16, fill: 'none', stroke: '#e0b03a', 'stroke-width': 4 }, g); el('rect', { x: -22, y: -32, width: 44, height: 6, fill: '#e0b03a' }, g); return {}; } });
T({ key: 'map', name: 'Map', words: ['map', 'naksha', 'city map', 'route map'], seen: 'नक्शा|नक़्शा', arm: 46,
  make: g => { el('path', { d: 'M-90,-120 L-30,-130 L30,-120 L90,-130 L90,-20 L30,-10 L-30,-20 L-90,-10Z', fill: '#f4e2b8', stroke: '#c9a46a', 'stroke-width': 3 }, g); line(g, 'M-30,-130 V-20 M30,-120 V-10', '#c9a46a', 3);
    line(g, 'M-70,-40 Q-30,-90 10,-60 T70,-100', '#d93a3a', 5); el('circle', { cx: 70, cy: -100, r: 8, fill: '#d93a3a' }, g); return {}; } });
T({ key: 'mirror', name: 'Mirror', words: ['mirror', 'hand mirror', 'aaina', 'aina', 'sheesha', 'shisha'], seen: 'आईना|शीशा', arm: 62,
  make: g => { el('rect', { x: -10, y: -40, width: 20, height: 46, rx: 6, fill: '#c99a2a' }, g); el('ellipse', { cx: 0, cy: -96, rx: 44, ry: 58, fill: '#e0b03a' }, g); el('ellipse', { cx: 0, cy: -96, rx: 34, ry: 47, fill: '#cfe6f2' }, g); line(g, 'M-16,-120 l20,-14', '#fff', 5); return {}; } });
T({ key: 'comb', name: 'Comb', words: ['comb', 'kanghi', 'kangha', 'hair brush', 'brush'], seen: 'कंघी', arm: 70, scale: 1.6,
  make: g => { el('rect', { x: -40, y: -60, width: 80, height: 20, rx: 6, fill: '#ff8fa3' }, g); for (let i = 0; i < 9; i++) el('rect', { x: -36 + i * 9, y: -42, width: 5, height: 26, fill: '#ff8fa3' }, g); return {}; } });
T({ key: 'pillow', name: 'Pillow', words: ['pillow', 'takiya', 'cushion'], seen: 'तकिया', arm: 30,
  make: g => { el('path', { d: 'M-90,-110 Q0,-130 90,-110 Q100,-60 90,-10 Q0,10 -90,-10 Q-100,-60 -90,-110Z', fill: '#f4efe6', stroke: '#d9d5cb', 'stroke-width': 4 }, g); line(g, 'M-60,-60 h120', '#e8e2d6', 4); return {}; } });
T({ key: 'blanket', name: 'Blanket', words: ['blanket', 'kambal', 'razai', 'rajai', 'shawl', 'chadar', 'quilt'], seen: 'कंबल|रजाई|शॉल|चादर', arm: 34,
  make: g => { el('rect', { x: -90, y: -120, width: 180, height: 120, rx: 18, fill: '#b4a5ff' }, g); for (let i = 0; i < 4; i++) line(g, `M-90,${-100 + i * 28} H90`, '#8e7ad8', 5); return {}; } });
T({ key: 'towel', name: 'Towel', words: ['towel', 'tauliya', 'toliya', 'gamchha'], seen: 'तौलिया|गमछा', arm: 20,
  make: g => { el('path', { d: 'M-30,-20 h60 v160 h-60z', fill: '#7fd6c2' }, g); el('rect', { x: -30, y: 110, width: 60, height: 14, fill: '#fff', opacity: .7 }, g); el('rect', { x: -36, y: -34, width: 72, height: 22, rx: 8, fill: '#6ac4b0' }, g); return {}; } });
T({ key: 'vegetables', name: 'Vegetables', words: ['vegetables', 'sabzi bag', 'sabji', 'veggies', 'groceries', 'tamatar', 'tomatoes', 'potatoes', 'aloo'], seen: 'सब्ज़ी|सब्जी|टमाटर', arm: 18,
  make: g => { el('path', { d: 'M-60,20 L-70,140 L70,140 L60,20Z', fill: '#e9dcc3', stroke: '#c9b089', 'stroke-width': 4 }, g); line(g, 'M-40,20 Q0,-30 40,20', '#c9b089', 8);
    el('circle', { cx: -30, cy: 18, r: 22, fill: '#d93a3a' }, g); el('circle', { cx: 10, cy: 10, r: 20, fill: '#d93a3a' }, g); el('path', { d: 'M24,30 q30,-70 50,-60 q-10,30 -40,70z', fill: '#3f8f5a' }, g); el('ellipse', { cx: -2, cy: 30, rx: 26, ry: 16, fill: '#c9a46a' }, g); return {}; } });
T({ key: 'card', name: 'Card', words: ['card', 'greeting card', 'wedding card', 'invitation', 'invite', 'birthday card', 'shaadi ka card', 'cards'], seen: 'कार्ड|निमंत्रण', arm: 50,
  make: g => { el('rect', { x: -50, y: -110, width: 100, height: 76, rx: 6, fill: '#f6c7d4', stroke: '#e8a5b8', 'stroke-width': 3, transform: 'rotate(-8 0 -72)' }, g); el('path', { d: HEART, fill: '#d93a3a', transform: 'translate(-4,-68) scale(.42) rotate(-8)' }, g); return {}; } });
T({ key: 'umbrellaclosed', name: 'Folded umbrella', words: ['folded umbrella', 'closed umbrella', 'band chhatri'], arm: 14, scale: 1,
  make: g => { line(g, 'M0,-10 V220', '#23262f', 8); el('path', { d: 'M-16,0 L0,200 L16,0Z', fill: '#2f6fd6' }, g); line(g, 'M0,-10 q0,-40 -30,-40', '#7a5137', 12); return {}; } });
// ---- worn
T({ key: 'crown', name: 'Crown', words: ['crown', 'mukut', 'tiara', 'taj'], wear: 'head',
  make: g => { el('path', { d: 'M-80,-770 L-80,-830 L-45,-800 L0,-850 L45,-800 L80,-830 L80,-770Z', fill: '#e0b03a', stroke: '#c99a2a', 'stroke-width': 4 }, g); for (const x of [-45, 0, 45]) el('circle', { cx: x, cy: -786, r: 9, fill: '#d93a3a' }, g); return {}; } });
T({ key: 'necklace', name: 'Necklace', words: ['necklace', 'mangalsutra', 'chain', 'gold chain', 'pearls'], wear: 'body',
  make: g => { line(g, 'M-56,-552 Q0,-470 56,-552', '#e0b03a', 8); for (let i = 0; i < 7; i++) { const a = Math.PI * (i + 1) / 8; el('circle', { cx: -56 * Math.cos(a) * 1, cy: -552 + Math.sin(a) * 70, r: 7, fill: '#f2c14e' }, g); } el('path', { d: 'M-12,-490 L0,-470 L12,-490Z', fill: '#d93a3a' }, g); return {}; } });
T({ key: 'bangles', name: 'Bangles', words: ['bangles', 'chudiyan', 'chudi', 'choodiyan', 'kangan', 'bracelet'], wear: 'body',
  make: g => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) el('ellipse', { cx: s * 128, cy: -322 + i * 12, rx: 30, ry: 8, fill: 'none', stroke: ['#d93a3a', '#e0b03a', '#3f8f5a'][i], 'stroke-width': 6 }, g); return {}; } });
T({ key: 'watch', name: 'Watch', words: ['watch', 'wristwatch', 'wrist watch', 'ghadi on wrist', 'smartwatch'], wear: 'body',
  make: g => { el('rect', { x: -156, y: -330, width: 56, height: 16, rx: 6, fill: '#3a3f55' }, g); el('circle', { cx: -128, cy: -322, r: 16, fill: '#e3e7ee', stroke: '#3a3f55', 'stroke-width': 5 }, g); return {}; } });
T({ key: 'apron', name: 'Apron', words: ['apron', 'kitchen apron', 'chef apron'], wear: 'body',
  make: g => { el('path', { d: 'M-60,-520 L60,-520 L74,-300 L90,-150 L-90,-150 L-74,-300Z', fill: '#f4efe6', stroke: '#d9d5cb', 'stroke-width': 4 }, g); line(g, 'M-60,-520 Q0,-580 60,-520', '#d9d5cb', 6); el('rect', { x: -40, y: -360, width: 80, height: 50, rx: 8, fill: '#ff8fa3', opacity: .7 }, g); return {}; } });
T({ key: 'gajra', name: 'Flowers in hair', words: ['gajra', 'flowers in hair', 'veni', 'mogra'], wear: 'head',
  make: g => { for (let i = 0; i < 7; i++) el('circle', { cx: 60 + i * 8, cy: -760 + i * 22, r: 12, fill: '#fff', stroke: '#e3e7ee', 'stroke-width': 2 }, g); return {}; } });
T({ key: 'dupatta', name: 'Dupatta', words: ['dupatta', 'chunni', 'chunri', 'odhni', 'stole on shoulder'], wear: 'body',
  make: g => { el('path', { d: 'M-104,-552 Q-20,-420 104,-552 L104,-500 Q-10,-360 -104,-500Z', fill: '#ff8fa3', opacity: .92 }, g); el('path', { d: 'M90,-540 L120,-200 L80,-200 L66,-520Z', fill: '#ff8fa3', opacity: .92 }, g); return {}; } });
// ---- beside them, on the ground
T({ key: 'car', name: 'Car', words: ['car', 'gaadi', 'gadi', 'my car', 'hatchback', 'sedan', 'taxi car'], ground: true, offset: 520, scale: .9,
  make: g => { el('path', { d: 'M-300,-60 L-300,-180 Q-290,-210 -250,-215 L-170,-220 L-110,-320 Q-90,-340 -50,-340 L140,-340 Q180,-340 200,-310 L260,-220 Q300,-215 310,-180 L310,-60Z', fill: '#d93a3a' }, g);
    el('path', { d: 'M-90,-310 L-30,-310 L-30,-225 L-150,-225Z M0,-310 L130,-310 Q160,-310 175,-285 L220,-225 L0,-225Z', fill: '#cfe6f5' }, g); el('rect', { x: -300, y: -110, width: 610, height: 20, fill: '#a82a2a' }, g);
    for (const cx of [-180, 190]) { el('circle', { cx, cy: -60, r: 62, fill: '#23262f' }, g); el('circle', { cx, cy: -60, r: 26, fill: '#c8ccd6' }, g); } el('rect', { x: 280, y: -170, width: 30, height: 20, rx: 6, fill: '#fff1c4' }, g); return {}; } });
T({ key: 'motorbike', name: 'Motorbike', words: ['motorbike', 'motorcycle', 'bullet', 'royal enfield', 'bike ride', 'pulsar'], ground: true, offset: 330, scale: .95,
  // a red tank, a chrome engine and exhaust, so it reads as a motorbike even on a dark night road
  make: g => { for (const cx of [-150, 150]) { el('circle', { cx, cy: -70, r: 70, fill: '#2a2d36', stroke: '#14161c', 'stroke-width': 20 }, g); el('circle', { cx, cy: -70, r: 44, fill: 'none', stroke: '#9aa0ae', 'stroke-width': 3 }, g); el('circle', { cx, cy: -70, r: 13, fill: '#dfe3ea' }, g); }
    for (const [a, b] of [[-230, -70], [70, 230]]) el('path', { d: `M${a},-130 Q${(a + b) / 2},-170 ${b},-130`, fill: 'none', stroke: '#c8323c', 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M-150,-70 L-40,-165 L90,-165 L150,-70', fill: 'none', stroke: '#4a5068', 'stroke-width': 13 }, g);
    el('rect', { x: -60, y: -150, width: 110, height: 70, rx: 14, fill: '#b9bfcb', stroke: '#7d8494', 'stroke-width': 5 }, g); for (const y of [-135, -118, -101]) el('line', { x1: -50, y1: y, x2: 40, y2: y, stroke: '#7d8494', 'stroke-width': 4 }, g);
    el('path', { d: 'M-40,-90 L-210,-80 L-235,-95', fill: 'none', stroke: '#d6dae2', 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M-30,-205 Q25,-262 100,-205 L95,-162 L-30,-162Z', fill: '#c8323c' }, g); el('path', { d: 'M-5,-215 Q30,-245 70,-215', fill: 'none', stroke: '#ff8a8a', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M-145,-205 L-30,-205 L-38,-176 L-140,-180Z', fill: '#3b2a22' }, g); el('rect', { x: -168, y: -196, width: 22, height: 13, rx: 4, fill: '#ff4f4f' }, g);
    line(g, 'M95,-180 L145,-262 h45', '#4a5068', 10); el('circle', { cx: 160, cy: -228, r: 22, fill: '#fff1c4', stroke: '#9aa0ae', 'stroke-width': 5 }, g); return {}; } });
T({ key: 'wheelchair', name: 'Wheelchair', words: ['wheelchair', 'wheel chair'], ground: true, offset: 210,
  make: g => { el('circle', { cx: 0, cy: -120, r: 120, fill: 'none', stroke: '#3a3f55', 'stroke-width': 14 }, g); el('circle', { cx: 0, cy: -120, r: 14, fill: '#3a3f55' }, g); el('circle', { cx: 150, cy: -30, r: 30, fill: 'none', stroke: '#3a3f55', 'stroke-width': 10 }, g);
    el('rect', { x: -60, y: -270, width: 200, height: 26, rx: 8, fill: '#2f6fd6' }, g); el('rect', { x: -70, y: -440, width: 26, height: 200, rx: 8, fill: '#2f6fd6' }, g); line(g, 'M-70,-440 h-40', '#3a3f55', 10); return {}; } });
T({ key: 'pram', name: 'Pram', words: ['pram', 'stroller', 'baby stroller', 'baby carriage', 'pushchair'], ground: true, offset: 230,
  make: g => { el('path', { d: 'M-120,-300 Q-120,-150 0,-140 L130,-140 L130,-230 L-20,-230 Q-20,-300 -120,-300Z', fill: '#9cc3e6', stroke: '#6a9cc9', 'stroke-width': 5 }, g); el('path', { d: 'M-120,-300 Q-60,-360 0,-300 L-20,-230 Q-60,-260 -120,-300Z', fill: '#6a9cc9' }, g);
    line(g, 'M130,-200 L200,-320 h30', '#3a3f55', 8); for (const cx of [-70, 90]) { el('circle', { cx, cy: -40, r: 40, fill: 'none', stroke: '#3a3f55', 'stroke-width': 10 }, g); } line(g, 'M-70,-40 L0,-140 L90,-40', '#3a3f55', 6); return {}; } });
T({ key: 'chair', name: 'Chair', words: ['chair', 'kursi', 'plastic chair', 'stool'], ground: true, offset: 220,
  make: g => { el('rect', { x: -90, y: -460, width: 180, height: 220, rx: 18, fill: '#8a5a3c' }, g); el('rect', { x: -100, y: -250, width: 200, height: 30, rx: 10, fill: '#6a4430' }, g); for (const x of [-90, 72]) el('rect', { x, y: -220, width: 18, height: 220, fill: '#5a3d2b' }, g); return {}; } });
T({ key: 'table', name: 'Table', words: ['table', 'mez', 'small table', 'side table', 'tea table', 'study table', 'desk'], ground: true, offset: 260,
  make: g => { el('rect', { x: -150, y: -300, width: 300, height: 24, rx: 8, fill: '#8a5a3c' }, g); el('path', { d: 'M-150,-280 h300 l-10,60 h-280z', fill: '#f6c7d4', opacity: .9 }, g); for (const x of [-130, 112]) el('rect', { x, y: -276, width: 18, height: 276, fill: '#5a3d2b' }, g);
    el('path', { d: 'M-20,-300 h40 l-6,-60 h-28z', fill: '#f4efe6' }, g); return {}; } });
})();
