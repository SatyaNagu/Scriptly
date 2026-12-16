// Scriptly: animals. Each is drawn facing right, standing on the ground (y 0), at about its real size beside a person
// (a person is about 800 tall), and each has its own small life when nothing is asked of it: a trunk that swings, a tail
// that flicks, a beak that pecks. They can stand beside someone ("Riya has a rabbit") or be in the cast ("Gajju (elephant)").
(function () {
const T = def => Story.thing(def);
const shape = (g, d, fill, extra) => el('path', Object.assign({ d, fill }, extra || {}), g);
const dot = (g, cx, cy, r, fill, extra) => el('circle', Object.assign({ cx, cy, r, fill }, extra || {}), g);
const oval = (g, cx, cy, rx, ry, fill, extra) => el('ellipse', Object.assign({ cx, cy, rx, ry, fill }, extra || {}), g);
const line = (g, d, c, w = 6) => el('path', { d, stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
const eye = (g, x, y, r = 7) => { dot(g, x, y, r, '#23262f'); dot(g, x + r * .35, y - r * .35, r * .35, '#fff'); };
const part = (g, ox, oy) => el('g', { 'data-o': `${ox},${oy}` }, g);
const turn = (e, deg) => { const [ox, oy] = e.getAttribute('data-o').split(','); e.setAttribute('transform', `rotate(${deg.toFixed(2)} ${ox} ${oy})`); };
const legs = (g, xs, top, c, w = 30) => xs.forEach(x => el('rect', { x: x - w / 2, y: top, width: w, height: -top, rx: w / 2.5, fill: c }, g));

T({ key: 'elephant', name: 'Elephant', words: ['elephant', 'haathi', 'hathi', 'gajraj', 'baby elephant'], seen: 'हाथी', ground: true, offset: 760, scale: 1.35,
  make: g => { const c = '#9aa1ad', c2 = '#868d99'; legs(g, [-230, -150, 130, 210], -260, c2, 70); oval(g, -40, -400, 300, 210, c); const ear = part(g, 190, -480), head = el('g', {}, g);
    shape(ear, 'M190,-560 Q80,-600 70,-460 Q80,-330 190,-360Z', '#b3b9c4'); oval(head, 260, -470, 120, 110, c); const trunk = part(head, 330, -440); line(trunk, 'M330,-440 Q380,-330 360,-200 Q350,-140 380,-120', c, 44);
    line(head, 'M300,-390 l40,40', '#f4efe6', 14); eye(head, 300, -500, 9); line(g, 'M-330,-430 Q-380,-380 -360,-300', c2, 12); return { ear, trunk }; },
  tick: (o, t) => { turn(o.trunk, 9 * Math.sin(t * 1.4)); turn(o.ear, 7 * Math.sin(t * 2.3) - 3); } });
T({ key: 'camel', name: 'Camel', words: ['camel', 'oont', 'unt', 'camel ride'], seen: 'ऊंट|ऊँट', ground: true, offset: 600, scale: 1.12,
  make: g => { const c = '#d9a86a', c2 = '#c08e52'; legs(g, [-180, -120, 120, 180], -330, c2, 30); shape(g, 'M-230,-330 Q-250,-470 -120,-480 Q-60,-600 10,-480 Q60,-560 130,-470 Q220,-460 230,-330Z', c);
    const neck = part(g, 200, -420); shape(neck, 'M190,-430 Q260,-520 300,-640 L350,-630 Q320,-500 240,-380Z', c); oval(neck, 340, -650, 56, 34, c); eye(neck, 350, -665, 6); shape(neck, 'M372,-640 l22,4', 'none', { stroke: '#7a5137', 'stroke-width': 4 });
    shape(g, 'M-110,-480 Q-40,-560 20,-480 Q60,-540 120,-470 L100,-450 H-90Z', '#d93a3a', { opacity: .8 }); line(g, 'M-230,-400 q-40,30 -30,80', c2, 10); return { neck }; },
  tick: (o, t) => turn(o.neck, 5 * Math.sin(t * 1.1)) });
T({ key: 'monkey', name: 'Monkey', words: ['monkey', 'bandar', 'bandariya', 'langur', 'chimp'], seen: 'बंदर|बन्दर', ground: true, offset: 240,
  make: g => { const c = '#8a5a3c', f = '#e8c49a'; const tail = part(g, -50, -100); line(tail, 'M-50,-100 Q-140,-120 -130,-200 Q-120,-260 -170,-270', c, 14); const b = el('g', {}, g);
    legs(b, [-30, 30], -90, c, 26); oval(b, 0, -150, 62, 78, c); oval(b, 0, -140, 36, 50, f); const arm = part(b, 50, -190); line(arm, 'M50,-190 Q100,-140 90,-90', c, 22);
    dot(b, 0, -260, 54, c); oval(b, 0, -250, 38, 34, f); dot(b, -50, -270, 18, f); dot(b, 50, -270, 18, f); eye(b, -14, -262, 6); eye(b, 14, -262, 6); shape(b, 'M-12,-236 q12,10 24,0', 'none', { stroke: '#5a3220', 'stroke-width': 4 }); return { tail, b, arm }; },
  tick: (o, t) => { turn(o.tail, 12 * Math.sin(t * 2)); o.b.setAttribute('transform', `translate(0,${(-Math.abs(Math.sin(t * 3)) * 10).toFixed(1)})`); turn(o.arm, 30 * Math.max(0, Math.sin(t * .8)) * Math.sin(t * 9)); } });
T({ key: 'peacock', name: 'Peacock', words: ['peacock', 'mor', 'peahen', 'mornee', 'morni'], seen: 'मोर|मोरनी', ground: true, offset: 300,
  make: g => { const fan = el('g', {}, g), feathers = []; for (let i = 0; i < 13; i++) { const a = -160 + i * 11.6, f = el('g', { transform: `rotate(${a + 90} -40 -160)` }, fan); line(f, 'M-40,-160 L-40,-430', '#2f8f5a', 10); oval(f, -40, -430, 24, 34, '#1f6f8f'); dot(f, -40, -428, 12, '#f2c14e'); dot(f, -40, -428, 6, '#1a3a6a'); feathers.push(f); }
    line(g, 'M-20,0 V-90 M20,0 V-90', '#8f97a8', 6); oval(g, 0, -150, 50, 70, '#1f5fbf'); const head = part(g, 20, -200); line(head, 'M20,-200 Q40,-260 50,-300', '#1f5fbf', 26); dot(head, 54, -310, 22, '#1f5fbf'); eye(head, 60, -314, 5); shape(head, 'M74,-308 l20,6 l-20,4z', '#c9a46a');
    for (let i = 0; i < 3; i++) line(head, `M${48 + i * 6},-330 l${-4 + i * 4},-26`, '#1f5fbf', 3); return { fan, head }; },
  tick: (o, t) => { const open = .35 + .65 * Math.max(0, Math.sin(t * .5)); o.fan.setAttribute('transform', `translate(-40,-160) scale(${open.toFixed(3)},${open.toFixed(3)}) translate(40,160)`); turn(o.head, 6 * Math.sin(t * 2.2)); } });
T({ key: 'goat', name: 'Goat', words: ['goat', 'bakri', 'bakra', 'kid goat', 'bakree'], seen: 'बकरी|बकरा', ground: true, offset: 300,
  make: g => { const c = '#f1ede4', c2 = '#d9d3c5'; legs(g, [-90, -50, 60, 100], -150, c2, 20); oval(g, 0, -200, 130, 72, c); const head = part(g, 110, -230);
    shape(head, 'M110,-230 Q150,-300 190,-290 Q220,-240 180,-210Z', c); shape(head, 'M150,-300 q-20,-50 10,-60 M175,-296 q0,-50 30,-50', 'none', { stroke: '#a89870', 'stroke-width': 9, 'stroke-linecap': 'round' }); eye(head, 180, -268, 6); shape(head, 'M190,-215 q-6,30 6,40', 'none', { stroke: c2, 'stroke-width': 10 });
    const tail = part(g, -128, -220); line(tail, 'M-128,-220 l-22,-30', c, 12); return { head, tail }; },
  tick: (o, t) => { const chew = Math.sin(t * 6); turn(o.head, 4 * chew * Math.max(0, Math.sin(t * .7)) - 2); turn(o.tail, 18 * Math.sin(t * 7)); } });
T({ key: 'sheep', name: 'Sheep', words: ['sheep', 'bhed', 'lamb', 'memna', 'bheda'], seen: 'भेड़|मेमना', ground: true, offset: 300,
  make: g => { legs(g, [-80, -40, 50, 90], -130, '#3a3f55', 18); const wool = el('g', {}, g); for (let i = 0; i < 9; i++) dot(wool, -100 + (i % 5) * 50, -200 + Math.floor(i / 5) * 50 - (i % 2) * 14, 48, '#f6f3ec'); const head = part(g, 120, -210);
    oval(head, 150, -220, 40, 50, '#3a3f55'); oval(head, 116, -238, 18, 10, '#3a3f55'); oval(head, 184, -238, 18, 10, '#3a3f55'); eye(head, 160, -228, 5); dot(head, 150, -270, 26, '#f6f3ec'); return { head, wool }; },
  tick: (o, t) => { turn(o.head, 5 * Math.sin(t * 1.3)); o.wool.setAttribute('transform', `translate(0,${(1.5 * Math.sin(t * 2)).toFixed(2)})`); } });
T({ key: 'lion', name: 'Lion', words: ['lion', 'sher', 'babbar sher', 'lioness', 'sherni', 'king of jungle'], seen: 'शेर|शेरनी', ground: true, offset: 520, scale: 1.05,
  make: g => { const c = '#e0a84a', m = '#a8642a'; legs(g, [-170, -110, 110, 170], -230, c, 44); oval(g, 0, -300, 230, 110, c); const tail = part(g, -220, -320); line(tail, 'M-220,-320 Q-320,-300 -330,-200', c, 16); dot(tail, -332, -196, 20, m);
    const head = part(g, 200, -360); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; dot(head, 240 + Math.cos(a) * 90, -380 + Math.sin(a) * 90, 52, m); } dot(head, 240, -380, 92, c); eye(head, 214, -400, 8); eye(head, 266, -400, 8);
    oval(head, 240, -350, 30, 22, '#f4e2b8'); shape(head, 'M232,-366 h16 l-8,10z', '#5a3220'); return { tail, head }; },
  tick: (o, t) => { turn(o.tail, 14 * Math.sin(t * 1.7)); turn(o.head, 3 * Math.sin(t * .9)); } });
T({ key: 'tiger', name: 'Tiger', words: ['tiger', 'baagh', 'bagh', 'cheetah', 'leopard', 'cheeta'], seen: 'बाघ|चीता', ground: true, offset: 530, scale: 1.05,
  make: g => { const c = '#f28c38', s = '#23262f'; legs(g, [-170, -110, 110, 170], -220, c, 42); oval(g, 0, -290, 240, 100, c); for (let i = 0; i < 8; i++) shape(g, `M${-180 + i * 50},-380 q16,40 0,80`, 'none', { stroke: s, 'stroke-width': 12, 'stroke-linecap': 'round' });
    const tail = part(g, -230, -310); line(tail, 'M-230,-310 Q-330,-300 -330,-190', c, 18); const head = part(g, 220, -340); dot(head, 270, -350, 82, c); oval(head, 270, -320, 40, 28, '#f6efe4'); dot(head, 220, -416, 22, c); dot(head, 320, -416, 22, c);
    for (const x of [236, 304]) shape(head, `M${x},-390 l${x < 270 ? -20 : 20},-14`, 'none', { stroke: s, 'stroke-width': 8 }); eye(head, 246, -366, 8); eye(head, 294, -366, 8); shape(head, 'M262,-338 h16 l-8,10z', '#5a3220'); return { tail, head }; },
  tick: (o, t) => { turn(o.tail, 16 * Math.sin(t * 2.1)); turn(o.head, 4 * Math.sin(t * 1.1)); } });
T({ key: 'rabbit', name: 'Rabbit', words: ['rabbit', 'bunny', 'khargosh', 'khargosh', 'hare'], seen: 'खरगोश', ground: true, offset: 200,
  make: g => { const b = el('g', {}, g); oval(b, 0, -60, 64, 56, '#f6f3ec'); dot(b, -56, -60, 18, '#fff'); dot(b, 50, -120, 42, '#f6f3ec'); const ears = part(b, 50, -150);
    oval(ears, 36, -210, 12, 46, '#f6f3ec'); oval(ears, 64, -214, 12, 46, '#f6f3ec'); oval(ears, 36, -206, 6, 34, '#f6c7d4'); oval(ears, 64, -210, 6, 34, '#f6c7d4'); eye(b, 66, -126, 6); dot(b, 90, -112, 6, '#ff8fa3'); return { b, ears }; },
  tick: (o, t) => { const h = Math.max(0, Math.sin(t * 2.6)); o.b.setAttribute('transform', `translate(0,${(-h * h * 26).toFixed(1)})`); turn(o.ears, 8 * Math.sin(t * 4)); } });
T({ key: 'duck', name: 'Duck', words: ['duck', 'batakh', 'battakh', 'ducks', 'swan', 'hans'], seen: 'बत्तख|हंस', ground: true, offset: 220,
  make: g => { const b = part(g, 0, 0); line(b, 'M-10,0 V-40 M14,0 V-40', '#f28c38', 6); oval(b, 0, -80, 72, 46, '#f6f3ec'); shape(b, 'M-70,-90 q-30,-10 -20,-30 q20,10 30,20z', '#e9e5dc');
    dot(b, 54, -140, 34, '#f6f3ec'); eye(b, 64, -148, 5); shape(b, 'M84,-140 l34,6 l-34,8z', '#f28c38'); return { b }; },
  tick: (o, t) => { const w = Math.sin(t * 5); o.b.setAttribute('transform', `rotate(${(6 * w).toFixed(2)} 0 0) translate(0,${(-Math.abs(w) * 4).toFixed(1)})`); } });
T({ key: 'hen', name: 'Hen', words: ['hen', 'murgi', 'murga', 'chicken', 'rooster', 'cock'], seen: 'मुर्गी|मुर्गा', ground: true, offset: 220,
  make: g => { line(g, 'M-12,0 V-50 M12,0 V-50', '#f2c14e', 6); oval(g, 0, -100, 70, 56, '#c86a3a'); shape(g, 'M-60,-110 q-50,-60 -10,-80 q10,40 30,50z', '#3a2a22'); const head = part(g, 40, -130);
    dot(head, 60, -160, 30, '#c86a3a'); shape(head, 'M48,-186 q6,-20 14,-4 q6,-18 14,0 q6,-12 10,8z', '#d93a3a'); eye(head, 66, -166, 5); shape(head, 'M86,-160 l22,6 l-22,6z', '#f2c14e'); shape(head, 'M80,-148 q8,18 -4,22', '#d93a3a'); return { head }; },
  tick: (o, t) => { const pk = Math.max(0, Math.sin(t * 1.4)); turn(o.head, 48 * pk * pk * pk); } });
T({ key: 'deer', name: 'Deer', words: ['deer', 'hiran', 'hirni', 'fawn', 'bambi', 'sambar'], seen: 'हिरण|हिरन', ground: true, offset: 420,
  make: g => { const c = '#c98a4a'; legs(g, [-120, -80, 90, 130], -320, c, 18); oval(g, 0, -380, 170, 76, c); for (let i = 0; i < 6; i++) dot(g, -100 + i * 40, -400 + (i % 2) * 20, 9, '#f6efe4');
    const head = part(g, 150, -420); shape(head, 'M150,-420 Q180,-520 210,-560 L250,-540 Q210,-480 190,-400Z', c); oval(head, 236, -566, 44, 30, c); eye(head, 240, -574, 6); const ear = part(head, 214, -594); oval(ear, 206, -600, 26, 10, c);
    line(head, 'M222,-596 l-14,-60 l-18,-14 M210,-630 l14,-18 M238,-596 l10,-56 l20,-12 M244,-628 l-14,-16', '#7a5137', 6); return { head, ear }; },
  tick: (o, t) => { turn(o.head, 6 * Math.sin(t * .9)); turn(o.ear, 20 * Math.max(0, Math.sin(t * 5)) * (Math.sin(t * .7) > .6 ? 1 : 0)); } });
T({ key: 'fishbowl', name: 'Fish bowl', words: ['fish', 'fish bowl', 'goldfish', 'machhli', 'machli', 'aquarium', 'fish tank'], seen: 'मछली', arm: 30,
  make: g => { dot(g, 0, -80, 80, '#cfe6f5', { opacity: .7, stroke: '#9cc3e6', 'stroke-width': 4 }); el('rect', { x: -62, y: -140, width: 124, height: 10, fill: '#9cc3e6', opacity: .6 }, g); const fish = el('g', {}, g);
    oval(fish, 0, 0, 22, 13, '#f28c38'); shape(fish, 'M-20,0 l-16,-12 v24z', '#f28c38'); dot(fish, 10, -3, 3, '#23262f'); const bub = dot(g, 0, 0, 5, '#fff', { opacity: .8 }); return { fish, bub }; },
  tick: (o, t) => { const x = 36 * Math.sin(t * .9), d = Math.cos(t * .9) >= 0 ? 1 : -1; o.fish.setAttribute('transform', `translate(${x.toFixed(1)},${(-70 + 10 * Math.sin(t * 1.7)).toFixed(1)}) scale(${d},1)`); const u = (t * .6) % 1; o.bub.setAttribute('cx', x + 18 * d); o.bub.setAttribute('cy', -70 - u * 60); o.bub.setAttribute('opacity', 1 - u); } });
T({ key: 'butterfly', name: 'Butterflies', words: ['butterfly', 'butterflies', 'titli', 'titliyan', 'firefly', 'jugnu'], seen: 'तितली|तितलियाँ|जुगनू', ground: true, offset: 160,
  make: g => { const fl = [0, 1, 2].map(i => { const b = el('g', {}, g), w1 = el('g', {}, b), w2 = el('g', {}, b), c = ['#ff8fa3', '#b45cff', '#f2c14e'][i];
    shape(w1, 'M0,0 Q-40,-40 -30,10 Q-14,20 0,0Z', c); shape(w2, 'M0,0 Q40,-40 30,10 Q14,20 0,0Z', c); line(b, 'M0,-12 V12', '#23262f', 4); return { b, w1, w2, p: i * 2.1 }; }); return { fl }; },
  tick: (o, t) => o.fl.forEach(f => { const x = 80 * Math.sin(t * .7 + f.p), y = -300 - 120 * Math.sin(t * .5 + f.p * 1.3) - f.p * 40, s = Math.abs(Math.sin(t * 14 + f.p));
    f.b.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`); f.w1.setAttribute('transform', `scale(${(.3 + .7 * s).toFixed(2)},1)`); f.w2.setAttribute('transform', `scale(${(.3 + .7 * s).toFixed(2)},1)`); }) });
})();
// ---- a second herd: farm, jungle and small creatures, each with its own small life
(function () {
const T = def => Story.thing(def);
const shape = (g, d, fill, extra) => el('path', Object.assign({ d, fill }, extra || {}), g);
const dot = (g, cx, cy, r, fill, extra) => el('circle', Object.assign({ cx, cy, r, fill }, extra || {}), g);
const oval = (g, cx, cy, rx, ry, fill, extra) => el('ellipse', Object.assign({ cx, cy, rx, ry, fill }, extra || {}), g);
const line = (g, d, c, w = 6) => el('path', { d, stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
const eye = (g, x, y, r = 7) => { dot(g, x, y, r, '#23262f'); dot(g, x + r * .35, y - r * .35, r * .35, '#fff'); };
const part = (g, ox, oy) => el('g', { 'data-o': `${ox},${oy}` }, g);
const turn = (e, deg) => { const [ox, oy] = e.getAttribute('data-o').split(','); e.setAttribute('transform', `rotate(${deg.toFixed(2)} ${ox} ${oy})`); };
const legs = (g, xs, top, c, w = 30) => xs.forEach(x => el('rect', { x: x - w / 2, y: top, width: w, height: -top, rx: w / 2.5, fill: c }, g));

T({ key: 'donkey', name: 'Donkey', words: ['donkey', 'gadha', 'gadhi', 'gadhaa', 'mule', 'khachar'], seen: 'गधा|खच्चर', ground: true, offset: 420,
  make: g => { const c = '#9a9088'; legs(g, [-130, -90, 90, 130], -260, '#857b74', 26); oval(g, 0, -320, 170, 80, c); const head = part(g, 150, -350);
    shape(head, 'M150,-360 Q190,-450 230,-470 L270,-440 Q240,-390 200,-320Z', c); oval(head, 260, -450, 50, 34, c); oval(head, 296, -440, 16, 14, '#cfc6bc'); const ears = part(head, 236, -480);
    oval(ears, 224, -530, 12, 44, c); oval(ears, 248, -534, 12, 44, c); eye(head, 256, -462, 6); const tail = part(g, -165, -340); line(tail, 'M-165,-340 q-30,40 -24,110', c, 8); return { head, ears, tail }; },
  tick: (o, t) => { turn(o.ears, 12 * Math.sin(t * 1.7)); turn(o.tail, 14 * Math.sin(t * 2.6)); turn(o.head, 3 * Math.sin(t * .8)); } });
T({ key: 'pig', name: 'Pig', words: ['pig', 'suar', 'piglet', 'sooar', 'hog'], seen: 'सूअर', ground: true, offset: 300,
  make: g => { const c = '#f6b8c4'; legs(g, [-80, -40, 50, 90], -90, '#eaa2b0', 26); const b = el('g', {}, g); oval(b, 0, -150, 130, 80, c); oval(b, 128, -160, 34, 30, '#f19aac'); dot(b, 120, -160, 5, '#b8456a'); dot(b, 138, -160, 5, '#b8456a');
    eye(b, 96, -196, 6); shape(b, 'M70,-222 l20,-34 l18,30z', c); const tail = part(b, -128, -170); line(tail, 'M-128,-170 q-24,-14 -16,-30 q12,-10 0,-22', '#f19aac', 6); return { b, tail }; },
  tick: (o, t) => { turn(o.tail, 30 * Math.sin(t * 6)); o.b.setAttribute('transform', `translate(0,${(2 * Math.sin(t * 3)).toFixed(1)})`); } });
T({ key: 'bear', name: 'Bear', words: ['bear', 'bhalu', 'bhaloo', 'teddy bear animal', 'grizzly', 'polar bear'], seen: 'भालू', ground: true, offset: 380,
  make: g => { const c = '#6a4430'; const b = el('g', {}, g); line(b, 'M-50,0 V-110 M50,0 V-110', c, 60); oval(b, 0, -250, 140, 170, c); oval(b, 0, -220, 80, 110, '#8a5a3c'); const head = part(b, 0, -400);
    dot(head, 0, -440, 92, c); dot(head, -74, -510, 30, c); dot(head, 74, -510, 30, c); oval(head, 0, -410, 40, 30, '#c9a46a'); dot(head, 0, -424, 12, '#23262f'); eye(head, -34, -460, 8); eye(head, 34, -460, 8);
    const arm = part(b, 110, -320); line(arm, 'M110,-320 Q170,-260 150,-180', c, 50); return { b, head, arm }; },
  tick: (o, t) => { o.b.setAttribute('transform', `rotate(${(3 * Math.sin(t * 1.2)).toFixed(2)} 0 0)`); turn(o.head, 5 * Math.sin(t * .9)); turn(o.arm, 20 * Math.max(0, Math.sin(t * .6)) * Math.sin(t * 6)); } });
T({ key: 'giraffe', name: 'Giraffe', words: ['giraffe', 'jiraf', 'jirafa'], seen: 'जिराफ़|जिराफ', ground: true, offset: 420, scale: 1.2,
  make: g => { const c = '#f2c14e', s = '#b8742a'; legs(g, [-100, -60, 80, 120], -340, c, 22); oval(g, 0, -400, 150, 80, c); for (let i = 0; i < 7; i++) dot(g, -110 + i * 36, -400 + (i % 2) * 28, 16, s);
    const neck = part(g, 110, -440); shape(neck, 'M100,-450 L150,-450 L230,-860 L190,-870Z', c); for (let i = 0; i < 5; i++) dot(neck, 150 + i * 16, -520 - i * 70, 12, s); oval(neck, 230, -880, 50, 30, c); eye(neck, 236, -892, 6);
    line(neck, 'M210,-905 v-30 M240,-905 v-30', s, 8); return { neck }; },
  tick: (o, t) => turn(o.neck, 4 * Math.sin(t * .7)) });
T({ key: 'zebra', name: 'Zebra', words: ['zebra', 'zebraa'], seen: 'ज़ेबरा|जेबरा', ground: true, offset: 420,
  make: g => { const w = '#f6f3ec', k = '#23262f'; legs(g, [-130, -90, 90, 130], -260, w, 26); oval(g, 0, -320, 170, 80, w); for (let i = 0; i < 9; i++) shape(g, `M${-150 + i * 36},-390 q14,60 0,130`, 'none', { stroke: k, 'stroke-width': 12, 'stroke-linecap': 'round' });
    const head = part(g, 150, -350); shape(head, 'M150,-360 Q190,-450 230,-470 L270,-440 Q240,-390 200,-320Z', w); for (let i = 0; i < 4; i++) line(head, `M${170 + i * 18},${-380 - i * 20} l26,10`, k, 8); oval(head, 260, -450, 50, 34, w); eye(head, 256, -462, 6);
    line(head, 'M170,-420 Q200,-480 236,-484', k, 14); const tail = part(g, -165, -340); line(tail, 'M-165,-340 q-30,40 -24,110', k, 8); return { head, tail }; },
  tick: (o, t) => { turn(o.tail, 16 * Math.sin(t * 2.4)); turn(o.head, 4 * Math.sin(t * .9)); } });
T({ key: 'crocodile', name: 'Crocodile', words: ['crocodile', 'magarmachh', 'magarmach', 'alligator', 'croc'], seen: 'मगरमच्छ', ground: true, offset: 470,
  make: g => { const c = '#3f8f5a', c2 = '#2f6f45'; const tail = part(g, -180, -40); shape(tail, 'M-180,-60 Q-300,-40 -400,-10 Q-290,-10 -180,-20Z', c); shape(g, 'M-200,-70 Q0,-120 160,-70 L160,-10 Q0,0 -200,-10Z', c);
    for (let i = 0; i < 8; i++) shape(g, `M${-180 + i * 40},-96 l14,-20 l14,20z`, c2); legs(g, [-120, 100], -30, c2, 30); const jaw = part(g, 150, -50); shape(jaw, 'M150,-60 L330,-40 L330,-24 L150,-30Z', c);
    for (let i = 0; i < 6; i++) shape(jaw, `M${180 + i * 24},-40 l8,10 l8,-10z`, '#fff'); shape(g, 'M150,-80 L330,-62 L330,-44 L150,-56Z', c); eye(g, 186, -92, 7); return { tail, jaw }; },
  tick: (o, t) => { turn(o.tail, 6 * Math.sin(t * 1.3)); turn(o.jaw, 12 * Math.max(0, Math.sin(t * .8)) ** 3); } });
T({ key: 'snake', name: 'Snake', words: ['snake', 'saanp', 'saap', 'cobra', 'naag', 'nagin', 'python'], seen: 'सांप|साँप|नाग|नागिन', ground: true, offset: 300,
  make: g => { const body = line(g, '', '#3f8f5a', 26), head = el('g', {}, g); shape(head, 'M-34,-10 Q0,-60 34,-10 Q0,10 -34,-10Z', '#3f8f5a'); eye(head, -10, -22, 5); eye(head, 10, -22, 5); const tongue = line(head, 'M0,4 v20 l-6,8 M0,24 l6,8', '#d93a3a', 3); return { body, head, tongue }; },
  tick: (o, t) => { let d = 'M-160,0'; for (let i = 1; i <= 8; i++) { const x = -160 + i * 26, y = -12 * Math.sin(t * 3 + i * .9) - (i > 5 ? (i - 5) * 50 : 0); d += ` L${x},${y.toFixed(1)}`; } o.body.setAttribute('d', d);
    const hx = 52, hy = -150 - 12 * Math.sin(t * 3 + 7.2); o.head.setAttribute('transform', `translate(${hx},${hy.toFixed(1)}) rotate(${(8 * Math.sin(t * 2)).toFixed(1)})`); o.tongue.setAttribute('opacity', Math.sin(t * 9) > .3 ? 1 : 0); } });
T({ key: 'owl', name: 'Owl', words: ['owl', 'ullu', 'ulloo', 'night owl'], seen: 'उल्लू', ground: true, offset: 220,
  make: g => { line(g, 'M-80,-200 H80', '#6a4430', 16); line(g, 'M60,-200 V0', '#6a4430', 14); const b = el('g', {}, g); oval(b, 0, -280, 60, 80, '#a8743f'); oval(b, 0, -260, 38, 52, '#e8d0a8');
    const eyes = el('g', {}, b); for (const x of [-24, 24]) { dot(eyes, x, -320, 22, '#fff'); dot(eyes, x, -320, 11, '#23262f'); } shape(b, 'M-8,-302 l8,14 l8,-14z', '#f2c14e'); shape(b, 'M-50,-350 l14,-30 l14,24z M50,-350 l-14,-30 l-14,24z', '#a8743f'); return { b, eyes }; },
  tick: (o, t) => { o.b.setAttribute('transform', `rotate(${(14 * Math.sin(t * .6)).toFixed(1)} 0 -220)`); o.eyes.setAttribute('transform', `translate(0,-320) scale(1,${Math.sin(t * 2.3) > .97 ? .1 : 1}) translate(0,320)`); } });
T({ key: 'crow', name: 'Crow', words: ['crow', 'kauwa', 'kaua', 'kawwa', 'raven', 'blackbird'], seen: 'कौआ|कौवा', ground: true, offset: 200,
  make: g => { const b = part(g, 0, -40); line(b, 'M-6,0 V-30 M10,0 V-30', '#23262f', 5); oval(b, 0, -70, 50, 32, '#23262f'); shape(b, 'M-44,-74 l-36,-10 l30,24z', '#23262f'); dot(b, 40, -100, 24, '#23262f'); eye(b, 46, -106, 4); shape(b, 'M60,-104 l30,8 l-30,6z', '#3a3f55'); return { b }; },
  tick: (o, t) => { const h = Math.max(0, Math.sin(t * 2)); turn(o.b, -20 * h * h * h); o.b.setAttribute('transform', o.b.getAttribute('transform') + ` translate(${(Math.sin(t * .5) * 20).toFixed(1)},0)`); } });
T({ key: 'pigeon', name: 'Pigeons', words: ['pigeon', 'pigeons', 'kabootar', 'kabutar', 'dove', 'birds', 'bird', 'chidiya', 'sparrow', 'gauraiya'], seen: 'कबूतर|चिड़िया|पक्षी', ground: true, offset: 220,
  make: g => { const bs = [-60, 30, 110].map((x, i) => { const b = part(g, x, 0); line(b, `M${x - 6},0 V-20 M${x + 6},0 V-20`, '#d93a3a', 4); oval(b, x, -46, 40, 26, i % 2 ? '#9aa1ad' : '#c8ccd6'); dot(b, x + 32, -70, 18, '#8f97a8'); eye(b, x + 36, -74, 3); shape(b, `M${x + 48},-72 l14,4 l-14,4z`, '#f2c14e'); line(b, `M${x + 20},-58 q10,6 20,0`, '#3f8f8a', 5); return b; }); return { bs }; },
  tick: (o, t) => o.bs.forEach((b, i) => { const pk = Math.max(0, Math.sin(t * 2.2 + i * 1.9)); turn(b, 30 * pk ** 4); }) });
T({ key: 'squirrel', name: 'Squirrel', words: ['squirrel', 'gilahri', 'gilehri', 'chipmunk'], seen: 'गिलहरी', ground: true, offset: 200,
  make: g => { const tail = part(g, -30, -40); shape(tail, 'M-30,-40 Q-120,-60 -100,-160 Q-80,-220 -40,-190 Q-80,-140 -30,-80Z', '#c98a4a'); const b = el('g', {}, g); oval(b, 0, -60, 34, 46, '#b8742a'); oval(b, 4, -52, 18, 30, '#e8c49a');
    dot(b, 20, -116, 26, '#b8742a'); shape(b, 'M8,-136 l6,-18 l10,16z', '#b8742a'); eye(b, 30, -120, 5); dot(b, 44, -110, 4, '#23262f'); line(b, 'M20,-80 q20,4 26,-6', '#b8742a', 8); return { tail, b }; },
  tick: (o, t) => { turn(o.tail, 10 * Math.sin(t * 4)); o.b.setAttribute('transform', `translate(0,${(-Math.abs(Math.sin(t * 7)) * 3 * (Math.sin(t * .7) > .5 ? 1 : 0)).toFixed(1)})`); } });
T({ key: 'turtle', name: 'Turtle', words: ['turtle', 'tortoise', 'kachua', 'kachhua', 'kachuwa'], seen: 'कछुआ', ground: true, offset: 240,
  make: g => { legs(g, [-50, 50], -30, '#7fb77e', 26); const head = part(g, 70, -40); oval(head, 100, -46, 30, 22, '#7fb77e'); eye(head, 112, -52, 5); shape(g, 'M-90,-30 Q-90,-130 0,-134 Q90,-130 90,-30Z', '#6a4f2a');
    for (const [x, y] of [[-40, -70], [0, -100], [40, -70], [0, -55]]) shape(g, `M${x - 22},${y} l22,-18 l22,18 l-22,18z`, '#8a6a3a'); return { head }; },
  tick: (o, t) => o.head.setAttribute('transform', `translate(${(10 * Math.sin(t * .6) - 6).toFixed(1)},0)`) });
T({ key: 'frog', name: 'Frog', words: ['frog', 'mendhak', 'medhak', 'toad'], seen: 'मेंढक', ground: true, offset: 200,
  make: g => { const b = el('g', {}, g); oval(b, 0, -40, 54, 40, '#5fae4a'); dot(b, -26, -82, 16, '#5fae4a'); dot(b, 26, -82, 16, '#5fae4a'); eye(b, -26, -84, 7); eye(b, 26, -84, 7); const throat = oval(b, 0, -28, 24, 14, '#cfe8a8');
    shape(b, 'M-20,-50 q20,12 40,0', 'none', { stroke: '#2f6f2a', 'stroke-width': 4 }); line(b, 'M-50,-10 l-24,10 M50,-10 l24,10', '#4f9a3a', 10); return { b, throat }; },
  tick: (o, t) => { const j = Math.max(0, Math.sin(t * 1.5)); o.b.setAttribute('transform', `translate(0,${(-(j ** 6) * 60).toFixed(1)})`); o.throat.setAttribute('rx', (24 + 8 * Math.abs(Math.sin(t * 5))).toFixed(1)); } });
T({ key: 'mouse', name: 'Mouse', words: ['mouse', 'chuha', 'chooha', 'rat', 'mice', 'chuhiya'], seen: 'चूहा|चुहिया', ground: true, offset: 180,
  make: g => { const tail = part(g, -40, -20); line(tail, 'M-40,-20 Q-90,-10 -100,-50', '#c8a0a8', 4); const b = el('g', {}, g); oval(b, 0, -26, 44, 26, '#9aa1ad'); dot(b, 40, -36, 18, '#9aa1ad'); dot(b, 30, -56, 12, '#c8ccd6');
    eye(b, 48, -40, 4); dot(b, 60, -34, 4, '#ff8fa3'); line(b, 'M56,-34 l16,-4 M56,-32 l16,4', '#5a606e', 1.5); return { tail, b }; },
  tick: (o, t) => { turn(o.tail, 14 * Math.sin(t * 5)); o.b.setAttribute('transform', `translate(${(Math.sin(t * 1.3) * 16).toFixed(1)},0)`); } });
})();
