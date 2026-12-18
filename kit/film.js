// Scriptly: the film page. loadFilm(plan) builds it, seek(t) draws any moment of it.
// Everything is a pure function of t, so the preview and the exported frames are the same picture.
// The places are always drawn 1920 x 1080; the screen is that wide frame, or a tall 1080 x 1920 one for a Short.
const W = 1920, H = 1080;
let SW = 1920, SH = 1080, SHORT = false;

// ---- eases and springs (the same feel as the earlier films)
const bez = (x1, y1, x2, y2) => x => { if (x <= 0) return 0; if (x >= 1) return 1; let a = 0, b = 1, m = .5;
  for (let i = 0; i < 26; i++) { m = (a + b) / 2; const cx = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; cx < x ? a = m : b = m; }
  return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m; };
const easeOut = bez(.16, 1, .3, 1), easeIn = bez(.6, 0, .9, .35), easeInOut = bez(.65, 0, .35, 1);
const spring = (t, t0, d = 14, s = 140, m = .8) => { if (t < t0) return 0; const x = t - t0, w0 = Math.sqrt(s / m), z = d / (2 * Math.sqrt(s * m));
  if (z < 1) { const wd = w0 * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w0 * x) * (Math.cos(wd * x) + z * w0 / wd * Math.sin(wd * x)); }
  return 1 - Math.exp(-w0 * x) * (1 + w0 * x); };

// ---- the picture
const svg = el('svg', { viewBox: `0 0 ${SW} ${SH}`, preserveAspectRatio: 'xMidYMid meet' }, null);
document.body.appendChild(svg);
const baseDefs = el('defs', {}, svg);
baseDefs.innerHTML = `
<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".3"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence id="grainT" type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="1" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1.4 -.35"/></filter>
<radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></radialGradient>
<filter id="flashback" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values=".39 .77 .19 0 0  .35 .69 .17 0 0  .27 .53 .13 0 0  0 0 0 1 0"/></filter>
<radialGradient id="dreamEdge" cx=".5" cy=".5" r=".72"><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".7"/></radialGradient>
<radialGradient id="titleGlow"><stop offset="0" stop-color="#ff4f7b" stop-opacity=".34"/><stop offset="1" stop-color="#ff4f7b" stop-opacity="0"/></radialGradient>
<linearGradient id="thumbShade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0c0612" stop-opacity=".88"/><stop offset=".55" stop-color="#0c0612" stop-opacity=".35"/><stop offset="1" stop-color="#0c0612" stop-opacity="0"/></linearGradient>`;
let defs = el('defs', {}, svg);
var _gid = 0;
function grad(stops, x2 = 0, y2 = 1) { const id = 'g' + (_gid++); const g = el('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, defs);
  stops.forEach((c, i) => el('stop', { offset: stops.length === 1 ? 0 : i / (stops.length - 1), 'stop-color': c }, g)); return `url(#${id})`; }
function radial(color, op = 1, mid = .35) { const id = 'r' + (_gid++); const g = el('radialGradient', { id }, defs);
  el('stop', { offset: 0, 'stop-color': color, 'stop-opacity': op }, g); el('stop', { offset: mid, 'stop-color': color, 'stop-opacity': op * .45 }, g);
  el('stop', { offset: 1, 'stop-color': color, 'stop-opacity': 0 }, g); return `url(#${id})`; }
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  r = Math.min(255, Math.round(r * f)); g = Math.min(255, Math.round(g * f)); b = Math.min(255, Math.round(b * f));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); }
const FONT = 'Segoe UI,Arial,sans-serif';
const txt = (parent, x, y, s, o) => { const e = el('text', Object.assign({ x, y, 'font-family': FONT, 'font-weight': 800, 'font-size': 40, fill: '#1c2033' }, o || {}), parent); e.textContent = s; return e; };
const HEART = 'M0,26 C-60,-20 -34,-74 0,-40 C34,-74 60,-20 0,26Z';
const LY = {};
for (const n of ['scenes', 'rain', 'air', 'grade', 'dip', 'card', 'title', 'end', 'thumb', 'cap']) LY[n] = el('g', {}, svg);
// places with a roof: the rain stays outside (heard, and the storm still flashes), and nobody inside gets wet
const INDOOR_SETS = new Set(['room', 'bedroom', 'dining', 'office', 'classroom', 'library', 'hospital', 'hostel', 'hotel', 'bank', 'police', 'bathroom', 'pooja', 'kitchen', 'living', 'study', 'corridor', 'lab', 'examhall', 'meetingroom', 'museum', 'pharmacy', 'postoffice', 'salon', 'jewellery', 'clothshop', 'giftshop', 'court', 'jail', 'lift', 'cafe', 'bakery', 'sweetshop', 'flowershop', 'icecream', 'gym', 'hall', 'house', 'home', 'flat', 'apartment', 'restaurant', 'cinema', 'party', 'wedding', 'supermarket', 'train', 'bus', 'insidecar', 'car']);
const grainT = baseDefs.querySelector('#grainT');
// lines of words that fit the screen: as many as needed, each about the same length
function wrapWords(s, max, most) { const n = Math.min(most, Math.ceil(s.length / max)); if (n <= 1) return [s];
  const words = s.split(' '), aim = s.length / n, out = []; let cur = '';
  for (const w of words) { if (cur && cur.length + w.length / 2 > aim && out.length < n - 1) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
  out.push(cur); return out; }
function setLines(e, lines, x, y, lh) { e.textContent = ''; lines.forEach((s, i) => { const ts = el('tspan', { x, y: y + (i - (lines.length - 1) / 2) * lh }, e); ts.textContent = s; }); }

// ---- everything drawn over the scenes (grain, rain, captions, title, end screen): rebuilt when the screen's shape changes
let C = {};
function chrome() {
  svg.setAttribute('viewBox', `0 0 ${SW} ${SH}`);
  for (const n of ['rain', 'air', 'grade', 'dip', 'card', 'title', 'end', 'thumb', 'cap']) LY[n].textContent = '';
  el('rect', { x: 0, y: 0, width: SW, height: SH, fill: 'url(#vig)' }, LY.grade);
  el('rect', { x: 0, y: 0, width: SW, height: SH, filter: 'url(#grain)', opacity: .08, style: 'mix-blend-mode:overlay' }, LY.grade);
  C.dip = el('rect', { x: 0, y: 0, width: SW, height: SH, fill: '#07080f', opacity: 0 }, LY.dip);
  const r = rnd(5); C.rain = [];
  for (let i = 0; i < (SHORT ? 110 : 130); i++) C.rain.push({ e: el('path', { stroke: '#dfeaff', 'stroke-width': 2 + r() * 2, 'stroke-linecap': 'round', opacity: .18 + r() * .3 }, LY.rain), x: r() * (SW + 400), y: r() * (SH + 300), l: 40 + r() * 70, s: 1500 + r() * 900 });
  // captions: white with a dark outline
  C.cap = el('text', { 'text-anchor': 'middle', 'font-family': FONT, 'font-weight': 800, 'font-size': SHORT ? 58 : 54, fill: '#fff', stroke: '#0c0e1f', 'stroke-width': SHORT ? 11 : 9, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, LY.cap);
  // title card
  const tg = C.title = el('g', {}, LY.title), cx = SW / 2, cy = SH * (SHORT ? .44 : .5);
  el('rect', { x: 0, y: 0, width: SW, height: SH, fill: '#150f17' }, tg); el('circle', { cx, cy, r: 640, fill: 'url(#titleGlow)' }, tg);
  C.heart = el('path', { d: HEART, fill: '#ff4f7b' }, tg); C.heartAt = [cx, cy - 195];
  C.kicker = txt(tg, cx, cy - 100, 'DIL KI DIARY', { 'text-anchor': 'middle', 'font-size': 30, 'letter-spacing': 12, fill: '#ffb3c5', 'font-weight': 700 });
  C.titleT = txt(tg, cx, cy + 60, '', { 'text-anchor': 'middle', 'font-size': SHORT ? 104 : 120, fill: '#fff' }); C.titleAt = [cx, cy + (SHORT ? 80 : 60)];
  // end screen
  const eg = C.end = el('g', { opacity: 0 }, LY.end);
  el('rect', { x: 0, y: 0, width: SW, height: SH, fill: '#0c0e1f', opacity: .74 }, eg);
  if (SHORT) { el('path', { d: HEART, fill: '#ff4f7b', transform: `translate(${cx},${SH * .4}) scale(2.2)` }, eg);
    txt(eg, cx, SH * .5, 'Aur kahaniyan', { 'text-anchor': 'middle', 'font-size': 64, fill: '#fff' }); txt(eg, cx, SH * .5 + 78, 'Dil Ki Diary mein', { 'text-anchor': 'middle', 'font-size': 64, fill: '#ffd34d' }); }
  else { for (const x of [150, 1050]) el('rect', { x, y: 300, width: 720, height: 405, rx: 22, fill: '#ffffff', opacity: .06, stroke: '#ffffff', 'stroke-opacity': .35, 'stroke-width': 3 }, eg);
    el('circle', { cx: 960, cy: 190, r: 74, fill: 'none', stroke: '#ffffff', 'stroke-opacity': .35, 'stroke-width': 3 }, eg);
    txt(eg, 960, 820, 'Aur kahaniyan, Dil Ki Diary mein', { 'text-anchor': 'middle', 'font-size': 46, fill: '#fff' });
    txt(eg, 960, 880, 'Aapko yeh kahani kaisi lagi? Comment mein batao.', { 'text-anchor': 'middle', 'font-size': 30, fill: '#ffd34d', 'font-weight': 700 }); }
  // thumbnail: the title in big letters over a still (only while the exporter asks for it)
  const th = C.thumb = el('g', { style: 'display:none' }, LY.thumb);
  el('rect', { x: 0, y: 0, width: SW, height: SH, fill: 'url(#thumbShade)' }, th);
  C.thumbT = el('text', { 'font-family': FONT, 'font-weight': 900, 'font-size': 150, fill: '#fff', stroke: '#0c0612', 'stroke-width': 22, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, th);
  el('path', { d: HEART, fill: '#ff4f7b', stroke: '#0c0612', 'stroke-width': 6, transform: 'translate(150,150) scale(1.5)' }, th);
  txt(th, 240, 168, 'DIL KI DIARY', { 'font-size': 44, 'letter-spacing': 8, fill: '#ffd34d', stroke: '#0c0612', 'stroke-width': 10, 'paint-order': 'stroke' });
}

// ---- clothes: pieces drawn over the plain body (a look's "wear" list names them)
const WEAR = {
  saree: P => { const sk = P.skirt = el('g', {}, P.body), c = P.o.trim;
    el('path', { d: 'M-104,-300 L104,-300 L128,2 L-128,2Z', fill: P.o.top }, sk); el('path', { d: 'M-124,-40 L124,-40 L128,2 L-128,2Z', fill: c }, sk);
    el('path', { d: 'M-104,-546 L104,-300 L104,-268 L60,-268 L-104,-470Z', fill: c, opacity: .92 }, P.body); el('path', { d: 'M-100,-546 L104,-300', stroke: '#fff3c4', 'stroke-width': 5, opacity: .7 }, P.body); },
  skirt: P => { const sk = P.skirt = el('g', {}, P.body); el('path', { d: 'M-104,-300 L104,-300 L132,-10 L-132,-10Z', fill: P.o.top }, sk); el('path', { d: 'M-128,-52 L128,-52 L132,-10 L-132,-10Z', fill: P.o.trim || shade(P.o.top, .85) }, sk); },
  suit: P => { el('path', { d: 'M-104,-300 L104,-300 L118,-120 L-118,-120Z', fill: P.o.top }, P.body); el('path', { d: 'M-104,-540 Q0,-470 104,-540 L104,-500 Q0,-430 -104,-500Z', fill: P.o.trim, opacity: .92 }, P.body); },
  kurta: P => { el('path', { d: 'M-104,-300 L104,-300 L118,-120 L-118,-120Z', fill: P.o.top }, P.body); el('path', { d: 'M0,-552 V-440', stroke: shade(P.o.top, .8), 'stroke-width': 5 }, P.body); },
  shirt: P => { el('path', { d: 'M-34,-552 L0,-516 L34,-552 L22,-560 L0,-540 L-22,-560Z', fill: shade(P.o.top, 1.08), stroke: shade(P.o.top, .8), 'stroke-width': 3 }, P.body); el('path', { d: 'M0,-520 V-300', stroke: shade(P.o.top, .82), 'stroke-width': 4 }, P.body);
    for (const y of [-490, -440, -390, -340]) el('circle', { cx: 0, cy: y, r: 5, fill: shade(P.o.top, .7) }, P.body); },
  sherwani: P => { el('path', { d: 'M-104,-300 L104,-300 L122,-70 L-122,-70Z', fill: P.o.top }, P.body); for (const y of [-500, -440, -380, -320, -260, -200]) el('circle', { cx: 0, cy: y, r: 7, fill: P.o.trim }, P.body);
    el('path', { d: 'M-104,-548 Q-60,-420 -90,-300 L-104,-300Z', fill: P.o.trim, opacity: .85 }, P.body); },
  coat: P => { el('path', { d: 'M-108,-552 L-40,-552 L-12,-300 L-22,-110 L-122,-110Z M108,-552 L40,-552 L12,-300 L22,-110 L122,-110Z', fill: '#fbfaf6', stroke: '#d9d5cb', 'stroke-width': 3 }, P.body);
    P.armL.firstChild.setAttribute('fill', '#f1eee6'); P.armR.firstChild.setAttribute('fill', '#f1eee6'); el('rect', { x: 50, y: -430, width: 40, height: 46, rx: 4, fill: 'none', stroke: '#d9d5cb', 'stroke-width': 3 }, P.body); },
  blazer: P => { const c = '#2b3350'; el('path', { d: 'M-108,-552 L-38,-552 L-8,-380 L-16,-262 L-108,-262Z M108,-552 L38,-552 L8,-380 L16,-262 L108,-262Z', fill: c }, P.body); el('path', { d: 'M-38,-552 L-8,-380 L-50,-450Z M38,-552 L8,-380 L50,-450Z', fill: shade(c, 1.35) }, P.body);
    P.armL.firstChild.setAttribute('fill', shade(c, .9)); P.armR.firstChild.setAttribute('fill', shade(c, .9)); },
  jacket: P => { const c = shade(P.o.top, .62); el('path', { d: 'M-108,-552 L-34,-552 L-20,-262 L-108,-262Z M108,-552 L34,-552 L20,-262 L108,-262Z', fill: c }, P.body); P.armL.firstChild.setAttribute('fill', shade(c, .92)); P.armR.firstChild.setAttribute('fill', shade(c, .92)); },
  vest: P => { el('path', { d: 'M-100,-548 L-30,-548 L-6,-420 L-14,-272 L-100,-272Z M100,-548 L30,-548 L6,-420 L14,-272 L100,-272Z', fill: '#23262f' }, P.body); el('path', { d: 'M-14,-540 l14,12 l14,-12 l-6,22 l-16,0z', fill: '#23262f' }, P.body); },
  camo: P => { const r = rnd(7); for (let i = 0; i < 14; i++) el('ellipse', { cx: -90 + r() * 180, cy: -540 + r() * 260, rx: 16 + r() * 14, ry: 10 + r() * 8, fill: shade(P.o.top, .72), opacity: .8 }, P.body); },
  chefcoat: P => { for (let i = 0; i < 4; i++) for (const s of [-1, 1]) el('circle', { cx: s * 30, cy: -510 + i * 56, r: 7, fill: '#9aa0b0' }, P.body); el('path', { d: 'M-50,-552 L0,-500 L50,-552', stroke: '#d9d5cb', 'stroke-width': 8, fill: 'none' }, P.body); },
  chefhat: P => { el('path', { d: 'M-80,-750 Q-120,-860 -40,-860 Q0,-920 40,-860 Q120,-860 80,-750Z', fill: '#fff', stroke: '#e3e7ee', 'stroke-width': 4 }, P.head); el('rect', { x: -82, y: -770, width: 164, height: 30, fill: '#f4efe6' }, P.head); },
  gradgown: P => { el('path', { d: 'M-110,-552 L110,-552 L136,-60 L-136,-60Z', fill: P.o.top }, P.body); el('path', { d: 'M-40,-552 L0,-480 L40,-552', fill: '#d93a3a' }, P.body); },
  gradcap: P => { el('path', { d: 'M-130,-790 L0,-840 L130,-790 L0,-740Z', fill: '#23262f' }, P.head); el('rect', { x: -70, y: -790, width: 140, height: 40, fill: '#23262f' }, P.head); el('path', { d: 'M0,-790 L110,-770 V-700', stroke: '#f2c14e', 'stroke-width': 6, fill: 'none' }, P.head); },
  scar: P => { el('path', { d: 'M40,-690 l26,40 M48,-676 l-12,6 M58,-662 l-12,6', stroke: '#7a3a2a', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, P.face || P.head); },
  crownw: P => { el('path', { d: 'M-78,-768 L-78,-828 L-42,-798 L0,-846 L42,-798 L78,-828 L78,-768Z', fill: '#e0b03a', stroke: '#c99a2a', 'stroke-width': 4 }, P.head); for (const x of [-42, 0, 42]) el('circle', { cx: x, cy: -784, r: 9, fill: '#d93a3a' }, P.head); },
  tiaraw: P => { el('path', { d: 'M-70,-756 Q0,-800 70,-756 L60,-748 Q0,-782 -60,-748Z', fill: '#e3e7ee' }, P.head); for (const x of [-30, 0, 30]) el('circle', { cx: x, cy: x ? -778 : -790, r: x ? 7 : 10, fill: '#ff8fa3' }, P.head); },
  lehengaw: P => { const sk = P.skirt = el('g', {}, P.body); el('path', { d: 'M-104,-300 L104,-300 L170,-20 L-170,-20Z', fill: P.o.top }, sk); el('path', { d: 'M-160,-60 L160,-60 L170,-20 L-170,-20Z', fill: P.o.trim || '#f2c14e' }, sk); el('path', { d: 'M-104,-552 Q-10,-420 104,-552 L104,-500 Q-10,-380 -104,-500Z', fill: P.o.trim || '#f2c14e', opacity: .85 }, P.body); },
  sparkles: P => { for (let i = 0; i < 10; i++) el('circle', { cx: -80 + (i * 37) % 160, cy: -540 + (i * 53) % 240, r: 5, fill: '#fff1a8', opacity: .9 }, P.body); },
  trunks: P => { el('rect', { x: -104, y: -300, width: 208, height: 70, rx: 18, fill: P.o.top }, P.body); el('rect', { x: -104, y: -300, width: 208, height: 14, fill: P.o.trim || '#fff' }, P.body); },
  belt: P => { el('rect', { x: -104, y: -300, width: 208, height: 30, fill: '#3a2a22' }, P.body); el('rect', { x: -18, y: -302, width: 36, height: 34, rx: 5, fill: '#e0b03a' }, P.body); },
  veil: P => { el('path', { d: 'M-118,-640 Q-128,-786 0,-792 Q128,-786 118,-640 L132,-360 Q100,-350 96,-420 L104,-640 Q96,-744 0,-748 Q-96,-744 -104,-640 L-96,-420 Q-100,-350 -132,-360Z', fill: P.o.top, opacity: .9, stroke: P.o.trim, 'stroke-width': 5 }, P.head); },
  safa: P => { el('path', { d: 'M-110,-690 Q-120,-800 0,-812 Q120,-800 110,-690 Q60,-722 0,-722 Q-60,-722 -110,-690Z', fill: '#d93a3a' }, P.head); el('path', { d: 'M-104,-704 Q0,-760 104,-704', fill: 'none', stroke: '#e0b03a', 'stroke-width': 8 }, P.head);
    el('path', { d: 'M30,-800 q40,-60 70,-10 q-30,0 -40,40z', fill: '#d93a3a' }, P.head); el('circle', { cx: 0, cy: -748, r: 12, fill: '#e0b03a' }, P.head); },
  tilak: P => { el('path', { d: 'M0,-742 v34', stroke: '#d93a3a', 'stroke-width': 9, 'stroke-linecap': 'round' }, P.face || P.head); },
  bindi: P => { el('circle', { cx: 0, cy: -712, r: 8, fill: '#d93a3a' }, P.face || P.head); },
  moustache: P => { el('path', { d: 'M-34,-612 Q0,-628 34,-612 Q16,-604 0,-610 Q-16,-604 -34,-612Z', fill: P.o.hair }, P.face || P.head); },
  beard: P => { (P.face || P.head).insertBefore(el('path', { d: 'M-92,-640 Q-96,-560 0,-548 Q96,-560 92,-640 Q70,-590 0,-588 Q-70,-590 -92,-640Z', fill: P.o.hair, opacity: .92 }, null), P.cheekL); },
  bun: P => { el('circle', { cx: 10, cy: -790, r: 38, fill: P.o.hair }, P.head); },
  pony: P => { P.root.insertBefore(el('path', { d: 'M40,-740 Q150,-700 128,-540 Q118,-500 96,-520 Q112,-640 40,-690Z', fill: P.o.hair }, null), P.root.firstChild); },
  pigtails: P => { for (const s of [-1, 1]) { el('path', { d: `M${s * 96},-700 q${s * 50},10 ${s * 46},90 q${-s * 26},10 ${-s * 40},-20z`, fill: P.o.hair }, P.head); el('circle', { cx: s * 104, cy: -690, r: 11, fill: '#ff4f7b' }, P.head); } },
  schooltie: P => { el('path', { d: 'M-10,-538 h20 l8,120 l-18,22 l-18,-22z', fill: '#d93a3a' }, P.body); el('path', { d: 'M-12,-546 h24 l-4,10 h-16z', fill: '#a82a2a' }, P.body); },
  nightdots: P => { const r = rnd(4); for (let i = 0; i < 16; i++) el('circle', { cx: -86 + r() * 172, cy: -530 + r() * 250, r: 7, fill: '#fff', opacity: .55 }, P.body); },
  burqa: P => { el('path', { d: 'M-122,-640 Q-130,-800 0,-806 Q130,-800 122,-640 L134,-470 Q60,-440 0,-444 Q-60,-440 -134,-470Z M0,-752 a82,96 0 1 0 0.1,0Z', 'fill-rule': 'evenodd', fill: P.o.top }, P.head);
    el('path', { d: 'M-104,-552 Q0,-500 104,-552 L104,-300 L-104,-300Z', fill: P.o.top }, P.body); },
  raincoat: P => { const c = P.o.top; el('path', { d: 'M-110,-552 L110,-552 L128,-120 L-128,-120Z', fill: c, stroke: shade(c, .8), 'stroke-width': 4 }, P.body); el('path', { d: 'M0,-548 V-130', stroke: shade(c, .75), 'stroke-width': 5 }, P.body);
    for (const y of [-480, -400, -320, -240]) el('circle', { cx: 12, cy: y, r: 7, fill: shade(c, .6) }, P.body);
    el('path', { d: 'M-124,-600 Q-134,-790 0,-800 Q134,-790 124,-600 Q112,-560 96,-590 Q104,-740 0,-748 Q-104,-740 -96,-590 Q-112,-560 -124,-600Z', fill: c, stroke: shade(c, .8), 'stroke-width': 4 }, P.head); },
  jersey: P => { el('path', { d: 'M-104,-552 h40 l20,24 l-20,24 h-40z M104,-552 h-40 l-20,24 l20,24 h40z', fill: '#fff', opacity: .9 }, P.body);
    el('path', { d: 'M-104,-330 H104', stroke: '#fff', 'stroke-width': 10, opacity: .85 }, P.body);
    txt(P.body, 0, -380, '10', { 'text-anchor': 'middle', 'font-size': 110, fill: '#fff', stroke: shade(P.o.top, .6), 'stroke-width': 6, 'paint-order': 'stroke' }); },
  // looks for the new kinds of people: styled hair, stubble, sunglasses, eyeliner, lipstick, jhumkas, wavy hair,
  // torn clothes, messy hair, dirt, a gold chain, a towel on the shoulder, bare arms, a leather jacket
  quiff: P => { el('path', { d: 'M-88,-740 Q-66,-816 8,-810 Q80,-804 94,-746 Q62,-786 6,-782 Q-48,-780 -88,-740Z', fill: P.o.hair }, P.head); el('path', { d: 'M-30,-800 Q20,-818 60,-790', stroke: shade(P.o.hair, 1.8), 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', opacity: .5 }, P.head); },
  stubble: P => { (P.face || P.head).insertBefore(el('path', { d: 'M-92,-640 Q-96,-562 0,-552 Q96,-562 92,-640 Q70,-592 0,-590 Q-70,-592 -92,-640Z', fill: P.o.hair, opacity: .2 }, null), P.cheekL); },
  shades: P => { const f = P.face || P.head; for (const sx of [-38, 38]) { el('rect', { x: sx - 34, y: -682, width: 68, height: 46, rx: 16, fill: '#15151d' }, f); el('path', { d: `M${sx - 18},-670 l14,-6`, stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .5 }, f); } el('path', { d: 'M-6,-668 h12', stroke: '#15151d', 'stroke-width': 6 }, f); },
  lashes: P => { const f = P.face || P.head; for (const s of [-1, 1]) { const sx = s * 38; el('path', { d: `M${sx - 26 * s},-668 Q${sx},-690 ${sx + 28 * s},-670 l${10 * s},-8`, stroke: '#1a0f12', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, f); } },
  lipstick: P => { const lip = el('path', { d: 'M-25,-613 Q-12,-623 0,-616 Q12,-623 25,-613 Q0,-597 -25,-613Z', fill: '#c2185b' }, null); const f = P.mouth && P.mouth.parentNode ? P.mouth.parentNode : (P.face || P.head); if (P.mouth && P.mouth.parentNode === f) f.insertBefore(lip, P.mouth); else f.appendChild(lip); },
  jhumka: P => { const f = P.face || P.head; for (const s of [-1, 1]) { const g = el('g', { transform: `translate(${s * 104},-626)` }, f); el('circle', { cx: 0, cy: 0, r: 7, fill: '#e0b03a' }, g); el('path', { d: 'M-13,26 Q0,4 13,26Z', fill: '#e0b03a' }, g); el('line', { x1: 0, y1: 6, x2: 0, y2: 14, stroke: '#e0b03a', 'stroke-width': 3 }, g); for (const dx of [-10, 0, 10]) el('circle', { cx: dx, cy: 32, r: 3.5, fill: '#f6e3a1' }, g); } },
  waves: P => { if (!P.o.long) return; for (const s of [-1, 1]) el('path', { d: `M${s * 96},-700 Q${s * 118},-600 ${s * 98},-520 Q${s * 120},-470 ${s * 104},-430`, stroke: shade(P.o.hair, 1.9), 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', opacity: .45 }, P.head); },
  tattered: P => { const t = P.o.top; el('rect', { x: -78, y: -478, width: 48, height: 42, rx: 4, fill: shade(t, .72), stroke: shade(t, .5), 'stroke-width': 3, 'stroke-dasharray': '6 5' }, P.body); el('rect', { x: 36, y: -372, width: 44, height: 38, rx: 4, fill: shade(t, 1.18), stroke: shade(t, .55), 'stroke-width': 3, 'stroke-dasharray': '6 5' }, P.body);
    el('path', { d: 'M-104,-276 l20,22 l18,-20 l20,24 l16,-22 l22,22 l18,-24 l22,22 l18,-20 l18,20 V-290 H-104Z', fill: shade(t, .7) }, P.body);
    for (const leg of [P.legL, P.legR]) if (leg) el('ellipse', { cx: leg === P.legL ? -48 : 48, cy: -140, rx: 16, ry: 10, fill: P.o.skin, stroke: shade(P.o.jeans, .6), 'stroke-width': 3 }, leg); },
  messy: P => { el('path', { d: 'M-92,-724 l-18,-40 l34,16 l-2,-48 l28,36 l14,-50 l18,46 l26,-38 l2,48 l32,-26 l-10,44 l26,-6 l-22,30Z', fill: P.o.hair }, P.head); },
  dirt: P => { const f = P.face || P.head; el('ellipse', { cx: -62, cy: -612, rx: 16, ry: 9, fill: '#5a3d2b', opacity: .28 }, f); el('ellipse', { cx: 54, cy: -700, rx: 12, ry: 7, fill: '#5a3d2b', opacity: .22 }, f); el('ellipse', { cx: 30, cy: -430, rx: 22, ry: 12, fill: '#3a2a1e', opacity: .25 }, P.body); el('ellipse', { cx: -50, cy: -330, rx: 18, ry: 10, fill: '#3a2a1e', opacity: .22 }, P.body); },
  chain: P => { el('path', { d: 'M-46,-550 Q0,-470 46,-550', stroke: '#e0b03a', 'stroke-width': 7, fill: 'none' }, P.body); el('circle', { cx: 0, cy: -498, r: 11, fill: '#f2c14e', stroke: '#b8862a', 'stroke-width': 3 }, P.body); },
  gamchha: P => { const g = el('g', {}, P.body); el('path', { d: 'M40,-560 Q88,-566 104,-540 L96,-360 L62,-366 L70,-530 Q56,-540 40,-548Z', fill: '#d93a3a' }, g); for (const y of [-500, -460, -420, -390]) el('line', { x1: 66, y1: y, x2: 100, y2: y + 4, stroke: '#fff', 'stroke-width': 5, opacity: .85 }, g); },
  sleeveless: P => { for (const a of [P.armL, P.armR]) if (a && a.firstChild) a.firstChild.setAttribute('fill', P.o.skin); },
  leather: P => { const c = '#5a3726'; el('path', { d: 'M-108,-552 L-30,-552 L-18,-262 L-108,-262Z M108,-552 L30,-552 L18,-262 L108,-262Z', fill: c }, P.body); el('path', { d: 'M-30,-552 L-60,-500 L-34,-470 M30,-552 L60,-500 L34,-470', stroke: shade(c, .7), 'stroke-width': 5, fill: 'none' }, P.body); for (const a of [P.armL, P.armR]) if (a && a.firstChild) a.firstChild.setAttribute('fill', shade(c, .92)); },
  bald: P => { const hair = P.head.children[4]; if (hair) hair.setAttribute('d', 'M-100,-668 Q-104,-700 -86,-716 Q-92,-690 -100,-668Z M100,-668 Q104,-700 86,-716 Q92,-690 100,-668Z'); },
};
const TINT = { evening: ['#ff9a4d', .1], night: ['#1b2a6b', .42], rain: ['#4d6080', .2], storm: ['#2c3550', .38], snow: ['#cfe0f5', .12], fog: ['#dfe6ee', .1], dream: ['#ffd9f0', .16] };
// how a lasting feeling ("Riya is angry") shows on the face
const FEEL = { heartbroken: { sad: 1, smile: -.55, tears: .8, lookY: 5, lids: .78 }, relieved: { smile: .7, lids: .75, blush: .2 }, determined: { smile: .12, sad: -.5, brow: -2 }, happy: { smile: .85, blush: .2 }, sad: { smile: -.35, sad: .8, lookY: 4 }, angry: { smile: -.45, sad: -.9, brow: -2 }, shy: { smile: .45, blush: 1, lookY: 4 }, surprised: { brow: 11, smile: 0, gasp: 1 },
  scared: { brow: 9, sad: .5, smile: -.3, shiver: 1, gasp: .7 }, crying: { sad: 1, smile: -.5, tears: 1, lookY: 3 }, laughing: { smile: 1, laugh: 1 }, sleepy: { lids: .38, smile: 0 }, bored: { lids: .6, smile: -.12, lookY: 2 },
  proud: { smile: .6, tilt: -3, brow: 3 }, nervous: { smile: .05, brow: 4, dart: 1 }, love: { smile: .8, blush: .9 },
  jealous: { smile: -.3, sad: -.6, brow: -1, side: 1, lids: .72 }, disgusted: { smile: -.6, sad: -.7, brow: -2, tilt: -4 }, confused: { tilt: 8, brow: 7, smile: .05 }, hurt: { sad: .9, smile: -.45, lookY: 3, lids: .8 },
  excited: { smile: 1, brow: 9, bounce: 1, blush: .5 }, guilty: { sad: .6, lookY: 7, smile: -.12, lids: .8 }, sick: { lids: .55, sad: .45, smile: -.2, sway: 1 } };
const NUM = ['near', 'lookX', 'lookY', 'smile', 'brow', 'sad', 'blush', 'tilt', 'laugh', 'lids', 'gasp', 'tears', 'shiver', 'dart', 'sit', 'kneel', 'sleep', 'dance', 'side', 'bounce', 'sway', 'pair', 'phone', 'back'];
// how far the body comes down, in the rig's units: a seat is about half as high as a leg is long, so sitting folds the legs
// and the body comes down a long way (SIT0 is the old, shallow drop that the ride heights were measured with)
const UNDER = ['underwater', 'aquarium'];
const NEAR = ['hug', 'kiss', 'lean', 'wipe', 'pat', 'highfive', 'feed', 'give', 'handshake', 'carry', 'runto', 'feet'];
const SIT = 150, SIT0 = 64, KNEEL = 147, SEATK = .64;

let FILM = null, SC = [], CAPS = [];
function openMouth(P, o) { const h = 6 + 40 * o; P.mouth.setAttribute('d', `M-24,-611 Q0,-616 24,-611 Q0,${-611 + h} -24,-611 Z`); P.mouth.setAttribute('fill', '#5b1d26'); }
// a place made from the owner's own picture
function picPlace(g, url) { el('image', { href: url, x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'xMidYMid slice' }, g);
  el('rect', { x: 0, y: FLOOR + 60, width: W, height: H - FLOOR - 60, fill: grad(['#00000000', '#00000055']) }, g); return { people: el('g', {}, g) }; }
// what a person sits on: drawn behind them, on the floor
function drawSeat(g0, kind) {
  const wood = '#8a5a3c', dark = '#5a3d2b', g = el('g', { transform: `scale(1,${SEATK})` }, g0);   // drawn tall, pressed to a real seat height
  if (kind === 'armchair') { el('rect', { x: -175, y: -540, width: 350, height: 470, rx: 60, fill: '#3f7f8f' }, g); for (const s of [-1, 1]) el('rect', { x: s * 190 - (s > 0 ? 70 : 0), y: -350, width: 70, height: 330, rx: 30, fill: '#4a93a5' }, g);
    el('rect', { x: -150, y: -250, width: 300, height: 190, rx: 30, fill: '#57a6b8' }, g); for (const s of [-1, 1]) el('rect', { x: s * 150 - 10, y: -40, width: 20, height: 40, fill: dark }, g); }
  else if (kind === 'bench') { for (let i = 0; i < 3; i++) el('rect', { x: -250, y: -470 + i * 62, width: 500, height: 44, rx: 12, fill: i % 2 ? '#a87a50' : '#b98a5e' }, g); el('rect', { x: -262, y: -236, width: 524, height: 34, rx: 12, fill: '#a87a50' }, g);
    for (const s of [-1, 1]) el('rect', { x: s * 226 - 10, y: -470, width: 20, height: 470, fill: '#23262f' }, g); }
  else if (kind === 'sofa') { el('rect', { x: -300, y: -540, width: 600, height: 470, rx: 60, fill: '#8e3b52' }, g); for (const s of [-1, 1]) el('rect', { x: s * 300 - (s > 0 ? 80 : 0), y: -360, width: 80, height: 340, rx: 34, fill: '#a3465f' }, g);
    for (const x of [-220, 0]) el('rect', { x, y: -260, width: 220, height: 200, rx: 30, fill: '#b85570' }, g); for (const s of [-1, 1]) el('rect', { x: s * 260 - 10, y: -40, width: 20, height: 40, fill: dark }, g); }
  else if (kind === 'bed') { el('rect', { x: -330, y: -520, width: 60, height: 520, rx: 18, fill: wood }, g); el('rect', { x: -330, y: -236, width: 700, height: 150, rx: 26, fill: '#f3ead8' }, g); el('rect', { x: -330, y: -110, width: 700, height: 60, rx: 14, fill: wood }, g);
    el('rect', { x: -260, y: -300, width: 170, height: 80, rx: 36, fill: '#fff' }, g); el('path', { d: 'M-60,-236 Q160,-250 370,-236 L370,-150 Q160,-140 -60,-150Z', fill: '#9cc3e6' }, g); for (const s of [-1, 1]) el('rect', { x: s > 0 ? 340 : -320, y: -50, width: 22, height: 50, fill: dark }, g); }
  else if (kind === 'steps') { for (let i = 0; i < 3; i++) el('rect', { x: -320 + i * 0, y: -236 + i * 79, width: 640, height: 79, fill: ['#c9c2b5', '#b8b0a2', '#a69e90'][i], stroke: '#8a8276', 'stroke-width': 3 }, g); }
  else if (kind === 'wall') { el('rect', { x: -340, y: -236, width: 680, height: 236, fill: '#c98a5e' }, g); el('rect', { x: -350, y: -252, width: 700, height: 26, rx: 6, fill: '#e0b48a' }, g);
    for (let r = 0; r < 4; r++) for (let x = -340 + (r % 2) * 40; x < 340; x += 80) el('rect', { x, y: -226 + r * 56, width: 78, height: 54, fill: 'none', stroke: '#a86d47', 'stroke-width': 3 }, g); }
  else if (kind === 'charpai') { el('rect', { x: -300, y: -240, width: 600, height: 34, rx: 8, fill: wood }, g); for (let x = -280; x < 290; x += 28) el('line', { x1: x, y1: -238, x2: x + 22, y2: -208, stroke: '#e8d6a8', 'stroke-width': 5 }, g);
    for (const s of [-1, 1]) el('rect', { x: s * 290 - 11, y: -240, width: 22, height: 240, rx: 6, fill: dark }, g); }
  else if (kind === 'rock') { el('path', { d: 'M-230,0 Q-260,-160 -150,-230 Q-20,-262 120,-236 Q250,-200 240,0Z', fill: '#8d8f94' }, g); el('path', { d: 'M-150,-200 Q-40,-232 90,-210', stroke: '#b7b9bd', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round' }, g); }
  else if (kind === 'stool') { el('ellipse', { cx: 0, cy: -212, rx: 124, ry: 26, fill: wood }, g); el('ellipse', { cx: 0, cy: -220, rx: 124, ry: 24, fill: '#a87a50' }, g); for (const s of [-1, 1]) el('path', { d: `M${s * 86},-200 L${s * 112},0`, stroke: dark, 'stroke-width': 18, 'stroke-linecap': 'round' }, g); }
  else { el('rect', { x: -132, y: -530, width: 264, height: 330, rx: 26, fill: wood }, g); el('rect', { x: -104, y: -500, width: 208, height: 250, rx: 16, fill: '#a87a50' }, g); el('rect', { x: -142, y: -236, width: 284, height: 36, rx: 12, fill: dark }, g);
    for (const s of [-1, 1]) el('rect', { x: s * 122 - 9, y: -200, width: 18, height: 200, fill: dark }, g); }
}

const ANIMAL = { dog: 2.3, cat: 2.2, parrot: 2.2, cow: 1, horse: 1, elephant: 1, camel: 1, monkey: 1, peacock: 1, goat: 1, sheep: 1, lion: 1, tiger: 1, rabbit: 1.2, duck: 1.2, hen: 1.2, deer: 1, donkey: 1, pig: 1.1, bear: 1.1, giraffe: 1, zebra: 1, crocodile: 1, snake: 1.2, owl: 1.3, crow: 1.4, pigeon: 1.3, squirrel: 1.4, turtle: 1.3, frog: 1.5, mouse: 1.6 };
// ---- what people do with themselves when the story asks nothing of them: a way of standing, and now and then a small gesture of their own
// stances: [armL, elbowL, armR, elbowR]
const STANCE = { beg: [8, 0, -26, -78], cross: [15, -105, -15, 105], hips: [40, -67, -40, 67], fold: [-27, 0, 27, 0], attention: [3, 0, -3, 0], clasp: [-6, -62, 6, 62] };
// gestures, written for the right arm (sg = 1) and mirrored for the left (sg = -1); w rises and falls over the gesture
const GEST = {
  hair: (o, w, A, E, sg) => { o[A] = lerp(o[A], -120 * sg, w); o[E] = -97 * sg * w; o.head += 4 * sg * w; o.smile = Math.max(o.smile, .45 * w); },
  glasses: (o, w, A, E, sg) => { o[A] = lerp(o[A], -140 * sg, w); o[E] = -100 * sg * w; o.lookY = 3 * w; },
  scratch: (o, w, A, E, sg, t) => { o[A] = lerp(o[A], -150 * sg, w); o[E] = (-70 + 12 * Math.sin(t * 22)) * sg * w; o.brow = 3 * w; },
  shade: (o, w, A, E, sg) => { o[A] = lerp(o[A], -140 * sg, w); o[E] = -88 * sg * w; o.lookY = -3 * w; o.lookX = 6 * sg * w; },
  look: (o, w, A, E, sg, t, p) => { const s2 = Math.sin(t * 1.2 + p.off * 5); o.lookX = lerp(o.lookX, 7 * s2, w); o.turn = lerp(o.turn || 0, .8 * s2, w); },
  weight: (o, w, A, E, sg, t) => { o.lean = (o.lean || 0) + 3 * Math.sin(t * .9) * w; },
  stretch: (o, w) => { o.armL = lerp(o.armL, 160, w); o.armR = lerp(o.armR, -160, w); o.lids = Math.min(o.lids || 1, 1 - .5 * w); },
  bounce: (o, w, A, E, sg, t, p) => { o.y -= Math.abs(Math.sin(t * 6)) * 12 * w * p.s; o.lean = (o.lean || 0) + Math.sin(t * 3) * 4 * w; o.smile = Math.max(o.smile, .6 * w); },
  nod: (o, w, A, E, sg, t) => { o.head += Math.sin(t * 5) * 3 * w; o.headY = 3 * w * Math.abs(Math.sin(t * 5)); o.smile = Math.max(o.smile, .4 * w); },
  sway: (o, w, A, E, sg, t) => { o.head += Math.sin(t * 3) * 4 * w; o.lean = (o.lean || 0) + Math.sin(t * 1.5) * 3 * w; o.smile = Math.max(o.smile, .6 * w); },
  smile: (o, w) => { o.smile = Math.max(o.smile, .75 * w); o.blush = Math.max(o.blush || 0, .3 * w); },
};
// a person's habits, from who they are: kids fidget, grandparents nod, long hair gets tucked, glasses get pushed up, a villain keeps his arms crossed
function habitsOf(kind, look) { kind = kind || {}; look = look || {}; const r = kind.role, st = { villain: 'cross', blazer: 'cross', king: 'hips', queen: 'clasp', princess: 'clasp', sadhu: 'fold', pandit: 'fold', uniform: 'attention', army: 'attention', chef: 'clasp', shopkeeper: 'clasp', waiter: 'clasp', coat: 'clasp', hero: 'cross', goon: 'cross', rich: 'hips', gym: 'hips', model: 'hips', beggar: 'beg', labourer: 'clasp' }[r] || null;
  let g = kind.kid ? ['bounce', 'look', 'stretch', 'bounce', 'smile'] : kind.grand ? ['nod', 'look', 'smile'] : kind.elder ? ['look', 'nod', 'weight'] : kind.female ? (look.long ? ['look', 'hair', 'weight', 'smile'] : ['look', 'smile', 'weight']) : ['look', 'scratch', 'weight'];
  if (r === 'farmer') g = ['shade', 'look', 'nod']; if (r === 'singer') g = ['sway', 'look', 'smile']; if (st === 'attention') g = ['look']; if (st === 'cross') g = ['look', 'weight'];
  if (look.glasses && !kind.kid) g = g.concat('glasses'); return { stance: st, gestures: g }; }
// things that are not doing anything still have a small life: flowers sway, a flag waves, a chai cup steams, an animal breathes
const IDLE = { flower: 'sway', bouquet: 'sway', plant: 'sway', gajra: 'sway', kite: 'flutter', flag: 'wave', placard: 'sway', handfan: 'fan', parrot: 'bob', cat: 'breathe', cow: 'breathe', horse: 'breathe', cooker: 'steam', plate: 'steam', teddy: 'bob', doll: 'bob', ball: 'bob', balloons: 'bob' };
function idleThing(th, key, t, off) { const k = IDLE[key]; if (!k || !th.ig) return; const ig = th.ig;
  if (k === 'sway') ig.setAttribute('transform', `rotate(${(3 * Math.sin(t * 1.6 + off)).toFixed(2)} 0 -10)`);
  else if (k === 'flutter') ig.setAttribute('transform', `rotate(${(7 * Math.sin(t * 3.2 + off)).toFixed(2)} 0 0)`);
  else if (k === 'wave') ig.setAttribute('transform', `skewY(${(4 * Math.sin(t * 4 + off)).toFixed(2)})`);
  else if (k === 'fan') ig.setAttribute('transform', `rotate(${(12 * Math.sin(t * 9)).toFixed(2)} 0 0)`);
  else if (k === 'bob') ig.setAttribute('transform', `translate(0,${(-4 * Math.abs(Math.sin(t * 2.2 + off))).toFixed(2)})`);
  else if (k === 'breathe') ig.setAttribute('transform', `translate(0,0) scale(1,${(1 + .015 * Math.sin(t * 2 + off)).toFixed(4)})`);
  else if (k === 'steam') { if (!th.wisps) { th.wisps = [0, 1].map(() => el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .7 }, ig)); }
    th.wisps.forEach((e, i) => { const ph = t * 1.4 + i * 2, u = (t * .5 + i * .5) % 1; e.setAttribute('d', `M${-12 + i * 24},-60 q${8 * Math.sin(ph)},-14 0,-28 q${-8 * Math.sin(ph)},-14 0,-28`); e.setAttribute('opacity', (.7 * (1 - u)).toFixed(2)); e.setAttribute('transform', `translate(0,${(-u * 30).toFixed(1)})`); }); } }
const mkPerson = (g, look) => person(g, look);
const wearOn = (P, w) => { if (WEAR[w]) WEAR[w](P); };
const tickOf = T => T.tick;
const makeThing = (T, g) => T.make(g);
function animalRig(parent, look) { const g = el('g', { filter: 'url(#sh)' }, parent), P = { root: g, o: look }, T = Story.things[look.animal] || Story.things.dog;
  P.inner = el('g', {}, g); P.anim = { T, o: makeThing(T, P.inner) || {} }; P.anim.o.g = P.inner; P.k = (ANIMAL[look.animal] || 2) * (T.scale || 1);
  for (const n of ['legL', 'legR', 'armL', 'armR', 'body', 'head', 'eyes', 'cheekL', 'cheekR']) P[n] = el('g', {}, g);
  P.browL = el('path', {}, P.head); P.browR = el('path', {}, P.head); P.mouth = el('path', {}, P.head); return P; }
function buildScene(sc) {
  const g = el('g', { style: 'display:none' }, LY.scenes), world = el('g', {}, g);
  const mood = sc.mood || [], PL = Story.places[sc.set] || Story.places.room, R = sc.pic ? picPlace(world, sc.pic) : PL.build(world, mood);
  const n = sc.here.length, Ls = sc.lines, dirs = sc.dirs || [];
  const xs = (SHORT ? [[960], [838, 1082], [710, 960, 1210], [640, 853, 1067, 1280], [600, 780, 960, 1140, 1320], [585, 735, 885, 1035, 1185, 1335], [570, 695, 820, 960, 1100, 1225, 1350]]
    : [[960], [650, 1270], [470, 960, 1450], [380, 770, 1150, 1540], [330, 645, 960, 1275, 1590], [280, 552, 824, 1096, 1368, 1640], [250, 487, 724, 960, 1196, 1433, 1670]])[Math.max(0, n - 1)] || [];
  // people walking past in the background of a busy place
  const crowd = [];
  if (mood.includes('crowd')) { const cg = el('g', { opacity: .92 }, null); world.insertBefore(cg, R.people); const r = rnd(sc.i * 7 + 3), L = Story.LOOKS;
    for (let i = 0; i < 6; i++) { const lk = Object.assign({ tote: false }, (i % 2 ? L.f : L.m)[Math.floor(r() * 6)]), P = mkPerson(cg, lk); (lk.wear || []).forEach(w => wearOn(P, w));
      crowd.push({ P, x0: r() * (W + 500), sp: (70 + r() * 70) * (i % 2 ? -1 : 1), y: 906 + (i % 3) * 14, off: r() * 6 }); } }
  const seatG = el('g', {}, null); world.insertBefore(seatG, R.people);
  const propG = el('g', {}, null);
  const sBase = n > 5 ? .4 : n > 4 ? .46 : n > 3 ? .5 : .56, sShort = n > 5 ? .34 : n > 3 ? .42 : n > 2 ? .48 : .54;
  const ppl = sc.here.map((name, j) => { const d = FILM.people[name], look = (sc.looks && sc.looks[name]) || d.look, P = look.animal ? animalRig(R.people, look) : mkPerson(R.people, look);
    if (!look.animal) (look.wear || (look.x ? [look.x] : [])).forEach(w => wearOn(P, w));
    const p = { habit: habitsOf(d.kind, look), name, P, x: xs[j], s: (SHORT ? sShort : sBase) * (look.baby ? .55 : look.small ? .79 : 1), animal: !!look.animal, off: j * .73 + sc.i * .31, kid: !!look.small, things: {}, mine: dirs.filter(q => q.who === name) };
    p.from = p.x + (j === 0 && n > 1 ? -1 : 1) * (SHORT ? 640 : 1020);
    // seated legs and kneeling legs: shown in place of the standing legs
    const legs = (yTop, yFoot, shin) => { const lg = el('g', { opacity: 0 }, null); P.root.insertBefore(lg, P.armL);
      for (const s of [-1, 1]) { if (shin) { el('rect', { x: s * 48 - 28, y: -236, width: 56, height: 236 - yFoot - 10, rx: 20, fill: look.jeans }, lg); el('ellipse', { cx: s * 52, cy: -yFoot - 8, rx: 44, ry: 19, fill: look.shoe }, lg); }
        el('rect', { x: s * 48 - 32, y: yTop, width: 64, height: shin ? 74 : -yFoot - yTop, rx: 26, fill: shin ? shade(look.jeans, .9) : look.jeans }, lg); } return lg; };
    // seated, seen from the front: the thighs come towards us (a lap), the knees are up at the seat and the shins go down to the floor
    const sitting = () => { const lg = el('g', { opacity: 0 }, null); P.root.insertBefore(lg, P.armL);
      for (const s of [-1, 1]) { el('rect', { x: s * 50 - 28, y: -286, width: 56, height: 286 - SIT - 6, rx: 22, fill: look.jeans }, lg); el('ellipse', { cx: s * 54, cy: -SIT - 8, rx: 44, ry: 19, fill: look.shoe }, lg); }
      for (const s of [-1, 1]) el('rect', { x: s * 50 - 34, y: -306, width: 68, height: 52, rx: 26, fill: shade(look.jeans, .88) }, lg); return lg; };
    p.sitLegs = look.animal ? el('g', {}, null) : sitting(); p.kneelLegs = look.animal ? el('g', {}, null) : legs(-290, KNEEL, false);
    // water round the body while swimming, in front of the legs
    p.water = el('g', { opacity: 0 }, null); { let d = 'M-2400,10'; for (let x = -2400; x < 2400; x += 200) d += ` Q${x + 50},-14 ${x + 100},10 T${x + 200},10`; el('path', { d: d + ' V420 H-2400Z', fill: '#4fa3dc', opacity: .82 }, p.water); el('path', { d, stroke: '#e6f6ff', 'stroke-width': 9, fill: 'none', opacity: .8 }, p.water); el('ellipse', { cx: 0, cy: 12, rx: 170, ry: 22, fill: 'none', stroke: '#e6f6ff', 'stroke-width': 6, opacity: .7 }, p.water); }
    // a seat for every kind they sit on in this scene: the one the story names, or the place's own
    p.seats = {}; [sc.seat, ...p.mine.filter(q => q.type === 'pose' && q.pose === 'sit' && q.seat).map(q => q.seat)].forEach(k2 => { if (!p.seats[k2]) { p.seats[k2] = el('g', { opacity: 0 }, seatG); drawSeat(p.seats[k2], k2); } });
    p.seatAt = j2 => { let k2 = sc.seat; p.mine.forEach(q => { if (q.type === 'pose' && q.pose === 'sit' && q.at <= j2) k2 = q.seat || sc.seat; }); return k2; };
    p.tears = [-1, 1].map(s => el('path', { d: 'M0,0 q7,12 0,18 q-7,-6 0,-18z', fill: '#8fd0ff', opacity: 0 }, P.face || P.head));
    // out in the rain with no umbrella: soaked, water dripping off the hair, shoulders and clothes, splashes at the feet
    // ...except whoever keeps a stall or shop: they stand under its roof
    if ((mood.includes('rain') || mood.includes('storm')) && !INDOOR_SETS.has(sc.set) && !look.animal && !/shop|vendor|chai|seller|stall|guard|watchman/i.test(String((d.kind || {}).role || ''))) { p.drips = el('g', { style: 'display:none' }, P.root);
      el('path', { d: 'M-62,-772 q30,-22 64,-14', stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none', opacity: .35 }, p.drips);
      el('path', { d: 'M18,-790 q26,-6 46,10', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none', opacity: .3 }, p.drips);
      p.dripA = [[-104, -700, 110], [100, -706, 100], [-60, -760, 70], [56, -770, 80], [-124, -470, 150], [122, -476, 140], [-80, -300, 170], [78, -296, 160], [0, -548, 80], [-30, -380, 120], [34, -330, 130]].map(([x, y, len], i) => ({ e: el('path', { d: 'M0,0 q15,22 0,36 q-15,-14 0,-36z', fill: '#e4f5ff', stroke: '#4f86c0', 'stroke-width': 3, opacity: 0 }, p.drips), x, y, len, ph: i * .29 }));
      // little crowns where the rain hits the head
      p.hits = [[-50, -790], [30, -800], [70, -770]].map(([x, y]) => ({ e: el('path', { d: 'M-14,0 l-8,-14 M0,-2 l0,-18 M14,0 l8,-14', stroke: '#e4f5ff', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none', opacity: 0 }, p.drips), x, y }));
      p.splash = [-58, 58].map(x => el('ellipse', { cx: x, cy: 0, rx: 10, ry: 4, fill: 'none', stroke: '#dff1ff', 'stroke-width': 4, opacity: 0 }, p.drips)); }
    // "runs to Kabir" while already here is not a new entrance: it is a run up to him (acted below as 'runto')
    { let inside = !p.mine.some(q => q.type === 'move' && q.move === 'in'); p.mine.filter(q => q.type === 'move').sort((a, b) => a.at - b.at).forEach(q => {
        if (q.move === 'in' && inside && q.to) { q.type = 'act'; q.act = 'runto'; } else if (q.move === 'in') inside = true; else if (q.move === 'out') inside = false; }); }
    // the moments this person walks in or out
    p.moves = p.mine.filter(q => q.type === 'move').sort((a, b) => a.at - b.at).map(q => { const L = Ls[q.at], first = !Ls.slice(0, q.at).some(x => !x.beat);
      const t0 = q.auto ? (first ? sc.s0 + .2 : L.a - .15) : L.a, dur = q.run ? (q.to ? 1.25 : .95) : 1.35; return { in: q.move === 'in', at: q.at, t0, t1: t0 + dur, run: !!q.run }; });
    if (p.mine.some(q => q.type === 'move' && q.together)) p.from = p.x - (SHORT ? 640 : 1020);
    // someone whose first doing in a scene is riding comes in on it (rides in), unless the scene opens with them already riding
    if (!p.moves.length) { const by2 = (a, b) => a.at - b.at, rd = p.mine.filter(q => q.type === 'hold' && q.ride).sort(by2)[0], first = p.mine.filter(q => !q.carried && !q.texting).sort(by2)[0];
      if (rd && rd === first && rd.at > 0 && Ls[rd.at]) p.moves.push({ in: true, at: rd.at, t0: Ls[rd.at].a, t1: Ls[rd.at].a + 1.6, run: false }); }
    p.startsHere = !(p.moves[0] && p.moves[0].in);
    // on the other end of a call and nothing else here: seen only in their half of the split screen, never standing in this place
    p.remote = !p.animal && p.mine.some(q => q.type === 'phone' && q.on) && p.mine.every(q => q.type === 'phone' || q.type === 'mood' || q.type === 'face' || (q.type === 'hold' && (q.prop === 'phone' || q.prop === 'nothing')) || (q.type === 'act' && !q.to && ['laugh', 'nod', 'shake', 'think', 'cry', 'clap', 'cheer', 'facepalm', 'shrug', 'blowkiss'].includes(q.act))) && !dirs.some(q => q.to === name && q.type !== 'phone');   // reacting on the call (a laugh, a nod) still happens at the other end
    p.hereAt = j2 => { let on = p.startsHere; for (const m of p.moves) { if (m.in && m.at <= j2) on = true; if (!m.in && m.at < j2) on = false; } return on; };
    // things: one in the hand, any number worn or standing beside
    const kindOf = pr => { const T = pr && Story.things[pr]; return !T ? 'hand' : T.wear ? 'wear' : T.ground ? 'ground' : 'hand'; };
    p.mine.filter(q => q.type === 'hold' && q.prop && q.prop !== 'nothing' && (Story.things[q.prop] || q.pic) && !p.things[q.prop]).forEach(q => { const T = Story.things[q.prop] || {};
      const tg = el('g', { style: 'display:none' }, T.wear === 'face' ? (P.face || P.head) : T.wear === 'head' ? P.head : T.wear ? P.body : propG);
      // the owner's own picture: about a forearm tall in the hand, about waist high when it stands on the ground
      if (q.pic) { const sz = T.ground ? 520 : 170; el('image', { href: q.pic, x: -sz / 2, y: -sz, width: sz, height: sz, preserveAspectRatio: 'xMidYMax meet' }, tg); p.things[q.prop] = { g: tg, pic: true }; }
      else { const ig = el('g', {}, tg); p.things[q.prop] = Object.assign({ g: tg, ig }, makeThing(T, ig) || {}); } });
    p.handSideAt = j2 => { let h = null; p.mine.forEach(q => { if (q.type === 'hold' && q.at <= j2 && (q.prop === 'nothing' || kindOf(q.prop) === 'hand')) h = q.hand || null; }); return h; };
    p.handAt = j2 => { let cur = null; p.mine.forEach(q => { if (q.type === 'hold' && q.at <= j2 && (q.prop === 'nothing' || kindOf(q.prop) === 'hand')) cur = q.prop === 'nothing' ? null : q.prop; }); return cur; };
    // what they ride or drive at a moment (a vehicle or a horse)
    // inside a car: the car goes behind them, and they are cut off below the window, so only the head and shoulders show through it
    p.behind = seatG; p.front = propG; p.cut = el('clipPath', { id: 'cut' + (_gid++) }, defs); p.cutR = el('rect', { x: -4000, y: -4000, width: 8000, height: 4000 }, p.cut);
    p.rideAt = j2 => { let on = null; p.mine.forEach(q => { if (q.at > j2) return; if (q.type === 'hold' && q.ride) on = q.prop; if (q.type === 'drop' && q.prop === on) on = null; }); return on; };
    // a ride they got off stays parked just behind where they got off, for the rest of the scene
    p.parkAt = {}; p.mine.filter(q => q.type === 'drop' && Story.RIDE[q.prop] && p.mine.some(r => r.type === 'hold' && r.ride && r.prop === q.prop && r.at <= q.at)).forEach(q => { p.parkAt[q.prop] = q.at; });
    p.extraAt = j2 => { const on = {}; p.mine.forEach(q => { if (q.at > j2) return; if (q.type === 'hold' && q.prop !== 'nothing' && kindOf(q.prop) !== 'hand') on[q.prop] = 1; if (q.type === 'drop') delete on[q.prop]; }); return on; };
    return p; });
  R.people.appendChild(propG); ppl.forEach(p => propG.appendChild(p.water));
  // travelling: while everyone in sight is riding, the world slides past behind them, like a road going by
  const goes = Ls.map((L, j) => { const here = ppl.filter(p => p.hereAt(j)), sp = here.map(p => { const rk = p.rideAt(j); return rk && rk !== 'jhoola' && Story.RIDE[rk] ? (SPEED[rk] || 820) : 0; });
    return here.length && sp.every(v => v > 0) ? Math.max(...sp) : mood.includes('travel') ? Math.max(560, ...sp) : 0; });
  let travel = null;
  if (goes.some(v => v > 0)) { const keep = new Set([R.people, seatG]), kids = [...world.childNodes].filter(c => !keep.has(c)), lane = el('g', {}, null), bg = el('g', {}, null);
    const still = kids.filter(c => c.getAttribute && c.getAttribute('data-sky') === 'wide');
    world.insertBefore(lane, world.firstChild); still.forEach(c => world.insertBefore(c, lane)); kids.filter(c => !still.includes(c)).forEach(c => bg.appendChild(c));
    const id = 'tv' + (_gid++); bg.setAttribute('id', id); lane.appendChild(bg);
    // no writing in the place: mirrored copies join without a seam; with writing, plain copies, so no word reads backwards
    const mirror = !bg.querySelector('text');
    if (mirror) { el('use', { href: '#' + id, transform: `translate(${2 * W},0) scale(-1,1)` }, lane); el('use', { href: '#' + id, transform: `translate(${2 * W},0)` }, lane); }
    else el('use', { href: '#' + id, transform: `translate(${W},0)` }, lane);
    const rush = el('g', { opacity: 0 }, world), rr = rnd(sc.i * 13 + 5), streaks = [];
    for (let i = 0; i < 12; i++) streaks.push({ e: el('rect', { x: 0, y: 0, width: 140 + rr() * 220, height: 4 + rr() * 3, rx: 3, fill: '#fff', opacity: .25 + rr() * .25 }, rush), x: rr() * (W + 600), y: 260 + rr() * 640, s: 1.3 + rr() * .8 });
    const starts = Ls.map((L, j) => j === 0 ? sc.s0 : L.a), ends = Ls.map((L, j) => j + 1 < Ls.length ? Ls[j + 1].a : 1e9);
    travel = { lane, rush, streaks, P: mirror ? 2 * W : W, at: t => { let d = 0; for (let j = 0; j < Ls.length; j++) if (goes[j]) { const a = starts[j], b = Math.min(ends[j], t); if (b > a) d += (b - a) * goes[j]; } return d; } }; }
  // a heart that cracks in two over someone who has just been left
  const breaks = dirs.filter(q => q.type === 'mood' && q.mood === 'heartbroken');
  const crack = el('g', { style: 'display:none' }, R.people), halfL = el('path', { d: 'M0,26 C-60,-20 -34,-74 0,-40 L-9,-20 L7,-4 L-6,12 Z', fill: '#ff4f7b', stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round' }, crack),
    halfR = el('path', { d: 'M0,-40 C34,-74 60,-20 0,26 L-6,12 L7,-4 L-9,-20 Z', fill: '#e8335f', stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round' }, crack);
  // a small sign of feeling that pops up over a head
  const emo = el('g', { style: 'display:none' }, R.people); el('circle', { r: 46, fill: '#fff', filter: 'url(#sh)' }, emo);
  const emoT = txt(emo, 0, 20, '', { 'text-anchor': 'middle', 'font-size': 58, fill: '#1c2033', 'font-weight': 900 }), emoH = el('path', { d: HEART, fill: '#ff4f7b', transform: 'translate(0,8) scale(.6)' }, emo);
  const light = mood.includes('night') ? 'night' : mood.includes('storm') ? 'storm' : mood.includes('rain') ? 'rain' : mood.includes('evening') ? 'evening' : mood.includes('snow') ? 'snow' : mood.includes('fog') ? 'fog' : mood.includes('dream') ? 'dream' : null;
  if (light) el('rect', { x: -200, y: -200, width: W + 400, height: H + 400, fill: TINT[light][0], opacity: TINT[light][1], style: 'mix-blend-mode:multiply' }, world);
  const by = {}; ppl.forEach(p => by[p.name] = p);
  const hero = by[FILM.hero] || ppl[0] || null;
  const Z = SHORT ? { wide: 1.86, med: 2.08, two: 1.95, close: 2.6, talk2: 1.98, talk: 2.4 } : { wide: 1.05, med: 1.36, two: 1.2, close: 1.62, talk2: 1.5, talk: 1.55 };
  const actsAt = j => dirs.filter(q => q.at === j && (q.type === 'act' || q.type === 'move' || q.type === 'pose'));
  // one camera shot for each line: the speaker's face for a spoken line, a slow change of view while the story is told,
  // and a shot wide enough to see the acting when a line is a stage direction
  let nar = 0, lastSpk = null, lastShot = null;
  const shots = Ls.map((L, j) => { const here = ppl.filter(p => p.hereAt(j)), mid = here.length ? here.reduce((a, p) => a + p.x, 0) / here.length : 960, arriving = ppl.some(p => p.moves.some(m => m.at === j));
    let s;
    if (L.card) s = lastShot || { z: Z.wide, fx: 960, fy: 560 };
    else if (L.beat) { const who = actsAt(j).map(q => by[q.who]).filter(Boolean), tos = actsAt(j).map(q => by[q.to]).filter(Boolean), grp = [...new Set(who.concat(tos))];
      const cx = grp.length ? grp.reduce((a, p) => a + p.x, 0) / grp.length : mid, wideOne = grp.length > 1 || arriving || here.length > 2;
      s = { z: wideOne ? Z.two : (Z.two + Z.med) / 2, fx: wideOne ? (arriving ? mid : cx) : lerp(mid, cx, .6), fy: 620 }; }
    else if (L.who && by[L.who]) { const p = by[L.who];
      s = here.length === 2 ? { z: Z.talk2, fx: lerp(mid, p.x, SHORT ? .3 : .5), fy: 652 } : { z: here.length === 1 ? Z.close : Z.talk, fx: lerp(mid, p.x, .8), fy: p.kid ? 730 : 652 }; }
    else { const c = j === 0 ? 0 : arriving ? 2 : 1 + (nar % 3); nar++;
      s = c === 0 ? { z: Z.wide, fx: SHORT ? mid : 960, fy: 560 } : c === 1 ? { z: Z.med, fx: hero && hero.hereAt(j) ? lerp(mid, hero.x, SHORT && here.length > 1 ? .3 : .72) : mid, fy: 640 } : c === 2 ? { z: Z.two, fx: mid, fy: 610 }
        : { z: here.length === 1 ? Z.close : Z.two * .94, fx: mid, fy: here.length === 1 ? 650 : 590 }; }
    const cam = dirs.find(q => q.type === 'cam' && q.at === j && q.shot !== 'slow' && q.shot !== 'split');
    if (cam) { const on = by[cam.to] || (L.who && by[L.who]) || hero;
      s = cam.shot === 'wide' ? { z: Z.wide, fx: SHORT ? mid : 960, fy: 560 } : cam.shot === 'two' ? { z: Z.two, fx: mid, fy: 610 } : { z: Z.close * 1.08, fx: on ? on.x : mid, fy: on && on.kid ? 730 : 650 }; }
    // a text message is read on the texter's phone: keep their face and the phone in view
    if (L.msg && L.who && by[L.who]) s = SHORT ? { z: Z.two, fx: mid, fy: 560 } : { z: Z.talk * .96, fx: by[L.who].x + 140, fy: 640 };
    lastShot = s; return s; });
  // who each person looks at, how they feel and how they hold themselves, on each line
  const states = Ls.map((L, j) => { const m = L.mood || {}, st = {};
    const spk = L.who && by[L.who] ? by[L.who] : null, here = ppl.filter(p => p.hereAt(j)), comer = ppl.find(p => p.moves.some(mv => mv.at === j && mv.in)) || null;
    ppl.forEach(p => { const me = spk === p, tells = !spk && !L.beat && p === hero;
      let pose = 'stand', feel = null, face = null, pairTo = null, phone = 0;
      p.mine.forEach(q => { if (q.at > j) return; if (q.type === 'pose') pose = q.pose; if (q.type === 'move' || (q.type === 'act' && q.act === 'runto')) pose = 'stand';   // to walk or run anywhere, they get up first
        if (q.type === 'mood') feel = q.mood === 'normal' ? null : q.mood; if (q.type === 'face') face = q.to;
        if (q.type === 'pair') pairTo = q.to; if (q.type === 'unpair') pairTo = null; if (q.type === 'phone') phone = q.on ? 1 : 0; if (q.type === 'pose' && q.pose !== 'stand' && q.pose !== 'sit') pairTo = null; });
      // a hug, a high five or a handshake brings both to their feet
      dirs.forEach(q => { if (q.at <= j && q.type === 'act' && (q.act === 'hug' || q.act === 'highfive' || q.act === 'handshake') && (q.who === p.name || q.to === p.name) && !p.mine.some(r => r.type === 'pose' && r.at > q.at && r.at <= j)) pose = 'stand'; });
      // the other half of a pair holds hands too
      ppl.forEach(o2 => o2.mine.forEach(q => { if (q.at > j || q.to !== p.name) return; if (q.type === 'pair') pairTo = o2.name; if (q.type === 'unpair' && pairTo === o2.name) pairTo = null; }));
      if (pairTo && (!by[pairTo] || !by[pairTo].hereAt(j))) pairTo = null;
      // close to someone: after a hug, a kiss, a run up to them…, the two stay close until one walks away, pushes, slaps or lets go
      // anchor: the one who stays where they are (the one run up to); none means they meet in the middle
      let nearTo = null, anchor = null;
      dirs.filter(q => q.at <= j).sort((a, b) => a.at - b.at).forEach(q => { const mine = q.who === p.name, theirs = q.to === p.name, other = mine ? q.to : theirs ? q.who : null;
        if (other && by[q.to] && by[q.who] && ((q.type === 'act' && NEAR.includes(q.act)) || (q.type === 'move' && q.move === 'in' && q.to) || (q.type === 'pose' && q.pose === 'kneel'))) {
          // the one run up to, or knelt before, stays where they are
          if (q.act === 'runto' || q.act === 'feet' || q.type === 'move' || q.type === 'pose') anchor = q.to; else if (nearTo !== other) anchor = null; nearTo = other; }
        if (q.type === 'move' && q.move === 'out' && (mine || q.who === nearTo)) { nearTo = null; anchor = null; }
        if (q.type === 'hold' && q.ride && (mine || q.who === nearTo)) { nearTo = null; anchor = null; }   // getting on a ride (or a swing) takes them away from whoever they stood beside
        if ((q.type === 'unpair' || (q.type === 'act' && (q.act === 'push' || q.act === 'slap'))) && (mine || theirs)) { nearTo = null; anchor = null; } });
      if (nearTo && (!by[nearTo] || !by[nearTo].hereAt(j))) { nearTo = null; anchor = null; }
      let target = null;
      if (me) target = (lastSpk && lastSpk !== p && here.includes(lastSpk) ? lastSpk : null) || (hero !== p && here.includes(hero) ? hero : null) || here.find(q => q !== p) || null;
      else if (spk) target = spk; else if (comer && comer !== p) target = comer; else if (!tells && here.includes(hero) && hero !== p) target = hero;
      const acting = actsAt(j).find(q => q.who === p.name && q.to && by[q.to]); if (acting) target = by[acting.to];
      const aimed = actsAt(j).find(q => q.to === p.name && by[q.who]); if (aimed && !me) target = by[aimed.who];
      let dir = target ? Math.sign(target.x - p.x) : (p === comer ? Math.sign(p.x - p.from) : 0);
      if (pairTo && !me && !spk) dir = Math.sign(by[pairTo].x - p.x) || dir;
      if (face && by[face]) dir = Math.sign(by[face].x - p.x) || dir; let away = face === 'away';
      const amt = me || tells ? 1 : (!spk ? .5 : .25), F = feel ? FEEL[feel] : null;
      const o = { dir, lookX: (away ? -(dir || 1) : dir) * 7, lookY: m.sad && amt > .4 ? 4 : 0,
        smile: .22 + amt * ((m.warm ? .4 : 0) + (m.excl ? .28 : 0) + (m.laugh ? .5 : 0) - (m.sad ? .55 : 0)) + (!me && spk && m.laugh ? .45 : 0) + (comer && comer !== p ? .2 : 0),
        brow: amt * ((m.excl ? 5 : 0) + (m.ask ? 8 : 0)) + (comer && comer !== p ? 5 : 0), sad: m.sad ? .7 * amt : 0, blush: m.warm ? .5 * amt : .1,
        tilt: (me && m.ask ? 5 * (dir || 1) : 0) + (away ? -(dir || 1) * 7 : 0), laugh: m.laugh ? (me ? 1 : .5) : 0, lids: 1, gasp: 0, tears: 0, shiver: 0, dart: 0,
        sit: pose === 'sit' ? 1 : 0, kneel: pose === 'kneel' ? 1 : 0, sleep: pose === 'sleep' || pose === 'fall' ? 1 : 0, dance: pose === 'dance' ? 1 : 0, me, feel, pose,
        side: 0, bounce: 0, sway: 0, pair: pairTo ? 1 : 0, back: away ? 1 : 0, pairTo, phone, psd: pairTo ? Math.sign(by[pairTo].x - p.x) || 1 : 0, near: nearTo ? 1 : 0, nearTo, anchor, nsd: nearTo ? Math.sign(by[nearTo].x - p.x) || 1 : 0 };
      if (F) { for (const f in F) o[f] = F[f]; if (m.laugh && me) { o.laugh = 1; o.smile = Math.max(o.smile, .8); } }
      if (pose === 'sleep') { o.lids = .06; o.smile = .15; }
      if (pose === 'fall') { o.gasp = 1; o.brow = 8; o.smile = 0; }
      if (L.msg && me) { o.lookY = 6; o.lookX = 0; }
      st[p.name] = o; });
    if (spk) lastSpk = spk; return st; });
  // the sign over a head: from the line's own feeling, or from a feeling that has just begun
  const signs = Ls.map((L, j) => { const m = L.mood || {}, who = L.who && by[L.who] ? by[L.who] : null;
    const fresh = dirs.find(q => q.at === j && q.type === 'mood' && by[q.who]), sym = { angry: '!!', surprised: '!', scared: '!', nervous: ';', love: 'heart', sleepy: 'zz', shy: 'heart', confused: '?', excited: '!', jealous: '!!', hurt: ';', sick: ';' };
    if (fresh && sym[fresh.mood]) return [by[fresh.who], sym[fresh.mood]];
    const th = dirs.find(q => q.at === j && q.type === 'act' && q.act === 'think' && by[q.who]); if (th) return [by[th.who], '...'];
    const sl = dirs.find(q => q.at === j && q.type === 'pose' && q.pose === 'sleep' && by[q.who]); if (sl) return [by[sl.who], 'zz'];
    const ks = dirs.find(q => q.at === j && q.type === 'act' && (q.act === 'kiss' || q.act === 'blowkiss') && by[q.who]); if (ks) return [by[ks.to] || by[ks.who], 'heart'];
    if (L.beat) return null;
    if (who) return m.laugh ? [who, 'ha!'] : m.ask ? [who, '?'] : m.excl ? [who, '!'] : m.warm ? [who, 'heart'] : null;
    return m.warm && hero && hero.hereAt(j) && !m.sad ? [hero, 'heart'] : null; });
  const slow = Ls.map((L, j) => !!L.beat && dirs.some(q => q.type === 'cam' && q.shot === 'slow' && q.at === j));
  const wid = 'w' + sc.i + '_' + (_gid++); world.setAttribute('id', wid); const wrapL = el('g', {}, g); wrapL.appendChild(world);
  const cpL = el('clipPath', { id: wid + 'L' }, defs), cpR = el('clipPath', { id: wid + 'R' }, defs); el('rect', { x: 0, y: 0, width: SW / 2 - 6, height: SH }, cpL); el('rect', { x: SW / 2 + 6, y: 0, width: SW / 2, height: SH }, cpR);
  const wrapR = el('g', { 'clip-path': `url(#${wid}R)`, style: 'display:none' }, g), twin = el('use', { href: '#' + wid }, wrapR), divide = el('rect', { x: SW / 2 - 6, y: 0, width: 12, height: SH, fill: '#fff', filter: 'url(#sh)', style: 'display:none' }, g);
  return { sc, g, world, R, ppl, by, shots, states, signs, emo, emoT, emoH, crowd, actsAt, slow, wrapL, wrapR, twin, divide, wid, goes, travel, breaks, crack, halfL, halfR };
}

function drawScene(S, t) {
  const sc = S.sc, Ls = sc.lines; if (S.R.update) S.R.update(t);
  S.crowd.forEach(c => { const span = W + 500, x = (((c.x0 + t * c.sp) % span) + span) % span - 250, st = Math.sin(t * 7 + c.off);
    pose(c.P, { x, y: c.y, scale: SHORT ? .36 : .4, liftL: Math.max(0, st) * 30, liftR: Math.max(0, -st) * 30, armL: 10 + st * 16, armR: -10 + st * 16, lookX: Math.sign(c.sp) * 7, smile: .2, blink: blinkAmt(t, c.off), breath: 0 }, 0); c.P.mouth.setAttribute('fill', 'none'); });
  if (!Ls.length) return;
  let cur = 0; for (let j = 0; j < Ls.length; j++) if (Ls[j].a - .3 <= t) cur = j;
  const slowNow = S.slow[cur] && t >= Ls[cur].a; if (slowNow) t = Ls[cur].a + (t - Ls[cur].a) * .42; if (C.slowEdge) C.slowEdge.style.display = slowNow ? '' : 'none';
  const L = Ls[cur], prev = Math.max(0, cur - 1), w = cur === 0 ? 1 : easeInOut(k(t, L.a - .3, L.a + .22));
  if (S.travel) { const tv = S.travel, rider = S.ppl.find(p => p.hereAt(cur) && p.rideAt(cur)), fwd = rider && S.states[cur][rider.name].dir < 0 ? -1 : 1, d = tv.at(t) * fwd, u = ((d % tv.P) + tv.P) % tv.P, go = S.goes[cur] > 0;
    tv.lane.setAttribute('transform', `translate(${-u},0)`); tv.rush.setAttribute('opacity', go && !window.THUMB ? 1 : 0);
    if (go) tv.streaks.forEach(sk => { const span = W + 600, x = ((((sk.x - d * sk.s) % span) + span) % span) - 300; sk.e.setAttribute('x', x); sk.e.setAttribute('y', sk.y); }); }
  const frame = Math.max(0, Math.floor(t * 30)), venv = FILM.venv, pos = {};
  // the acting that happens on this line (only stage-direction lines carry any)
  const acts = L.beat && t >= L.a - .05 && t <= L.b + .15 ? S.actsAt(cur).filter(q => q.type === 'act') : [], env = Math.min(k(t, L.a, L.a + .25), 1 - k(t, L.b - .25, L.b + .1));
  // where each person stands right now: their own spot, moved beside whoever they are close to; a run up to someone happens here too
  // where each person stands at a line: their own spot, moved beside whoever they are close to (the sitting one, or the one
  // run up to or knelt before, stays put); between lines they glide from the one spot to the next, never jump
  const spotAt = (pp, jj) => { const b = S.states[jj][pp.name], nt = b.nearTo; if (!nt || !S.by[nt]) return pp.x;
    const o2 = S.by[nt], sd = b.nsd || Math.sign(o2.x - pp.x) || 1, sits = n2 => { const st2 = S.states[jj][n2]; return st2 && (st2.pose === 'sit' || st2.pose === 'sleep'); };
    const anc = sits(pp.name) && !sits(nt) ? pp.name : sits(nt) && !sits(pp.name) ? nt : b.anchor;
    return anc === pp.name ? pp.x : anc === nt ? o2.x - sd * 265 * pp.s : (pp.x + o2.x) / 2 - sd * 133 * pp.s; };
  const HX = {}, WALK = {}; S.ppl.forEach(pp => { const x0 = spotAt(pp, prev), x1 = spotAt(pp, cur), dist = Math.abs(x1 - x0), dur = Math.max(.52, dist / 620), wx = cur === 0 ? 1 : easeInOut(k(t, L.a - .3, L.a - .3 + dur));
    let x = lerp(x0, x1, wx); if (dist > 60 && wx > 0 && wx < 1) WALK[pp.name] = true;   // a long way to go is walked, at walking pace
    const run = L.beat && S.actsAt(cur).find(q => q.type === 'act' && q.act === 'runto' && q.who === pp.name && S.by[q.to]);
    if (run) { const o2 = S.by[run.to], sd = Math.sign(o2.x - pp.x) || 1, u = k(t, L.a, L.a + .8); x = lerp(spotAt(pp, prev), o2.x - sd * 265 * pp.s, 1 - Math.pow(1 - u, 1.6)); }
    HX[pp.name] = x; });
  // an animal steps aside when people come to stand where it is (nobody hugs on top of the dog)
  S.ppl.filter(pp => pp.animal).forEach(an => { S.ppl.forEach(pp => { if (pp.animal || !pp.hereAt(cur)) return; const d = HX[an.name] - HX[pp.name], need = 230 * an.s;
      if (Math.abs(d) < need) HX[an.name] = Math.min(W - 100, Math.max(100, HX[an.name] + (Math.sign(d) || 1) * (need - Math.abs(d)))); }); });   // pushed gently aside, never jumping
  const hx = pp => HX[pp.name] ?? pp.x;
  S.ppl.forEach(p => { const a = S.states[prev][p.name], b = S.states[cur][p.name], q = {}; NUM.forEach(f => { q[f] = lerp(a[f], b[f], w); });
    const speaking = b.me && !L.beat && !L.msg && t >= L.a - .02 && t <= L.b + .04, on = speaking ? Math.min(k(t, L.a - .02, L.a + .15), 1 - k(t, L.b - .1, L.b + .08)) : 0;
    const beat = .5 + .5 * Math.sin(t * 4.2 + p.off * 3), reach = on * (18 + 40 * beat), laugh = q.laugh * (L.beat || (t >= L.a && t <= L.b + .5) ? 1 : 0);
    // where they are: standing in place, walking in, or walking out
    let x = p.startsHere ? p.x : p.from, shown = p.startsHere && !(p.remote && b.phone < .5), stepping = false, fast = false;
    for (const m of p.moves) { if (t < m.t0) break; const u = k(t, m.t0, m.t1), e = 1 - Math.pow(1 - u, 1.6); x = m.in ? lerp(p.from, p.x, e) : lerp(p.x, p.from, u * u); shown = m.in || u < 1; stepping = u > 0 && u < 1; fast = m.run; }
    const st = Math.sin(t * (fast ? 15 : 9) + p.off), thing = p.handAt(cur), T = thing && (Story.things[thing] || { arm: 44 }), outer = b.dir < 0 ? 'R' : 'L', extra = p.extraAt(cur), hs = p.handSideAt(cur), holdSide = hs ? (hs === 'right' ? 'L' : 'R') : outer;
    const rk = shown ? p.rideAt(cur) : null, RD = rk && Story.RIDE[rk] && p.things[rk] ? Story.RIDE[rk] : null, rsc = RD ? (Story.things[rk].scale || 1) * (RD.k || 1) : 1; if (RD) stepping = false;
    const bob = RD && S.goes[cur] > 0 ? Math.abs(Math.sin(t * 19 + p.off)) * 5 + Math.sin(t * 3.3 + p.off) * 3 : 0;
    const sit = RD ? 1 : q.sit, kn = q.kneel, sl = q.sleep, dn = q.dance, down = (sit * SIT + kn * KNEEL) * p.s, sway = Math.sin(t * 5 + p.off);
    const o = { x: x + Math.sin(t * 41) * 2.2 * q.shiver, y: 1000 + down - sl * 112 * p.s - Math.abs(Math.sin(t * 13 + p.off)) * 5 * laugh - (stepping ? Math.abs(st) * 7 : 0) - dn * Math.abs(Math.sin(t * 10 + p.off)) * 12, scale: p.s, opacity: shown ? 1 : 0,
      lean: sl * 84 + dn * sway * 6, liftL: stepping ? Math.max(0, st) * 34 : 0, liftR: stepping ? Math.max(0, -st) * 34 : 0,
      armL: 10 + (b.dir < 0 ? reach : 0) + (stepping ? st * 14 : 0) + sit * 8 + dn * 95 * Math.max(0, sway), armR: -10 - (b.dir >= 0 ? reach : 0) + (stepping ? st * 14 : 0) - sit * 8 - dn * 95 * Math.max(0, -sway),
      lookX: q.lookX + Math.sin(t * 3.1 + p.off) * 5 * q.dart, lookY: q.lookY, smile: q.smile + dn * .4, brow: q.brow, sad: q.sad, blush: q.blush,
      head: q.tilt + Math.sin(t * 7 + p.off) * 1.5 * on + Math.sin(t * 13 + p.off) * 3.4 * laugh + (!b.me && L.who ? Math.sin(t * 2.3 + p.off) * .8 : 0), headY: 0,
      blink: Math.min(blinkAmt(t, p.off), q.lids), breath: Math.sin(t * 1.8 + p.off) * 1.6 };
    if (T && shown) { if (holdSide === 'R') o.armR = -T.arm; else o.armL = T.arm; }
    // the face turns a little towards whoever they look at; turned away, the back of the head shows
    o.back = q.back; o.turn = Math.max(-1, Math.min(1, q.lookX / 7)) * .7 * (1 - q.back);
o.sx = p.P.o.bx || 1; o.sy = p.P.o.by || 1;
    // on a swing: they go back and forth with its seat and hold its ropes
    if (RD && rk === 'jhoola') { const ang = 6 * Math.sin(t * 1.6) * Math.PI / 180, fw2 = b.dir < 0 ? -1 : 1; o.x += Math.sin(ang) * 450 * p.s * rsc * fw2; o.lean = (o.lean || 0) + ang * 57 * fw2; }
    if (RD) { o.y -= ((RD.inside ? RD.win * rsc - 378 : RD.seat * rsc) - 218 + SIT - SIT0) * p.s + bob; o.liftL = o.liftR = 0; const fw = b.dir < 0 ? -1 : 1; o.armL = fw > 0 ? -20 : 55; o.armR = fw > 0 ? -55 : 20; o.elbowL = fw > 0 ? -20 : 20; o.elbowR = fw > 0 ? -20 : 20; }
    if (RD && rk === 'jhoola') { o.armL = 166; o.armR = -166; o.elbowL = o.elbowR = 0; }
    // lasting feelings that move the body
    o.y -= Math.abs(Math.sin(t * 9 + p.off)) * 14 * q.bounce * p.s / .56; o.head += Math.sin(t * 1.6 + p.off) * 4 * q.sway; o.lookX += 5 * q.side * (b.dir || 1);
    // standing close to someone: the whole way they stand (or walk in) is moved to just beside them
    o.x += hx(p) - p.x;
    if (WALK[p.name] && !RD && q.sit < .5 && q.kneel < .5) { const st3 = Math.sin(t * 9 + p.off); o.liftL = Math.max(0, st3) * 34; o.liftR = Math.max(0, -st3) * 34; o.y -= Math.abs(st3) * 7; o.armL += st3 * 14; o.armR += st3 * 14; }
    // holding hands: the two stand close and their inner hands meet between them
    if (q.pair > .01 && b.pairTo && S.by[b.pairTo]) { const o2 = S.by[b.pairTo], sd = b.psd || Math.sign(o2.x - p.x) || 1, meet = (p.x + o2.x) / 2 - sd * 175 * p.s;
      o.x = lerp(o.x, meet, q.pair); if (sd > 0) o.armR = lerp(o.armR, -24, q.pair); else o.armL = lerp(o.armL, 24, q.pair); o.blush = Math.max(o.blush, .55 * q.pair); }
    // on a call: the phone is held up at the ear on the outer side
    if (q.phone > .01) { if (outer === 'R') { o.armR = lerp(o.armR, -140, q.phone); o.elbowR = -55 * q.phone; } else { o.armL = lerp(o.armL, 140, q.phone); o.elbowL = 55 * q.phone; } o.head += (outer === 'R' ? 4 : -4) * q.phone; }
    // their own way of standing and their own small gestures, while the story asks nothing of them
    if (!p.animal && shown && !stepping && !RD && q.phone < .1 && q.pair < .1 && q.sleep < .1 && q.dance < .1 && !acts.some(d => d.who === p.name || d.to === p.name)) {
      const Hb = p.habit, calm = 1 - on;
      if (Hb.stance && !T && calm > 0) { const S2 = STANCE[Hb.stance]; o.armL = lerp(o.armL, S2[0], calm); o.elbowL = lerp(o.elbowL || 0, S2[1], calm); o.armR = lerp(o.armR, S2[2], calm); o.elbowR = lerp(o.elbowR || 0, S2[3], calm); }
      const per = 7 + (p.off * 7) % 4, ph = (t + p.off * 11) % per, nG = Math.floor((t + p.off * 11) / per), gw = ph < 1.7 ? Math.sin(ph / 1.7 * Math.PI) * calm : 0;
      if (gw > .01) { const holdA = holdSide === 'R' ? 'armR' : 'armL';
        if (T && thing === 'cup' && nG % 2 === 0) { o[holdA] = lerp(o[holdA], (holdSide === 'R' ? 1 : -1) * 128, gw); o.lids = Math.min(o.lids || 1, 1 - .4 * gw); }
        else if (T && thing === 'phone' && nG % 2 === 0) { o[holdA] = lerp(o[holdA], (holdSide === 'R' ? -1 : 1) * 70, gw); o.lookY = 8 * gw; o.lookX = 0; }
        else { const free = T ? (holdSide === 'R' ? 'L' : 'R') : (b.dir < 0 ? 'L' : 'R'), sg = free === 'R' ? 1 : -1, G = GEST[Hb.gestures[nG % Hb.gestures.length]];
          if (G && !(Hb.stance && !T && G !== GEST.look && G !== GEST.weight && G !== GEST.nod && G !== GEST.smile)) G(o, gw, free === 'R' ? 'armR' : 'armL', free === 'R' ? 'elbowR' : 'elbowL', sg, t, p); } }
    }
    // both hands on it, like people really hold them: a phone sideways for a game, upright for texting, a book open for reading
    p.twoHand = null;
    if (shown && thing === 'phone' && L.msg && L.who === p.name && t >= L.a - .15 && t <= L.b + .35) { o.armL = -22; o.armR = 22; o.elbowL = o.elbowR = 0; o.lookY = 8; o.lookX = 0; p.twoHand = L.game ? 'land' : 'port'; }
    acts.forEach(d => { const mine = d.who === p.name, theirs = d.to === p.name, toP = S.by[d.to], side = b.dir < 0 ? -1 : 1, appr = Math.min(env, easeInOut(k(t, L.a - .05, L.a + .75)));
      if (mine && d.act === 'wave') { if (side < 0) o.armL = 150 + 22 * Math.sin(t * 12); else o.armR = -150 - 22 * Math.sin(t * 12); o.smile += .3 * env; }
      if (mine && d.act === 'jump') { const u = k(t, L.a, L.b), hop = Math.abs(Math.sin(u * Math.PI * 2)); o.y -= hop * 70 * p.s; o.armL = 10 + 120 * env; o.armR = -10 - 120 * env; o.smile = Math.max(o.smile, .8); }
      if (mine && d.act === 'nod') o.headY = 9 * Math.max(0, Math.sin(t * 11)) * env;
      if (mine && d.act === 'shake') o.head += 9 * Math.sin(t * 11) * env;
      if (mine && d.act === 'clap') { const c = 22 + 8 * Math.sin(t * 17); o.armL = lerp(o.armL, -c, env); o.armR = lerp(o.armR, c, env); o.smile = Math.max(o.smile, .7 * env); }
      if (mine && d.act === 'laugh') { o.head += Math.sin(t * 13 + p.off) * 3.4 * env; o.y -= Math.abs(Math.sin(t * 13 + p.off)) * 5 * env; o.smile = Math.max(o.smile, env); }
      if (mine && d.act === 'think') { o.lookY -= 5 * env; o.head += 5 * env; }
      if (mine && d.act === 'namaste') { o.armL = lerp(o.armL, -27, env); o.armR = lerp(o.armR, 27, env); o.headY = 7 * env; o.smile = Math.max(o.smile, .5 * env); }
      if (mine && (d.act === 'point' || d.act === 'give')) { if (side < 0) o.armL = lerp(o.armL, 76, env); else o.armR = lerp(o.armR, -76, env); }
      const hand = d.hand ? (d.hand === 'right' ? 'armL' : 'armR') : side < 0 ? 'armL' : 'armR', sgn = hand === 'armL' ? -1 : 1, cyc = .5 + .5 * Math.sin(t * 3.4 + p.off);
      // eating and drinking: the hand comes up to the mouth (crossing the body), once or again and again
      if (mine && d.act === 'eat') { o[hand] = lerp(o[hand], sgn * lerp(25, 128, cyc), env); o.smile = lerp(o.smile, .35, env); o.lookY = 3 * env; }
      if (mine && d.act === 'drink') { o[hand] = lerp(o[hand], sgn * 130, env); o.head -= 5 * env * sgn; o.lids = Math.min(o.lids, 1 - .5 * env); }
      // typing: both hands forward and busy; a photo: the camera up at the eye; playing: one hand strums
      // knocking: the arm out, tapping; driving: both hands on a wheel; swimming: arms going round; a push: both arms shoot out
      // hands to the head, crossed arms, a look at the watch, a kiss sent through the air, both arms up, sweeping
      // a kite string held up, exercise, a head on the shoulder, a pat, a high five, wiping tears
      // a twirl, a toast, blowing out candles
      if (mine && d.act === 'spin') { const u = k(t, L.a, L.b), sw = Math.sin(u * Math.PI * 4); o.armL = lerp(o.armL, 95, env); o.armR = lerp(o.armR, -95, env); o.lean = (o.lean || 0) + sw * 9 * env; o.turn = sw; o.y -= Math.abs(sw) * 14 * p.s * env; o.smile = Math.max(o.smile, .85); }
      if (mine && d.act === 'toast') { const lift = Math.min(1, k(t, L.a, L.a + .5)); o[hand] = lerp(o[hand], -sgn * 120, lift * env); o.elbowL = hand === 'armL' ? -30 * env : o.elbowL; o.elbowR = hand === 'armR' ? 30 * env : o.elbowR; o.smile = Math.max(o.smile, .8); }
      if (mine && d.act === 'blow') { o.lean = (o.lean || 0) + sgn * 6 * env; o.lookY = 8 * env; o.gasp = 0; p.P.mouth.setAttribute('d', 'M-8,-604 a8,8 0 1 0 16,0 a8,8 0 1 0 -16,0Z'); o.blush = Math.max(o.blush, .4); }
      if (mine && d.act === 'kite') { o[hand] = lerp(o[hand], -sgn * (150 + 10 * Math.sin(t * 2.5)), env); o.lookY = -6 * env; o.smile = Math.max(o.smile, .6); }
      if (mine && d.act === 'exercise') { const u = .5 + .5 * Math.sin(t * 5); o.armL = lerp(o.armL, 30 + 140 * u, env); o.armR = lerp(o.armR, -30 - 140 * u, env); o.y += 30 * p.s * (1 - u) * env; }
      if ((mine || theirs) && d.act === 'lean' && toP) { const other = mine ? toP : S.by[d.who], sd = Math.sign(other.x - p.x) || 1, meet = (hx(other) + hx(p)) / 2 - sd * 105 * p.s;
        o.x = lerp(o.x, meet, appr); if (mine) { o.head += sd * 16 * env; o.lean = (o.lean || 0) + sd * 6 * env; o.blink = Math.min(o.blink, 1 - .9 * env); } o.blush = Math.max(o.blush, .7 * env); o.smile = Math.max(o.smile, .5); }
      if ((mine || theirs) && d.act === 'pat' && toP) { const other = mine ? toP : S.by[d.who], sd = Math.sign(other.x - p.x) || 1;
        if (mine) { o.x = lerp(o.x, hx(other) - sd * 210 * p.s, env); const tap = 8 * Math.max(0, Math.sin(t * 9)); if (sd > 0) { o.armR = lerp(o.armR, -112 + tap, env); o.elbowR = 30 * env; } else { o.armL = lerp(o.armL, 112 - tap, env); o.elbowL = -30 * env; } } o.smile = Math.max(o.smile, .5); }
      if ((mine || theirs) && d.act === 'highfive' && toP) { const other = mine ? toP : S.by[d.who], sd = Math.sign(other.x - p.x) || 1, meet = (hx(other) + hx(p)) / 2 - sd * 190 * p.s, u = Math.min(1, k(t, L.a, L.a + .4));
        o.x = lerp(o.x, meet, appr); if (sd > 0) o.armR = lerp(o.armR, -150, u * env); else o.armL = lerp(o.armL, 150, u * env); o.smile = Math.max(o.smile, .9); }
      if ((mine || theirs) && d.act === 'wipe' && toP) { const other = mine ? toP : S.by[d.who], sd = Math.sign(other.x - p.x) || 1;
        if (mine) { o.x = lerp(o.x, hx(other) - sd * 170 * p.s, env); if (sd > 0) { o.armR = lerp(o.armR, -105, env); o.elbowR = -30 * env; } else { o.armL = lerp(o.armL, 105, env); o.elbowL = 30 * env; } o.sad = Math.max(o.sad || 0, .3 * env); } else { o.sad = .6 * (1 - env); o.smile = Math.max(o.smile, .3 * env); o.blush = Math.max(o.blush, .6 * env); } }
      if (mine && d.act === 'salute') { o.armR = lerp(o.armR, -140, env); o.elbowR = -90 * env; o.brow = 2 * env; }
      if (mine && d.act === 'shrug') { const u = Math.sin(k(t, L.a, L.b) * Math.PI); o.armL = lerp(o.armL, 42, u); o.armR = lerp(o.armR, -42, u); o.head += 8 * u; o.brow = 6 * u; o.y -= 10 * u; }
      if (mine && d.act === 'facepalm') { o.armR = lerp(o.armR, -140, env); o.elbowR = -100 * env; o.head += 6 * env; o.lookY = 8 * env; o.blink = Math.min(o.blink, 1 - .9 * env); o.sad = Math.max(o.sad || 0, .5 * env); }
      if (mine && d.act === 'ears') { o.armL = lerp(o.armL, 120, env); o.armR = lerp(o.armR, -120, env); o.elbowL = 97 * env; o.elbowR = -97 * env; o.blink = Math.min(o.blink, 1 - .9 * env); o.smile = Math.min(o.smile, -.3); }
      if (mine && d.act === 'crossarms') { o.armL = lerp(o.armL, 15, env); o.armR = lerp(o.armR, -15, env); o.elbowL = -105 * env; o.elbowR = 105 * env; o.brow = -3 * env; o.head -= 4 * env * sgn; }
      if (mine && d.act === 'hips') { o.armL = lerp(o.armL, 40, env); o.armR = lerp(o.armR, -40, env); o.elbowL = -67 * env; o.elbowR = 67 * env; o.brow = -3 * env; o.smile = Math.min(o.smile, .1); }
      if (mine && d.act === 'watch') { o.armL = lerp(o.armL, 10, env); o.elbowL = -100 * env; o.lookY = 9 * env; o.lookX = -3 * env; }
      if (mine && d.act === 'blowkiss') { const u = k(t, L.a, L.a + 1), sw = u < .45 ? u / .45 : 1 - (u - .45) / .55; o[hand] = lerp(o[hand], sgn * lerp(-30, 128, sw), env); o.smile = Math.max(o.smile, .7); o.blush = Math.max(o.blush || 0, .7 * env); }
      if (mine && d.act === 'cheer') { const b = Math.abs(Math.sin(t * 6)); o.armL = lerp(o.armL, 160, env); o.armR = lerp(o.armR, -160, env); o.y -= 22 * b * env; o.smile = Math.max(o.smile, .9); }
      if (mine && d.act === 'sweep') { o[hand] = lerp(o[hand], -sgn * (18 + 16 * Math.sin(t * 5)), env); o.lookY = 8 * env; o.lean = (o.lean || 0) + sgn * 4 * env; }
      if (mine && d.act === 'bell') { o[hand] = lerp(o[hand], -sgn * (150 + 8 * Math.sin(t * 14)), env); o.lookY = -5 * env; o.smile = Math.max(o.smile, .4); }
      if (mine && d.act === 'knock') { o[hand] = lerp(o[hand], -sgn * (78 + 9 * Math.max(0, Math.sin(t * 16))), env); o.lookX = sgn * 4 * env; }
      if (mine && d.act === 'drive') { const w = 7 * Math.sin(t * 1.6); o.armL = lerp(o.armL, -38 + w, env); o.armR = lerp(o.armR, 38 + w, env); o.lookY = 0; o.head += w * .2 * env; }
      if (mine && d.act === 'swim') { o.armL = lerp(o.armL, -90 + 80 * Math.sin(t * 5), env); o.armR = lerp(o.armR, 90 + 80 * Math.sin(t * 5 + Math.PI), env); o.y += 6 * Math.sin(t * 5) * env; }
      if (mine && d.act === 'push') { const u = k(t, L.a, L.a + .45), sw = u < .4 ? u / .4 : 1; const a = lerp(20, 80, sw) * env; const A = side > 0 ? [-a * .6, -a] : [a, a * .6]; o.armL = lerp(o.armL, A[0], env); o.armR = lerp(o.armR, A[1], env); o.lean = (o.lean || 0) + side * 4 * sw * env; }
      if (mine && d.act === 'game') { o.armL = lerp(o.armL, -22 + 2 * Math.sin(t * 15), env); o.armR = lerp(o.armR, 22 + 2 * Math.sin(t * 17 + 1), env); o.elbowL = o.elbowR = 0; o.lookY = 8 * env; o.lookX = 0; o.smile = Math.max(o.smile, .55); o.head += 2.5 * Math.sin(t * 6) * env; if (env > .25) p.twoHand = 'land'; }
      if (mine && d.act === 'type') { o.armL = lerp(o.armL, -26 + 5 * Math.sin(t * 13), env); o.armR = lerp(o.armR, 26 + 5 * Math.sin(t * 15), env); o.lookY = 7 * env; o.lookX = 0; }
      if (mine && d.act === 'photo') { o[hand] = lerp(o[hand], sgn * 140, env); o.blink = Math.min(o.blink, 1 - .8 * env); o.smile = Math.max(o.smile, .4); }
      if (mine && d.act === 'play') { o[hand] = lerp(o[hand], -sgn * (20 + 18 * Math.abs(Math.sin(t * 9))), env); o.head += 3 * Math.sin(t * 4) * env; o.smile = Math.max(o.smile, .6); p.singing = env * .6; }
      if (mine && d.act === 'throw') { const u = k(t, L.a, L.a + .6), sw = u < .5 ? u / .5 : 1 - (u - .5) / .5; o[hand] = sgn * -lerp(10, 165, sw); }
      if (mine && d.act === 'pickup') { const u = Math.sin(k(t, L.a, L.b) * Math.PI); p.bow = u; o.y += KNEEL * p.s * u; o[hand] = lerp(o[hand], -sgn * 30, u); o.lookY = 8 * u; }
      if (mine && d.act === 'cook') { o[hand] = lerp(o[hand], -sgn * (38 + 16 * Math.sin(t * 6)), env); o.lookY = 7 * env; }
      if (mine && d.act === 'write') { o[hand] = lerp(o[hand], -sgn * (30 + 4 * Math.sin(t * 10)), env); o.lookY = 8 * env; o.lookX = 0; }
      if (mine && d.act === 'read') { if (/^(book|novel|newspaper|letter|diary|magazine|menu|notebook|file|map|album|card)$/.test(thing || '')) { o.armL = lerp(o.armL, -26, env); o.armR = lerp(o.armR, 26, env); o.elbowL = o.elbowR = 0; if (env > .25) p.twoHand = 'book'; } else o[hand] = lerp(o[hand], -sgn * 62, env); o.lookY = 6 * env; o.lookX = 0; }
      if (mine && d.act === 'sing') { o.head += 4 * Math.sin(t * 3) * env; o.armL = lerp(o.armL, 40 + 10 * Math.sin(t * 2), env); o.armR = lerp(o.armR, -40 - 10 * Math.sin(t * 2), env); o.smile = Math.max(o.smile, .5); p.singing = env; }
      if (mine && d.act === 'pray') { o.armL = lerp(o.armL, -27, env); o.armR = lerp(o.armR, 27, env); o.headY = 9 * env; o.blink = Math.min(o.blink, 1 - .92 * env); o.smile = Math.max(o.smile, .3); }
      // a slap: the arm goes up, then swings across; the other one's head snaps away
      if (mine && d.act === 'slap') { const u = k(t, L.a, L.a + .55), swing = u < .45 ? u / .45 : 1 - (u - .45) / .55; o[hand] = sgn * -lerp(20, 150, Math.min(1, swing * 1.4)) * (u < 1 ? 1 : 0); o.brow = -3; o.smile = -.5; o.sad = -.8; }
      if (theirs && d.act === 'slap' && toP) { const u = k(t, L.a + .35, L.a + 1.1), hit = u > 0 ? Math.exp(-u * 3) : 0, away = Math.sign(p.x - S.by[d.who].x) || 1; o.head += away * 16 * hit; o.lookX = away * 7; o.gasp = Math.max(o.gasp, hit > .1 ? 1 : 0); o.brow = 8 * hit; }
      // touching feet: bend down towards the elder; the elder lifts a hand to bless
      if (mine && d.act === 'feet') { const tgt = toP || null, ts = tgt ? Math.sign(tgt.x - p.x) || 1 : sgn; p.bow = env; o.lean = (o.lean || 0) + ts * 14 * env; o.y += KNEEL * p.s * env; o.armL = lerp(o.armL, ts * 55, env); o.armR = lerp(o.armR, ts * 55, env); o.lookY = 8 * env; o.headY = 10 * env; }
      if (theirs && d.act === 'feet') { const ts = Math.sign(S.by[d.who].x - p.x) || 1; if (ts > 0) o.armR = lerp(o.armR, -120, env); else o.armL = lerp(o.armL, 120, env); o.smile = Math.max(o.smile, .6 * env); }
      // a handshake: both come a little closer and their hands meet and pump
      if ((mine || theirs) && d.act === 'handshake' && toP) { const other = mine ? toP : S.by[d.who], sd = Math.sign(other.x - p.x) || 1, meet = (hx(other) + hx(p)) / 2 - sd * 205 * p.s, pump = 6 * Math.sin(t * 14) * env;
        o.x = lerp(o.x, meet, appr); if (sd > 0) o.armR = lerp(o.armR, -64 + pump, env); else o.armL = lerp(o.armL, 64 - pump, env); o.smile = Math.max(o.smile, .6 * env); }
      // feeding someone: a hand held out to their mouth; they open it, smiling
      if (mine && d.act === 'feed' && toP) { const sd = Math.sign(toP.x - p.x) || 1; if (Math.abs(hx(toP) - hx(p)) > 260 * p.s) o.x = lerp(o.x, hx(toP) - sd * 230 * p.s, env); if (sd > 0) o.armR = lerp(o.armR, -98, env); else o.armL = lerp(o.armL, 98, env); o.smile = Math.max(o.smile, .7 * env); }
      if (theirs && d.act === 'feed') { o.gasp = Math.max(o.gasp, env > .5 ? 1 : 0); o.blush = Math.max(o.blush, .7 * env); }
      if (mine && d.act === 'runto' && toP) { const u = k(t, L.a, L.a + .8), go = u > 0 && u < 1, st2 = Math.sin(t * 15 + p.off);
        if (go) { o.liftL = Math.max(0, st2) * 34; o.liftR = Math.max(0, -st2) * 34; o.armL += st2 * 14; o.armR += st2 * 14; o.y -= Math.abs(st2) * 7; } o.smile = Math.max(o.smile, .7); }
      if ((mine || theirs) && d.act === 'hug' && toP) { const other = mine ? toP : S.by[d.who], sd = Math.sign(other.x - p.x) || 1, meet = (hx(other) + hx(p)) / 2 - sd * 92 * p.s;
        o.x = lerp(o.x, meet, appr); if (sd < 0) { o.armL = lerp(o.armL, 80, env); o.elbowL = -70 * env; } else { o.armR = lerp(o.armR, -80, env); o.elbowR = 70 * env; } o.smile = Math.max(o.smile, .7 * env); o.blush = Math.max(o.blush, .7 * env); o.blink = Math.min(o.blink, 1 - .9 * env); }
      // a kiss on the cheek: they come close, the one who kisses leans in, both close their eyes and blush
      if ((mine || theirs) && d.act === 'kiss' && toP) { const other = mine ? toP : S.by[d.who], sd = Math.sign(other.x - p.x) || 1, meet = (hx(other) + hx(p)) / 2 - sd * 72 * p.s;
        o.x = lerp(o.x, meet, appr); o.lean = (o.lean || 0) + sd * (mine ? 7 : 2) * env; o.head += sd * (mine ? 9 : -4) * env; o.blink = Math.min(o.blink, 1 - .95 * env); o.blush = Math.max(o.blush, .95 * env); o.smile = Math.max(o.smile, .55); if (mine) o.turn = sd; }
      // carrying someone: they are lifted up in front of the one who carries, held on both arms
      if (mine && d.act === 'carry' && toP) { o.armL = lerp(o.armL, 58, env); o.armR = lerp(o.armR, -58, env); o.elbowL = -70 * env; o.elbowR = 70 * env; o.smile = Math.max(o.smile, .7); o.lean = (o.lean || 0) - 3 * env; }
      if (theirs && d.act === 'carry') { const c = S.by[d.who], sd = Math.sign(p.x - c.x) || 1, u = env; o.x = lerp(o.x, c.x + sd * 250 * c.s, u); o.y -= 380 * p.s * u; o.lean = (o.lean || 0) - sd * 72 * u; o.liftL = 40 * u; o.liftR = 70 * u; o.smile = Math.max(o.smile, .8 * u); o.armL = lerp(o.armL, sd > 0 ? 150 : -60, u); o.armR = lerp(o.armR, sd > 0 ? 60 : -150, u); }
      // swimming: water up to the chest
      if (mine && d.act === 'swim') { if (UNDER.includes(S.sc.set)) { const sd2 = b.dir < 0 ? -1 : 1; o.y -= (200 + 18 * Math.sin(t * 2.2 + p.off)) * p.s * env; o.lean = (o.lean || 0) + sd2 * 55 * env; o.liftL = Math.max(0, Math.sin(t * 6)) * 30 * env; o.liftR = Math.max(0, -Math.sin(t * 6)) * 30 * env; } else p.swim = env; } });   // under the sea they float and stroke; at a pool or a river the water comes up round them
    p.water.setAttribute('opacity', p.swim || 0); if (p.swim) p.water.setAttribute('transform', `translate(${o.x},${o.y - 20 - 330 * p.s}) scale(${p.s})`); p.swim = 0;
    pose(p.P, o, 0); p.P.mouth.setAttribute('fill', 'none'); pos[p.name] = o;
    if (window.QA) (window.QA.pos = window.QA.pos || {})[p.name] = { x: o.x, y: o.y, op: o.opacity, sit, cur, scene: S.sc.i };   // for the studio's own checks only
    if (RD && RD.inside) { const cutY = 980 - (RD.cut != null ? RD.cut : RD.win - 48) * rsc * p.s,   /* an open boat cuts at its rim, a car at its window */ rootY = o.y - 20; p.cutR.setAttribute('height', 4000 + (cutY - rootY) / (p.s * (o.sy || 1))); p.P.root.setAttribute('clip-path', `url(#${p.cut.id})`); }
    else if (p.P.root.hasAttribute('clip-path')) p.P.root.removeAttribute('clip-path');
    if (p.animal) { const A = p.P.anim, fw = b.dir < 0 ? -1 : 1, br = 1 + .018 * Math.sin(t * 2 + p.off * 3); p.P.inner.setAttribute('transform', `scale(${(fw * p.P.k).toFixed(3)},${(p.P.k * br).toFixed(4)})`); { const tk = tickOf(A.T); if (tk) tk(A.o, t); } }
    // legs: standing, seated or kneeling
    const kn2 = Math.max(kn, p.bow || 0); p.bow = 0;
    const stand = 1 - Math.max(sit, kn2); p.P.legL.setAttribute('opacity', stand); p.P.legR.setAttribute('opacity', stand);
    p.sitLegs.setAttribute('opacity', sit); p.kneelLegs.setAttribute('opacity', kn2);
    const sk = p.seatAt(cur); for (const k2 in p.seats) { const sg = p.seats[k2], on2 = k2 === sk; sg.setAttribute('opacity', on2 && shown && !RD ? sit : 0); if (on2 && sit > 0) sg.setAttribute('transform', `translate(${o.x},980) scale(${p.s})`); }
    if (p.P.skirt) { const f = 1 - (sit * (SIT + 2) + kn * (KNEEL + 2)) / 302; p.P.skirt.setAttribute('transform', `translate(0,-300) scale(1,${f}) translate(0,300)`); }
    if (p.drips) { const dry = !shown || thing === 'umbrella' || (RD && RD.inside); p.drips.style.display = dry ? 'none' : '';
      if (!dry) { p.dripA.forEach(dp => { const u = (t * .75 + dp.ph + p.off) % 1; dp.e.setAttribute('transform', `translate(${dp.x},${dp.y + u * u * dp.len})`); dp.e.setAttribute('opacity', u < .1 ? u * 9 : (1 - u) * .95); });
        p.hits.forEach((h, i) => { const u = (t * 2.2 + i * .37 + p.off) % 1; h.e.setAttribute('transform', `translate(${h.x},${h.y}) scale(${.4 + u})`); h.e.setAttribute('opacity', u < .5 ? (1 - u * 2) * .9 : 0); });
        p.splash.forEach((e, i) => { const u = (t * 1.3 + i * .5 + p.off) % 1; e.setAttribute('rx', 10 + u * 46); e.setAttribute('ry', 4 + u * 10); e.setAttribute('opacity', RD ? 0 : (1 - u) * .7); }); } }
    p.tears.forEach((e, i) => { const u = (t * .9 + i * .5 + p.off) % 1; e.setAttribute('opacity', q.tears * (1 - u) * .95); e.setAttribute('transform', `translate(${(i ? 1 : -1) * 44},${-636 + u * 70})`); });
    if (p.kiteString) p.kiteString.style.display = 'none';
    for (const kd in p.things) { const th = p.things[kd], D = Story.things[kd] || {}, show = (kd === thing || extra[kd]) && shown; th.g.style.display = show ? '' : 'none';
      if (!show && shown && p.parkAt[kd] != null && cur >= p.parkAt[kd]) { const R2 = Story.RIDE[kd], sc2 = p.s * (D.scale || 1) * (R2.k || 1), fw = S.states[p.parkAt[kd]][p.name].dir < 0 ? -1 : 1;
        th.g.style.display = ''; th.g.setAttribute('transform', `translate(${p.x - fw * ((R2.x || 0) + 380) * sc2},980) scale(${fw * sc2},${sc2})`); if (th.g.parentNode !== p.behind) p.behind.appendChild(th.g); continue; }
      if (!show) continue;
      if (D.ground && kd === rk && RD) { const fw = b.dir < 0 ? -1 : 1, sc2 = p.s * rsc; th.g.setAttribute('transform', `translate(${o.x - fw * RD.x * sc2},${980 - bob}) scale(${fw * sc2},${sc2})`);
        const home = RD.inside ? p.behind : p.front; if (th.g.parentNode !== home) home.appendChild(th.g); }
      else if (th.g.parentNode === p.behind) p.front.appendChild(th.g);
      else if (D.ground) { const big = (Story.RIDE[kd] && Story.RIDE[kd].k) || 1; th.g.setAttribute('transform', `translate(${o.x + (outer === 'R' ? 1 : -1) * (D.offset == null ? 150 : D.offset) * big * p.s},${o.y - 20 - down}) scale(${p.s * (D.scale || 1) * big})`); }
      else if (!D.wear && p.twoHand && kd === thing) { const a2 = handPos(o, 'L', 0), b2 = handPos(o, 'R', 0); th.g.setAttribute('transform', `translate(${(a2.x + b2.x) / 2},${(a2.y + b2.y) / 2 - 6 * p.s}) scale(${p.s * (D.scale || 1.4) * (p.twoHand === 'book' ? 1.15 : 1.1)}) ${p.twoHand === 'land' ? 'rotate(-90) translate(0,36)' : 'translate(0,26)'}`); }
      else if (!D.wear && kd === 'kite') { // a kite flies high up on its string, dancing in the wind; the string runs down to the hand
        const h = handPos(o, holdSide, 0), sd = holdSide === 'R' ? 1 : -1, kx = h.x + sd * 260 * p.s + Math.sin(t * 1.3 + p.off) * 30 * p.s, ky = h.y - 560 * p.s + Math.sin(t * 2.1 + p.off) * 22 * p.s;
        th.g.setAttribute('transform', `translate(${kx},${ky}) rotate(${Math.sin(t * 1.7 + p.off) * 12}) scale(${p.s * 1.6})`);
        if (!p.kiteString) p.kiteString = el('path', { stroke: '#f4efe6', 'stroke-width': 2.5, fill: 'none', opacity: .85 }, p.front);
        p.kiteString.style.display = ''; p.kiteString.setAttribute('d', `M${h.x},${h.y} Q${(h.x + kx) / 2 + sd * 40 * p.s},${(h.y + ky) / 2 + 60 * p.s} ${kx},${ky}`); }
      else if (!D.wear) { const h = handPos(o, holdSide, 0); th.g.setAttribute('transform', `translate(${h.x},${h.y}) scale(${p.s * (D.scale || 1.4)})`); }
      { const tk = tickOf(D); if (tk) tk(th, t); else idleThing(th, kd, t, p.off); } }
    if (p.singing > .05 && on <= .05) { openMouth(p.P, (.35 + .45 * Math.abs(Math.sin(t * 5.5 + p.off))) * p.singing); p.singing = 0; }
    else if (q.gasp > .5 && on <= .05) { p.P.mouth.setAttribute('d', 'M-13,-602 a13,16 0 1 0 26,0 a13,16 0 1 0 -26,0Z'); p.P.mouth.setAttribute('fill', '#5b1d26'); }
    if (on > .05) { const ev = L.voiced && venv ? (venv[frame] || 0) / 99 : (.3 + .5 * Math.abs(Math.sin(t * 11.5 + p.off))) * (.6 + .4 * Math.sin(t * 3.1));
      const om = Math.min(1, Math.max(0, (ev - .08) / .55)) * on; if (om > .05) openMouth(p.P, om); }
  });
  // a sign of feeling over the head, for a moment at the start of the line
  const sg = S.signs[cur], so = sg ? Math.min(spring(t, L.a + .1, 10, 215, .7), 1.15) * (1 - k(t, L.a + 1.3, L.a + 1.6)) : 0, showSign = so > .02 && !window.THUMB && pos[sg[0].name].opacity > 0;
  S.emo.style.display = showSign ? '' : 'none';
  if (showSign) { const p = sg[0], q = pos[p.name], heart = sg[1] === 'heart', side = S.states[cur][p.name].dir < 0 ? -1 : 1, small = sg[1].length > 1 && !heart;
    S.emoT.textContent = heart ? '' : sg[1] === ';' ? '\u{1F4A7}' : sg[1]; S.emoT.setAttribute('font-size', small ? 38 : 58); S.emoT.setAttribute('y', small ? 13 : 20); S.emoT.setAttribute('fill', sg[1] === '!!' ? '#d93a3a' : '#1c2033'); S.emoH.style.display = heart ? '' : 'none';
    S.emo.setAttribute('transform', `translate(${q.x - side * 150 * p.s},${q.y - 20 - 800 * p.s - (heart ? k(t, L.a, L.a + 1.6) * 40 : 0)}) scale(${so * (SHORT ? .8 : 1)})`); S.emo.setAttribute('opacity', Math.min(1, so)); }
  // the heart cracks: it pops up whole, splits, and the two halves fall away
  const hb = S.breaks.find(q => S.by[q.who] && pos[q.who] && Ls[q.at] && t >= Ls[q.at].a - .05 && t <= Ls[q.at].a + 2.4);
  S.crack.style.display = hb && !window.THUMB ? '' : 'none';
  if (hb && !window.THUMB) { const p = S.by[hb.who], q = pos[hb.who], t0 = Ls[hb.at].a, pop = Math.min(1.1, spring(t, t0, 10, 220, .7)), u = k(t, t0 + .75, t0 + 2.3), shake = t > t0 + .45 && t < t0 + .75 ? Math.sin(t * 90) * 4 : 0;
    const side = S.states[cur][p.name].dir < 0 ? -1 : 1;
    S.crack.setAttribute('transform', `translate(${q.x + side * 120 * p.s + shake},${q.y - 20 - 1010 * p.s}) scale(${pop * 1.5 * p.s / .56})`); S.crack.setAttribute('opacity', 1 - k(t, t0 + 1.7, t0 + 2.35));
    S.halfL.setAttribute('transform', `translate(${-u * 70},${u * u * 220}) rotate(${-u * 28})`); S.halfR.setAttribute('transform', `translate(${u * 70},${u * u * 240}) rotate(${u * 30})`); }
  // the camera eases from the last line's shot to this one, and drifts in a little while the line is said
  const A = S.shots[prev], B = S.shots[cur], dr = j => 1 + .035 * k(t, Ls[j].a, Ls[j].b + .4);
  let z = lerp(A.z * dr(prev), B.z * dr(cur), w), fx = lerp(A.fx, B.fx, w), fy = lerp(A.fy, B.fy, w);
  if (window.THUMB) { const here = S.ppl.filter(p => p.hereAt(cur)), mid = here.reduce((a2, p) => a2 + p.x, 0) / (here.length || 1); z = here.length > 2 ? 1.12 : 1.34; fx = mid - 330 / z; fy = 640; }
  z = Math.max(SW / W, SH / H, z); const hw = SW / 2 / z, hh = SH / 2 / z; fx = cl(fx, hw, W - hw); fy = cl(fy, hh, H - hh);
  const callers = S.ppl.filter(p => pos[p.name] && pos[p.name].opacity > 0 && S.states[cur][p.name].phone > .5), wantSplit = !window.THUMB && callers.length === 2 && (Ls[cur].who ? callers.some(p => p.name === Ls[cur].who) : true);
  if (wantSplit || S.sc.dirs.some(q => q.type === 'cam' && q.shot === 'split' && q.at === cur && callers.length === 2)) {
    const [A2, B2] = callers.sort((a, b) => a.x - b.x), zs = SHORT ? 2.6 : 1.7, z2 = zs * 1.18, ax = pos[A2.name].x, bx = pos[B2.name].x, fyA = A2.kid ? 730 : 640, fyB = B2.kid ? 720 : 625;
    const f1 = ax + SW / (4 * zs), f2 = bx - SW / (4 * z2), rr = z2 / zs;
    S.world.setAttribute('transform', `translate(${SW / 2},${SH / 2}) scale(${zs}) translate(${-f1},${-fyA})`); S.wrapL.setAttribute('clip-path', `url(#${S.wid}L)`);
    S.wrapR.style.display = ''; S.divide.style.display = ''; S.twin.setAttribute('transform', `translate(${SW / 2 * (1 - rr) + z2 * (f1 - f2)},${SH / 2 * (1 - rr) + z2 * (fyA - fyB)}) scale(${rr})`);
  } else { S.world.setAttribute('transform', `translate(${SW / 2},${SH / 2}) scale(${z}) translate(${-fx},${-fy})`); S.wrapL.removeAttribute('clip-path'); S.wrapR.style.display = 'none'; S.divide.style.display = 'none'; }
}

// ---- things in the air (snow, petals, leaves, confetti, hearts, fog, fireworks) and the card between moments
function chromeMore() {
  const r = rnd(9), A = C.air = {};
  const pool = (n, make) => { const gg = el('g', { style: 'display:none' }, LY.air), a = []; for (let i = 0; i < n; i++) a.push(Object.assign({ e: make(gg, i), x: r() * (SW + 300), y: r() * (SH + 200), s: .5 + r(), p: r() * 6.28 }, {})); return { g: gg, a }; };
  A.snow = pool(110, gg => el('circle', { r: 3 + r() * 5, fill: '#fff', opacity: .55 + r() * .4 }, gg));
  A.petals = pool(46, gg => el('path', { d: 'M0,-12 q12,6 0,16 q-12,-10 0,-16z', fill: ['#ff8fa3', '#ffc1cf', '#f48fb1'][Math.floor(r() * 3)], opacity: .9 }, gg));
  A.leaves = pool(34, gg => el('path', { d: 'M0,-14 q14,8 0,18 q-14,-10 0,-18z', fill: ['#e08a3a', '#c9662b', '#d9a441', '#a8552a'][Math.floor(r() * 4)], opacity: .9 }, gg));
  A.confetti = pool(80, gg => el('rect', { x: -6, y: -10, width: 12, height: 20, rx: 2, fill: ['#ff4f7b', '#ffd34d', '#7fd6c2', '#b4a5ff', '#ffa24a', '#9cc3e6'][Math.floor(r() * 6)] }, gg));
  A.hearts = pool(16, gg => el('path', { d: HEART, fill: '#ff4f7b', opacity: .8 }, gg));
  A.fog = pool(7, gg => el('ellipse', { rx: SW * (.3 + r() * .25), ry: SH * (.1 + r() * .08), fill: '#fff', opacity: .16 + r() * .1 }, gg));
  // fire: flames along the bottom, a glow, and sparks rising; flood: water over the bottom of the picture
  const fg = el('g', { style: 'display:none' }, LY.air); A.fire = { g: fg, flames: [], sparks: [] };
  el('rect', { x: 0, y: SH * .55, width: SW, height: SH * .45, fill: 'url(#fireGlow)' }, fg);
  for (let i = 0; i < 18; i++) A.fire.flames.push({ e: el('path', { fill: ['#ff6a1a', '#ffb02e', '#ff3d1a'][i % 3], opacity: .9 }, fg), x: (i + .5) * SW / 18 + (r() - .5) * 40, w: SW / 18 * (1 + r() * .5), p: r() * 6 });
  for (let i = 0; i < 40; i++) A.fire.sparks.push({ e: el('circle', { r: 2 + r() * 3, fill: '#ffd34d' }, fg), x: r() * SW, s: .5 + r(), p: r() });
  const fl = el('g', { style: 'display:none' }, LY.air); A.flood = { g: fl }; A.flood.body = el('path', { fill: '#5b8fb8', opacity: .78 }, fl); A.flood.top = el('path', { stroke: '#dff1ff', 'stroke-width': 6, fill: 'none', opacity: .7 }, fl);
  const myDefs = el('defs', {}, LY.air), gd = el('linearGradient', { id: 'fireGlow', x1: 0, y1: 0, x2: 0, y2: 1 }, myDefs); el('stop', { offset: 0, 'stop-color': '#ff7a1a', 'stop-opacity': 0 }, gd); el('stop', { offset: 1, 'stop-color': '#ff4d1a', 'stop-opacity': .55 }, gd);
  const sv = el('radialGradient', { id: 'slowEdge', cx: .5, cy: .5, r: .75 }, myDefs); el('stop', { offset: .55, 'stop-color': '#000', 'stop-opacity': 0 }, sv); el('stop', { offset: 1, 'stop-color': '#000', 'stop-opacity': .55 }, sv);
  C.slowEdge = el('rect', { x: 0, y: 0, width: SW, height: SH, fill: 'url(#slowEdge)', style: 'display:none' }, LY.air);
  const fw = el('g', { style: 'display:none' }, LY.air); A.fireworks = { g: fw, a: [] };
  for (let i = 0; i < 6; i++) { const b = { x: SW * (.12 + r() * .76), y: SH * (.1 + r() * .26), c: ['#ffd34d', '#ff4f7b', '#7fd6c2', '#b4a5ff', '#ffa24a', '#fff'][i], p: r() * 3, rays: [] };
    for (let j = 0; j < 16; j++) b.rays.push(el('path', { stroke: b.c, 'stroke-width': 5, 'stroke-linecap': 'round' }, fw)); A.fireworks.a.push(b); }
  // the phone screen that shows a conversation by text
  const mg = C.msg = el('g', { style: 'display:none' }, LY.card), pw = SHORT ? 800 : 560, ph = SHORT ? 600 : 720, px = SHORT ? (SW - pw) / 2 : SW - pw - 90, py = SHORT ? 110 : (SH - ph) / 2;
  el('rect', { x: px - 18, y: py - 18, width: pw + 36, height: ph + 36, rx: 58, fill: '#15121c', filter: 'url(#sh)' }, mg); el('rect', { x: px, y: py, width: pw, height: ph, rx: 42, fill: '#ece5dd' }, mg);
  el('rect', { x: px, y: py, width: pw, height: 92, rx: 42, fill: '#2f6f5e' }, mg); el('rect', { x: px, y: py + 50, width: pw, height: 42, fill: '#2f6f5e' }, mg);
  C.msgName = txt(mg, px + 110, py + 62, '', { 'font-size': 34, fill: '#fff', 'font-weight': 700 }); el('circle', { cx: px + 62, cy: py + 50, r: 26, fill: '#9cc3e6' }, mg);
  C.msgBox = { x: px + 24, w: pw - 48, top: py + 116, bottom: py + ph - 30 }; C.msgList = el('g', {}, mg);
  C.flash = el('rect', { x: 0, y: 0, width: SW, height: SH, fill: '#eef3ff', opacity: 0 }, LY.air);
  C.dream = el('rect', { x: 0, y: 0, width: SW, height: SH, fill: 'url(#dreamEdge)', style: 'display:none' }, LY.air);
  const cd = C.card = el('g', { style: 'display:none' }, LY.card);
  el('rect', { x: 0, y: 0, width: SW, height: SH, fill: '#150f17' }, cd); el('circle', { cx: SW / 2, cy: SH / 2, r: 560, fill: 'url(#titleGlow)' }, cd);
  gameChrome(); journeyChrome();
  C.cardT = txt(cd, SW / 2, SH / 2, '', { 'text-anchor': 'middle', 'font-size': SHORT ? 88 : 100, fill: '#fff', 'letter-spacing': 3 });
  el('rect', { x: SW / 2 - 60, y: SH / 2 + (SHORT ? 150 : 96), width: 120, height: 6, rx: 3, fill: '#ff4f7b' }, cd);
}
// text messages in this scene so far, as bubbles: the storyteller's own on the right
function drawMsgs(S, t) {
  const Ls = S ? S.sc.lines : [], cur = Ls.reduce((c, L, j) => L.a - .1 <= t ? j : c, -1), L = Ls[cur];
  const show = L && L.msg && !L.game && t <= L.b + .8 && !window.THUMB; C.msg.style.display = show ? '' : 'none'; if (!show) return false;
  const run = []; for (let j = cur; j >= 0 && Ls[j].msg && !Ls[j].game; j--) run.unshift(Ls[j]);
  const other = run.map(m => m.who).find(w => w && w !== FILM.hero) || run[0].who || ''; C.msgName.textContent = other;
  if (C.msgNow !== L) { C.msgNow = L; C.msgList.textContent = ''; const B = C.msgBox, fs = SHORT ? 46 : 40, lh = fs * 1.25; let y = B.bottom; const bubbles = [];
    for (let i = run.length - 1; i >= 0 && y > B.top + 60; i--) { const m = run[i], mine = m.who === FILM.hero, lines = wrapWords(m.rom, SHORT ? 22 : 17, 4), h = lines.length * lh + 30;
      const w = Math.min(B.w * .86, Math.max(...lines.map(s => s.length)) * fs * .56 + 44), x = mine ? B.x + B.w - w : B.x; y -= h + 16; bubbles.push({ m, mine, lines, x, y, w, h }); }
    bubbles.forEach(b => { const g = el('g', {}, C.msgList); el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 20, fill: b.mine ? '#d9fdd3' : '#fff', filter: 'url(#sh)' }, g);
      b.lines.forEach((s, i) => txt(g, b.x + 20, b.y + 18 + fs + i * lh - 4, s, { 'font-size': fs, fill: '#1c2033', 'font-weight': 600 })); b.g = g; });
    C.msgBubbles = bubbles; }
  const last = C.msgBubbles && C.msgBubbles[0]; if (last) { const pop = Math.min(1, spring(t, L.a - .05, 12, 220, .7)); last.g.setAttribute('opacity', Math.min(1, pop * 1.5)); last.g.setAttribute('transform', `translate(0,${(1 - pop) * 30})`); }
  // one phone screen for a whole run of texts: it fades in before the first and out after the last, never in between
  const pv = Ls[cur - 1], nx = Ls[cur + 1], keepIn = pv && pv.msg && !pv.game, keepOut = nx && nx.msg && !nx.game && nx.a - L.b < 1.2;
  C.msg.setAttribute('opacity', Math.min(keepIn ? 1 : k(t, L.a - .2, L.a + .05), keepOut ? 1 : 1 - k(t, L.b + .4, L.b + .8)));
  return true;
}
function drawAir(mood, t) {
  const A = C.air, on = k2 => mood.includes(k2); for (const k2 in A) A[k2].g.style.display = on(k2) ? '' : 'none';
  // lightning: two quick flashes every few seconds
  const ph = (t + 1.3) % 5.2; C.flash.setAttribute('opacity', on('storm') ? Math.max(0, .75 - Math.abs(ph - .1) * 9) + Math.max(0, .5 - Math.abs(ph - .45) * 9) : 0);
  C.dream.style.display = on('dream') ? '' : 'none';
  const fall = (P, vy, drift, spin) => P.a.forEach(d => { const hgt = SH + 200, y = ((d.y + t * vy * d.s) % hgt + hgt) % hgt - 100, x = ((d.x + Math.sin(t * 1.1 + d.p) * drift + t * (spin < 0 ? 140 * d.s : 0)) % (SW + 300) + SW + 300) % (SW + 300) - 150;
    d.e.setAttribute('transform', `translate(${x},${y}) rotate(${spin ? (t * 80 * d.s + d.p * 57) * Math.sign(spin) : 0}) scale(${.7 + d.s * .5})`); });
  if (on('snow')) fall(A.snow, 110, 40, 0); if (on('petals')) fall(A.petals, 150, 70, 1); if (on('leaves')) fall(A.leaves, 190, 60, -1); if (on('confetti')) fall(A.confetti, 260, 50, 1);
  if (on('hearts')) A.hearts.a.forEach(d => { const hgt = SH + 200, u = ((d.y + t * 90 * d.s) % hgt) / hgt; d.e.setAttribute('transform', `translate(${d.x % SW + Math.sin(t + d.p) * 40},${SH + 60 - u * hgt}) scale(${.5 + d.s * .5})`); d.e.setAttribute('opacity', .75 * Math.sin(u * Math.PI)); });
  if (on('fog')) A.fog.a.forEach((d, i) => d.e.setAttribute('transform', `translate(${((d.x + t * 26 * (i % 2 ? 1 : -1)) % (SW + 800) + SW + 800) % (SW + 800) - 400},${SH * (.3 + .6 * (i / 7))})`));
  if (on('fire')) { A.fire.flames.forEach(f => { const h = SH * (.12 + .07 * Math.sin(t * 7 + f.p) + .04 * Math.sin(t * 13 + f.p * 2)), x = f.x + Math.sin(t * 3 + f.p) * 8;
      f.e.setAttribute('d', `M${x - f.w / 2},${SH + 10} Q${x - f.w / 3},${SH - h * .55} ${x + Math.sin(t * 5 + f.p) * 14},${SH - h} Q${x + f.w / 3},${SH - h * .55} ${x + f.w / 2},${SH + 10}Z`); });
    A.fire.sparks.forEach(d => { const u = (t * .35 * d.s + d.p) % 1; d.e.setAttribute('cx', d.x + Math.sin(t * 2 + d.p * 9) * 30); d.e.setAttribute('cy', SH - u * SH * .7); d.e.setAttribute('opacity', 1 - u); }); }
  if (on('flood')) { const lv = SH * (.8 - .015 * Math.sin(t * .6)); let d = `M0,${lv}`; for (let x = 0; x <= SW; x += 60) d += ` L${x},${lv + Math.sin(x / 90 + t * 2.2) * 10}`; A.flood.top.setAttribute('d', d); A.flood.body.setAttribute('d', d + ` L${SW},${SH} L0,${SH}Z`); }
  if (on('fireworks')) A.fireworks.a.forEach(b => { const u = ((t * .55 + b.p) % 1.6) / 1, live = u < 1, e = live ? 1 - Math.pow(1 - u, 3) : 0, R0 = SH * .16;
    b.rays.forEach((ray, j) => { const an = j / 16 * 6.283, r1 = R0 * e, r0 = r1 * (.45 + .4 * u); ray.setAttribute('d', `M${b.x + Math.cos(an) * r0},${b.y + Math.sin(an) * r0 + u * u * 40} L${b.x + Math.cos(an) * r1},${b.y + Math.sin(an) * r1 + u * u * 40}`); ray.setAttribute('opacity', live ? (1 - u) * .95 : 0); }); });
}

// how fast each ride carries the world past, in picture widths' pixels a second
const SPEED = { bicycle: 420, cycle: 420, cyclerickshaw: 300, bullockcart: 240, horse: 520, elephant: 260, camel: 300, autorickshaw: 640, tractor: 380, motorbike: 900, scooter: 760, car: 1000, taxi: 1000, bus: 760, truck: 720, van: 860, policejeep: 980, ambulance: 1000 };
// ---- a mobile game on a phone held sideways: two players in an arena, the score, and the game's own chat
function gameChrome() {
  const g = C.game = el('g', { style: 'display:none' }, LY.card), pw = SHORT ? 960 : 1360, ph = SHORT ? 500 : 680, px = (SW - pw) / 2, py = SHORT ? 300 : (SH - ph) / 2 - 40;
  C.gameBox = { px, py, pw, ph };
  el('rect', { x: 0, y: 0, width: SW, height: SH, fill: '#0b0710', opacity: .66 }, g);   // the room goes dim: we are looking at the phone
  el('rect', { x: px - 26, y: py - 22, width: pw + 52, height: ph + 44, rx: 70, fill: '#15121c', filter: 'url(#sh)' }, g);
  el('rect', { x: px + pw + 4, y: py + ph / 2 - 40, width: 8, height: 80, rx: 4, fill: '#2a2533' }, g);
  const id = 'gs' + (_gid++), cp = el('clipPath', { id }, g); el('rect', { x: px, y: py, width: pw, height: ph, rx: 44 }, cp);
  const sc = el('g', { 'clip-path': `url(#${id})` }, g); C.gameScreen = sc;
  if (!baseDefs.querySelector('#gameSky')) { const gs = el('linearGradient', { id: 'gameSky', x1: 0, y1: 0, x2: 0, y2: 1 }, baseDefs); [[0, '#241556'], [.55, '#6a2c8f'], [1, '#ff7a59']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, gs)); }
  el('rect', { x: px, y: py, width: pw, height: ph, fill: 'url(#gameSky)' }, sc);
  for (let i = 0; i < 40; i++) el('circle', { cx: px + (i * 137 % pw), cy: py + (i * 71 % (ph * .45)), r: 1.5 + (i % 3), fill: '#fff', opacity: .5 }, sc);
  el('path', { d: `M${px},${py + ph * .62} L${px + pw * .18},${py + ph * .44} L${px + pw * .34},${py + ph * .58} L${px + pw * .55},${py + ph * .38} L${px + pw * .76},${py + ph * .56} L${px + pw},${py + ph * .42} V${py + ph} H${px}Z`, fill: '#3b1f63', opacity: .9 }, sc);
  el('rect', { x: px, y: py + ph * .66, width: pw, height: ph * .34, fill: '#2f7d4f' }, sc); el('rect', { x: px, y: py + ph * .66, width: pw, height: 10, fill: '#4fb36f' }, sc);
  for (let i = 0; i < 6; i++) el('rect', { x: px + 60 + i * pw / 6, y: py + ph * .78 + (i % 2) * 30, width: 90, height: 26, rx: 8, fill: '#8a5a3c', stroke: '#5a3d2b', 'stroke-width': 4 }, sc);
  const avatar = (col, cap) => { const a = el('g', {}, sc); el('ellipse', { cx: 0, cy: 6, rx: 44, ry: 10, fill: '#000', opacity: .25 }, a); el('rect', { x: -30, y: -96, width: 60, height: 90, rx: 24, fill: col }, a);
    el('circle', { cx: 0, cy: -122, r: 32, fill: '#f2c29b' }, a); el('path', { d: 'M-34,-128 Q0,-176 34,-128 Q34,-146 0,-158 Q-34,-146 -34,-128Z', fill: cap }, a); el('rect', { x: 18, y: -74, width: 62, height: 16, rx: 6, fill: '#2a2d36' }, a);
    const tag = txt(a, 0, -186, '', { 'text-anchor': 'middle', 'font-size': 26, fill: '#fff', stroke: '#1a1030', 'stroke-width': 6, 'paint-order': 'stroke' });
    el('rect', { x: -50, y: -176, width: 100, height: 12, rx: 6, fill: '#1a1030', opacity: .7 }, a); const hp = el('rect', { x: -48, y: -174, width: 96, height: 8, rx: 4, fill: '#5cf08a' }, a); return { a, tag, hp }; };
  C.gA = avatar('#3aa0ff', '#1d4f99'); C.gB = avatar('#ff5fa2', '#9c2a63');
  C.gShots = []; for (let i = 0; i < 6; i++) C.gShots.push(el('circle', { r: 9, fill: i % 2 ? '#ffd34d' : '#9cf3ff', filter: 'url(#sh)' }, sc));
  C.gBoom = el('g', {}, sc); for (let i = 0; i < 10; i++) el('path', { d: `M0,0 L${Math.cos(i * .628) * 40},${Math.sin(i * .628) * 40}`, stroke: '#ffd34d', 'stroke-width': 6, 'stroke-linecap': 'round' }, C.gBoom);
  // the screen's own buttons and numbers
  el('circle', { cx: px + 120, cy: py + ph - 110, r: 70, fill: '#fff', opacity: .14 }, sc); C.gStick = el('circle', { cx: px + 120, cy: py + ph - 110, r: 30, fill: '#fff', opacity: .4 }, sc);
  el('circle', { cx: px + pw - 110, cy: py + ph - 110, r: 56, fill: '#ff4f5e', opacity: .8 }, sc); el('circle', { cx: px + pw - 210, cy: py + ph - 70, r: 34, fill: '#fff', opacity: .25 }, sc);
  el('rect', { x: px + pw / 2 - 90, y: py + 22, width: 180, height: 50, rx: 25, fill: '#000', opacity: .45 }, sc); C.gTime = txt(sc, px + pw / 2, py + 58, '', { 'text-anchor': 'middle', 'font-size': 30, fill: '#fff' });
  el('rect', { x: px + pw - 250, y: py + 22, width: 200, height: 50, rx: 25, fill: '#000', opacity: .45 }, sc); C.gScore = txt(sc, px + pw - 150, py + 58, '', { 'text-anchor': 'middle', 'font-size': 28, fill: '#ffd34d' });
  C.gWin = txt(sc, px + pw / 2, py + ph * .36, '', { 'text-anchor': 'middle', 'font-size': 76, fill: '#ffd34d', stroke: '#3a1250', 'stroke-width': 12, 'paint-order': 'stroke', 'letter-spacing': 4 });
  // the game's chat, at the left of the screen
  C.gChat = el('g', {}, sc); C.gChatBox = { x: px + 34, y: py + 96, w: pw * .44, h: ph * .5 };
}
function drawGame(S, t) {
  if (!C.game) return false;
  const Ls = S ? S.sc.lines : [], cur = Ls.reduce((c, L, j) => L.a - .1 <= t ? j : c, -1), L = Ls[cur];
  const play = L && L.beat && S.actsAt(cur).some(q => q.type === 'act' && q.act === 'game') && t <= L.b + .5, chat = L && L.game && t <= L.b + .8;
  const show = !!(play || chat) && !window.THUMB; C.game.style.display = show ? '' : 'none'; if (!show) return false;
  const B = C.gameBox, ground = B.py + B.ph * .74, me = FILM.hero || '', run = [];
  if (chat) for (let j = cur; j >= 0 && Ls[j].game; j--) run.unshift(Ls[j]);
  let other = (run.find(m => m.who && m.who !== me) || {}).who || ''; if (!other) for (const L2 of Ls) if (L2.game && L2.who && L2.who !== me) { other = L2.who; break; }
  C.gA.tag.textContent = me ? me.toUpperCase() + '_07' : 'PLAYER'; C.gB.tag.textContent = other ? other.toUpperCase() + '_x' : 'RIVAL_99';
  // the two players strafe and shoot; numbers tick
  const ax = B.px + B.pw * (.6 + .05 * Math.sin(t * 2.1)), bx = B.px + B.pw * (.84 + .04 * Math.sin(t * 1.7 + 1)), jump = Math.max(0, Math.sin(t * 3.4)) * 30;
  C.gA.a.setAttribute('transform', `translate(${ax},${ground - jump})`); C.gB.a.setAttribute('transform', `translate(${bx},${ground}) scale(-1,1)`); C.gB.tag.setAttribute('transform', 'scale(-1,1)');
  C.gA.hp.setAttribute('width', 96 * (.7 + .25 * Math.sin(t * .7))); C.gB.hp.setAttribute('width', 96 * Math.max(.08, .9 - ((t * .12) % .8)));
  C.gShots.forEach((e, i) => { const u = (t * 1.6 + i / 6) % 1, mine = i % 2 === 0, x0 = mine ? ax + 70 : bx - 70, x1 = mine ? bx - 30 : ax + 30; e.setAttribute('cx', lerp(x0, x1, u)); e.setAttribute('cy', ground - 70 - Math.sin(u * Math.PI) * 30 - (mine ? jump : 0)); e.setAttribute('opacity', u < .92 ? 1 : 0); });
  const bu = (t * 1.6) % 1; C.gBoom.setAttribute('transform', `translate(${bx - 20},${ground - 80}) scale(${bu > .85 ? (bu - .85) * 6 : 0})`); C.gBoom.setAttribute('opacity', bu > .85 ? 1.6 - bu : 0);
  C.gStick.setAttribute('cx', B.px + 120 + 26 * Math.sin(t * 2.1)); const left = Math.max(0, 134 - Math.floor(t)); C.gTime.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
  C.gScore.textContent = 'KILLS ' + (3 + Math.floor(t / 4) % 9);
  C.gWin.textContent = play && t > L.b - .9 ? 'VICTORY!' : ''; C.gWin.setAttribute('opacity', play ? k(t, L.b - .9, L.b - .6) : 0);
  // the chat: the newest at the bottom, each name in its player's colour
  const key = chat ? L : null; if (C.gChatNow !== key) { C.gChatNow = key; C.gChat.textContent = ''; if (chat) { const CB = C.gChatBox, fs = SHORT ? 30 : 32, lh = fs * 1.3;
      el('rect', { x: CB.x, y: CB.y, width: CB.w, height: CB.h, rx: 18, fill: '#0c0718', opacity: .62 }, C.gChat); txt(C.gChat, CB.x + 22, CB.y + 40, 'CHAT', { 'font-size': 22, fill: '#9cf3ff', 'letter-spacing': 3 });
      let y = CB.y + CB.h - 22; const rows = [];
      for (let i = run.length - 1; i >= 0 && y > CB.y + 70; i--) { const m = run[i], name = (m.who || 'Player') + ': ', lines = wrapWords(name + m.rom, SHORT ? 24 : 26, 3); y -= (lines.length - 1) * lh; rows.push({ m, lines, y }); y -= lh + 6; }
      rows.forEach(rw => { const gg = el('g', {}, C.gChat); rw.lines.forEach((ln, i) => { const tl = txt(gg, CB.x + 22, rw.y + i * lh, '', { 'font-size': fs, fill: '#fff', 'font-weight': 600 });
          if (i === 0) { const nm = (rw.m.who || 'Player') + ': ', a = el('tspan', { fill: rw.m.who === me ? '#7cc4ff' : '#ff8ac2', 'font-weight': 800 }, tl); a.textContent = nm; const b2 = el('tspan', {}, tl); b2.textContent = ln.slice(nm.length); } else tl.textContent = ln; }); rw.g = gg; });
      C.gRows = rows; } }
  const last = chat && C.gRows && C.gRows[0]; if (last) { const pop = Math.min(1, spring(t, L.a - .05, 12, 220, .7)); last.g.setAttribute('opacity', Math.min(1, pop * 1.5)); last.g.setAttribute('transform', `translate(${(1 - pop) * -30},0)`); }
  // the game stays up through a game and its chat that follow each other: no fading out and in between them
  const isG = j => { const l2 = Ls[j]; return !!l2 && (l2.game || (l2.beat && S.actsAt(j).some(q => q.type === 'act' && q.act === 'game'))); };
  const keepIn = isG(cur - 1), keepOut = isG(cur + 1) && Ls[cur + 1].a - L.b < 1.2;
  C.game.setAttribute('opacity', Math.min(keepIn ? 1 : k(t, L.a - .25, L.a + .05), keepOut ? 1 : 1 - k(t, L.b + (play ? .1 : .4), L.b + (play ? .5 : .8))));
  return true;
}
// ---- a journey on a map: two pins, the road between them drawing itself, the ride travelling it, and the distance counting up
function journeyChrome() {
  const g = C.jy = el('g', { style: 'display:none' }, LY.card);
  el('rect', { x: 0, y: 0, width: SW, height: SH, fill: '#1a1220' }, g); el('circle', { cx: SW / 2, cy: SH / 2, r: SH * .7, fill: 'url(#titleGlow)', opacity: .7 }, g);
  const r = rnd(41); for (let i = 0; i < 14; i++) { const y = r() * SH, x = r() * SW; el('path', { d: `M${x - 600},${y} C${x - 200},${y - 120 + r() * 240} ${x + 200},${y - 120 + r() * 240} ${x + 600},${y + (r() - .5) * 200}`, stroke: '#fff', 'stroke-width': 2 + r() * 4, fill: 'none', opacity: .05 }, g); }
  el('path', { d: `M0,${SH * .86} C${SW * .3},${SH * .74} ${SW * .55},${SH * .98} ${SW},${SH * .8}`, stroke: '#4f7fbf', 'stroke-width': 26, fill: 'none', opacity: .22 }, g);
  for (let i = 0; i < 9; i++) el('path', { d: `M${r() * SW},${r() * SH} l40,-70 l40,70z`, fill: '#3a2a46', opacity: .7 }, g);
  const A = SHORT ? [SW * .24, SH * .66] : [SW * .17, SH * .7], Bp = SHORT ? [SW * .76, SH * .36] : [SW * .83, SH * .36];
  const c1 = [A[0] + (Bp[0] - A[0]) * .3, A[1] - SH * .34], c2 = [A[0] + (Bp[0] - A[0]) * .7, Bp[1] + SH * .3];
  const at = u => { const v = 1 - u; return [v * v * v * A[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * Bp[0], v * v * v * A[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * Bp[1]]; };
  let len = 0, pv = at(0); const cum = [0]; for (let i = 1; i <= 200; i++) { const q = at(i / 200); len += Math.hypot(q[0] - pv[0], q[1] - pv[1]); cum.push(len); pv = q; }
  const d = `M${A[0]},${A[1]} C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${Bp[0]},${Bp[1]}`;
  el('path', { d, stroke: '#fff', 'stroke-width': 8, 'stroke-dasharray': '4 22', 'stroke-linecap': 'round', fill: 'none', opacity: .35 }, g);
  C.jyLine = el('path', { d, stroke: '#ff4f7b', 'stroke-width': 12, 'stroke-linecap': 'round', fill: 'none', 'stroke-dasharray': `0 ${len + 10}` }, g);
  const pin = ([x, y], col) => { const p = el('g', { transform: `translate(${x},${y})` }, g); el('ellipse', { cx: 0, cy: 6, rx: 30, ry: 9, fill: '#000', opacity: .35 }, p); el('path', { d: 'M0,0 C-40,-50 -42,-96 0,-100 C42,-96 40,-50 0,0Z', fill: col, filter: 'url(#sh)' }, p); el('circle', { cx: 0, cy: -64, r: 15, fill: '#fff' }, p); return p; };
  C.jyPinA = pin(A, '#7fd6c2'); C.jyPinB = pin(Bp, '#ff4f7b');
  const label = ([x, y]) => txt(g, x, y + 66, '', { 'text-anchor': 'middle', 'font-size': SHORT ? 54 : 50, fill: '#fff', stroke: '#1a1220', 'stroke-width': 10, 'paint-order': 'stroke' });
  C.jyA = label(A); C.jyB = label(Bp);
  C.jyKm = txt(g, SW / 2, SHORT ? SH * .16 : SH * .17, '', { 'text-anchor': 'middle', 'font-size': SHORT ? 150 : 130, fill: '#fff', 'letter-spacing': 2 });
  C.jyRide = el('g', {}, g); Object.assign(C, { jyAt: at, jyLen: len, jyCum: cum });
}
function drawJourney(S, t) {
  if (!C.jy) return false;
  let J = null, first = false; if (S && !window.THUMB) S.sc.lines.forEach((L, i) => { const f = !S.sc.lines.slice(0, i).some(x => !x.card && !x.journey); if (L.journey && t >= (f ? S.sc.s0 - .3 : L.a - .25) && t <= L.b + .25) { J = L; first = f; } });
  C.jy.style.display = J ? '' : 'none'; if (!J) return false;
  const j = J.journey, o = Math.min(first ? 1 : k(t, J.a - .25, J.a + .1), 1 - k(t, J.b - .1, J.b + .25)); C.jy.setAttribute('opacity', o);
  C.jyA.textContent = j.from || ''; C.jyB.textContent = j.to || '';
  const u = easeInOut(k(t, J.a + .35, J.b - .55)), want = u * C.jyLen; let i = 0; while (i < 200 && C.jyCum[i + 1] < want) i++;
  const q = C.jyAt(i / 200), q2 = C.jyAt(Math.min(1, (i + 2) / 200)), ang = Math.atan2(q2[1] - q[1], q2[0] - q[0]) * 180 / Math.PI;
  C.jyLine.setAttribute('stroke-dasharray', `${want} ${C.jyLen + 10}`);
  const km = j.km ? Math.round(+j.km * u) : null; C.jyKm.textContent = km != null ? km.toLocaleString('en-IN') + ' km' : (j.to ? '→ ' + j.to : '');
  C.jyPinB.setAttribute('transform', C.jyPinB.getAttribute('transform').replace(/ scale\([^)]*\)/, '') + ` scale(${u > .97 ? 1 + .25 * Math.sin(k(t, J.b - .55, J.b - .2) * Math.PI) : 1})`);
  // the ride: the story's own vehicle, small, sitting on the road and pointing along it
  if (C.jyRideKey !== (j.ride || '')) { C.jyRideKey = j.ride || ''; C.jyRide.textContent = ''; const T = j.ride && Story.things[j.ride];
    if (T && !T.pic) { const inner = el('g', {}, C.jyRide); makeThing(T, inner); C.jyRideScale = .46 * (T.scale || 1); C.jyRideUp = 0; } else { el('path', { d: HEART, fill: '#ff4f7b', stroke: '#fff', 'stroke-width': 6 }, C.jyRide); C.jyRideScale = 1.3; C.jyRideUp = 20; } }
  const bounce = Math.abs(Math.sin(t * 16)) * 4;
  C.jyRide.setAttribute('transform', `translate(${q[0]},${q[1] - bounce + C.jyRideUp}) rotate(${Math.max(-35, Math.min(35, ang))}) scale(${C.jyRideScale})`);
  return true;
}

window.loadFilm = function (film) {
  const tall = film.format === 'short';
  if (!C.cap || tall !== SHORT) { SHORT = tall; SW = tall ? 1080 : 1920; SH = tall ? 1920 : 1080; chrome(); chromeMore(); }
  FILM = film; _gid = 0; LY.scenes.textContent = ''; defs.textContent = ''; window.READY = false;
  SC = film.scenes.map(buildScene);
  CAPS = film.lines.map(L => wrapWords(L.who ? '“' + L.rom.replace(/^["“]|["”]$/g, '') + '”' : L.rom, SHORT ? 24 : 46, SHORT ? 4 : 2));
  setLines(C.titleT, wrapWords(film.title, SHORT ? 13 : 26, 3), C.titleAt[0], C.titleAt[1], SHORT ? 116 : 132);
  // the title sits on the left third in big letters; the people stand to the right of it
  const tl = wrapWords(film.title.toUpperCase(), 9, 3), fsz = Math.round(Math.min(146, 1180 / Math.max(...tl.map(x => x.length)))); C.thumbT.textContent = ''; C.thumbT.setAttribute('font-size', fsz);
  tl.forEach((s, i) => { const ts = el('tspan', { x: 90, y: 590 + (i - (tl.length - 1) / 2) * fsz * 1.12 + fsz * .34, fill: i === tl.length - 1 ? '#ffd34d' : '#fff' }, C.thumbT); ts.textContent = s; });
  window.DURATION = film.DURATION;
  // the owner's own pictures must be decoded before the exporter takes its first frame
  const urls = [...new Set([...LY.scenes.querySelectorAll('image')].map(i => i.getAttribute('href')))];
  Promise.all(urls.map(u => { const im = new Image(); im.src = u; return im.decode().catch(() => null); })).then(() => { window.READY = true; });
};

window.seek = function (t) {
  if (!FILM) return null;
  grainT.setAttribute('seed', String(1 + Math.floor(t * 15)));
  const endS = FILM.endStart, tt = Math.min(t, endS + 1.2), thumb = !!window.THUMB;
  let si = 0; for (let i = 0; i < SC.length; i++) if (tt >= SC[i].sc.s0) si = i;
  for (let i = 0; i < SC.length; i++) SC[i].g.style.display = i === si ? '' : 'none';
  const S = SC[si], mood = S ? (S.sc.mood || []) : [];
  if (S) drawScene(S, Math.max(tt, S.sc.s0));
  const wet = mood.includes('rain') && !(S && INDOOR_SETS.has(S.sc.set)); LY.rain.style.display = wet ? '' : 'none';
  if (wet) C.rain.forEach(d => { const y = (d.y + t * d.s) % (SH + 300) - 150, x = (d.x - (y + 150) * .16); d.e.setAttribute('d', `M${x},${y} l${-d.l * .16},${d.l}`); });
  drawAir(mood, t); LY.scenes.setAttribute('filter', mood.includes('flashback') ? 'url(#flashback)' : '');
  const texting = drawMsgs(S, t), gaming = drawGame(S, t), mapping = drawJourney(S, t);
  // a short dip to dark at every change of scene
  let dip = 0; for (let i = 1; i < SC.length; i++) { const b = SC[i].sc.s0; if (Math.abs(t - b) < .22) dip = Math.max(dip, 1 - Math.abs(t - b) / .22); }
  C.dip.setAttribute('opacity', thumb ? 0 : dip);
  // a card between moments ("3 saal baad")
  let co = 0, ct = ''; if (S && !thumb) S.sc.lines.forEach((L, j) => { const first = !S.sc.lines.slice(0, j).some(x => !x.card && !x.journey), a0 = first ? S.sc.s0 - .3 : L.a - .25;
    if (L.card && t >= a0 && t <= L.b + .25) { co = Math.min(first ? 1 : k(t, L.a - .25, L.a + .1), 1 - k(t, L.b - .1, L.b + .25)); ct = L.card; } });
  C.card.style.display = co > 0 ? '' : 'none'; if (co > 0) { C.card.setAttribute('opacity', co); if (C.cardNow !== ct) { C.cardNow = ct; setLines(C.cardT, wrapWords(ct, SHORT ? 14 : 28, 3), SW / 2, SH / 2 + 20, SHORT ? 104 : 116); } }
  // title card
  const te = FILM.titleEnd, to = te && !thumb ? 1 - easeInOut(k(t, te - .45, te + .3)) : 0;
  C.title.setAttribute('opacity', to); C.title.style.display = to > 0 ? '' : 'none';
  if (to > 0) { const p = spring(t, .15, 9, 170, .8), q = easeOut(k(t, .35, 1.1));
    C.heart.setAttribute('transform', `translate(${C.heartAt[0]},${C.heartAt[1]}) scale(${Math.max(0, p) * (1 + .06 * Math.sin(t * 6))})`);
    C.kicker.setAttribute('opacity', easeOut(k(t, .25, .8))); C.titleT.setAttribute('opacity', q); C.titleT.setAttribute('transform', `translate(0,${(1 - q) * 40})`); }
  // captions
  let op = 0, lines = []; const PH = FILM.lines;
  if (t < endS) for (let i = 0; i < PH.length; i++) { const nx = FILM.scenes[PH[i].scene + 1], a = PH[i].a - .06, b = Math.min(i < PH.length - 1 ? PH[i + 1].a - .06 : 1e9, PH[i].b + .9, nx ? nx.s0 - .05 : 1e9);   // a caption ends with its scene
    if (t >= a && t < b) { lines = CAPS[i]; op = Math.min(k(t, a, a + .12), 1 - k(t, b - .1, b)); break; } }
  if (C.capNow !== lines) { C.capNow = lines; setLines(C.cap, lines, SW / 2, SHORT ? 1500 : (lines.length > 1 ? 988 : 1000), SHORT ? 74 : 60); }
  LY.cap.setAttribute('opacity', window.NOCAP || thumb || texting || gaming || mapping || co > .5 ? 0 : op);
  C.end.setAttribute('opacity', thumb ? 0 : easeOut(k(t, endS, endS + .8)));
  C.thumb.style.display = thumb ? '' : 'none';
  return null;
};

// ---- small pictures of the library, for the studio's picker
const SVGNS = 'http://www.w3.org/2000/svg';
function standalone(vb) { const s = el('svg', { xmlns: SVGNS, viewBox: vb }, null), d = el('defs', {}, s); d.innerHTML = '<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".3"/></filter>'; return [s, d]; }
window.thumbPlace = function (key, light) { const P = Story.places[key]; if (!P || P.pic) return null;
  const [s, d] = standalone(`0 0 ${W} ${H}`), keep = defs; defs = d;
  try { const R = P.build(el('g', {}, s), [light || 'day']); if (R.update) R.update(1.7); } finally { defs = keep; }
  return new XMLSerializer().serializeToString(s); };
window.thumbThing = function (key) { const T = Story.things[key]; if (!T || T.pic) return null;
  const [s, d] = standalone('0 0 10 10'), keep = defs; defs = d; s.style.cssText = 'position:absolute;left:-9999px;width:200px;height:200px';
  try { const g = el('g', {}, s), o = T.make(g) || {}; if (T.tick) T.tick(Object.assign({ g }, o), 1.2); document.body.appendChild(s);
    const b = g.getBBox(), pad = Math.max(b.width, b.height) * .12 + 6, side = Math.max(b.width, b.height) + pad * 2; s.setAttribute('viewBox', `${b.x + b.width / 2 - side / 2} ${b.y + b.height / 2 - side / 2} ${side} ${side}`); }
  finally { defs = keep; s.remove(); s.style.cssText = ''; }
  return new XMLSerializer().serializeToString(s); };
// a person, standing, for the cast picker: kids drawn smaller so the picture says how old they are
window.thumbPerson = function (look) { if (!look) return null;
  if (look.animal) return window.thumbThing(look.animal);
  const [s, d] = standalone('-300 -880 600 900'), keep = defs; defs = d;
  try { const P = person(el('g', {}, s), Object.assign({}, look, { tote: false })); (look.wear || []).forEach(w => WEAR[w] && WEAR[w](P));
    pose(P, { x: 0, y: 0, scale: look.small ? .7 : 1, armL: 7, armR: -7, smile: .45 }, 20); } finally { defs = keep; }
  return new XMLSerializer().serializeToString(s); };
window.READY = false;
