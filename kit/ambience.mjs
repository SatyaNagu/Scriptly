// Scriptly: background sound for each scene, made from noise (no recordings are needed or shipped).
// Rain and storm hiss, thunder after each lightning flash, wind, sea waves, fireworks pops.
// ambience(film, SR) returns next(i) -> [left, right] for sample i; it keeps its own filter state, so call it with i rising by one.
// Levels are set low on purpose: the voices are the film, this is only the air around them.

const TAU = Math.PI * 2;
const pole = (hz, sr) => 1 - Math.exp(-TAU * hz / sr);       // one-pole low-pass coefficient for a corner frequency
// the places where wind or the sea is part of the place itself
const WINDY = ['mountains', 'desert', 'snowtown', 'fields', 'bridge', 'balcony', 'terrace', 'hillroad', 'island'], SEA = ['beach', 'lakeside', 'ghat', 'island', 'boat'];
// places with traffic going by, and places full of people talking
const ROAD = ['street', 'highway', 'busstop', 'market', 'square', 'petrolpump', 'bridge', 'auto', 'teastall', 'dhaba', 'hillroad'], BUSY = ['mela', 'market', 'party', 'wedding', 'weddinglawn', 'platform', 'airport', 'mall', 'club', 'stage', 'cinema', 'restaurant', 'supermarket', 'square', 'circus', 'footballground', 'cricket', 'cafe', 'rooftopcafe', 'classroom', 'college', 'mall', 'mela'];

// ---- what everything in the library sounds like
// rec: a recording in Workshop/studio/sounds (dog.ogg, dog-2.ogg …), used whenever one is there; proc: made below from noise.
// Animals are recordings only: an animal made from tones sounds fake (and the owner rejected beepy sounds).
export const SOUNDS = {
  animals: { dog: 7, cat: 9, cow: 10, parrot: 8, horse: 11, elephant: 14, camel: 12, monkey: 8, peacock: 12, goat: 9, sheep: 9, lion: 14, tiger: 14, rabbit: 0, duck: 7, hen: 7, deer: 0,
    donkey: 12, pig: 9, bear: 12, giraffe: 0, zebra: 0, crocodile: 0, snake: 6, owl: 10, crow: 8, pigeon: 7, squirrel: 9, turtle: 0, frog: 6, mouse: 0, butterfly: 0, fishbowl: 0 },
  // what a ride sounds like while someone is on it (a recording named after the ride wins, then these noise engines)
  rides: { motorbike: 'bike', scooter: 'scooter', autorickshaw: 'scooter', car: 'car', taxi: 'car', van: 'car', policejeep: 'car', ambulance: 'car', bus: 'heavy', truck: 'heavy', tractor: 'heavy', horse: 'hooves', bullockcart: 'hooves', elephant: 'hooves', camel: 'hooves' },
  // the air of a place: a recording if there is one (birds, crickets, jungle, room), else silence rather than something fake
  beds: { park: 'birds', garden: 'birds', teagarden: 'birds', fields: 'birds', village: 'birds', aangan: 'birds', nursery: 'birds', viewpoint: 'birds', mountains: 'birds', forest: 'jungle', zoo: 'jungle', campsite: 'crickets', barn: 'cow' },
};
const INDOOR = ['room', 'bedroom', 'dining', 'office', 'classroom', 'library', 'hospital', 'hostel', 'hotel', 'bank', 'police', 'bathroom', 'pooja', 'kitchen', 'living', 'study', 'corridor', 'lab', 'examhall', 'meetingroom', 'museum', 'pharmacy', 'postoffice', 'salon', 'jewellery', 'clothshop', 'giftshop', 'court', 'jail', 'lift', 'cafe', 'bakery', 'sweetshop', 'flowershop', 'icecream', 'gym', 'hall', 'house', 'home', 'flat', 'apartment'];
const OUTDOOR_NIGHT = ['park', 'garden', 'village', 'fields', 'aangan', 'terrace', 'balcony', 'rooftopcafe', 'campsite', 'forest', 'lakeside', 'viewpoint', 'teagarden', 'hillroad', 'mountains', 'cloudland'];

export function ambience(film, SR, lib = {}) {
  const scenes = (film.scenes || []).map((s, i, all) => { const m = s.mood || [], set = s.set;
    return { a: Math.trunc(s.s0 * SR), b: Math.trunc((i < all.length - 1 ? all[i + 1].s0 : film.DURATION) * SR), s0: s.s0,
      rain: m.includes('rain') || m.includes('storm'), storm: m.includes('storm'), wind: m.includes('leaves') || m.includes('snow') || m.includes('fog') || WINDY.includes(set),
      waves: SEA.includes(set) || m.includes('flood'), fire: m.includes('fireworks'), flames: m.includes('fire'), road: ROAD.includes(set), busy: BUSY.includes(set) || m.includes('crowd') }; });
  // short sounds that belong to the acting: a slap, claps, footsteps, a fall, a landing jump
  const hits = [];
  (film.scenes || []).forEach(sc => (sc.dirs || []).forEach(d => { const L = sc.lines && sc.lines[d.at]; if (!L) return;
    if (d.type === 'act' && d.act === 'slap') hits.push([L.a + .42, 'slap']);
    if (d.type === 'act' && d.act === 'clap') for (let t = L.a + .15; t < L.b - .05; t += .27) hits.push([t, 'clap']);
    if (d.type === 'act' && d.act === 'jump') for (let k = 0; k < 2; k++) hits.push([L.a + (k + 1) * (L.b - L.a) / 2.2, 'thud']);
    if (d.type === 'pose' && d.pose === 'fall') hits.push([L.a + .55, 'thud']);
    if (d.type === 'act' && d.act === 'bell') for (let k = 0; k < 2; k++) hits.push([L.a + .35 + k * .7, 'bell']);
    if (d.type === 'act' && d.act === 'knock') for (let k = 0; k < 3; k++) hits.push([L.a + .25 + k * .2, 'knock']);
    if (d.type === 'hold' && d.prop === 'door') hits.push([L.a + .3, 'thud']);
    // footsteps: a soft heel and toe on the floor of the place (wood or tile indoors, grit outdoors), each step a little different
    if (d.type === 'move') { const t0 = d.auto ? L.a - .15 : L.a, gap = d.run ? .3 : .52, inside = INDOOR.includes(sc.set); let k = 0;
      for (let t = t0 + .12; t < t0 + (d.run ? .95 : 1.6); t += gap * (.94 + ((k * 37) % 11) / 90), k++) hits.push([t, d.run ? 'run' : 'step', inside, k]); } }));
  hits.sort((a, b) => a[0] - b[0]);
  // ---- recordings and the noise-made sounds of things, rides, acts and moments
  const has = n => lib[n] && lib[n].length, turn = {}, pick = n => { const v = lib[n]; turn[n] = ((turn[n] ?? -1) + 1) % v.length; return v[turn[n]]; };
  const shots = [], loops = [], procs = [], engines = [];
  let seedR = 0x2545f491; const r01 = () => { seedR = (seedR * 1664525 + 1013904223) >>> 0; return seedR / 4294967296; };
  const shot = (t, n, gain, pan = 0) => { if (has(n) && t >= 0) shots.push({ at: Math.trunc(t * SR), buf: pick(n), gain, pan }); };
  const proc = (t, kind, dur, gain = 1) => procs.push({ at: Math.trunc(t * SR), end: Math.trunc((t + dur) * SR), kind, gain, st: { a: 0, b: 0, c: 0 } });
  const people = film.people || {}, hero = film.hero;
  (film.scenes || []).forEach((sc, si, all) => {
    const L = sc.lines || [], dirs = sc.dirs || [], s0 = sc.s0, s1 = si < all.length - 1 ? all[si + 1].s0 : film.DURATION, m = sc.mood || [];
    const at = j => (L[Math.min(Math.max(0, j), L.length - 1)] || { a: s0 }).a, night = m.includes('night');
    // the air of the place: a room's hush indoors; birds by day, crickets by night outdoors; a farm's cows
    if (INDOOR.includes(sc.set) && has('room')) loops.push({ a: Math.trunc(s0 * SR), b: Math.trunc(s1 * SR), buf: pick('room'), gain: .25 });
    const bed = night && OUTDOOR_NIGHT.includes(sc.set) ? 'crickets' : SOUNDS.beds[sc.set];
    if (bed && bed !== 'cow' && has(bed)) loops.push({ a: Math.trunc(s0 * SR), b: Math.trunc(s1 * SR), buf: pick(bed), gain: bed === 'crickets' ? .35 : .45 });
    // animals in the scene, as cast or as things: heard now and then, from the side they stand on
    const beasts = new Map();
    (sc.here || []).forEach((n, k) => { const a = people[n] && people[n].kind && people[n].kind.animal; if (a) beasts.set(a, { from: 0, pan: (k / Math.max(1, sc.here.length - 1)) * 1.2 - .6 }); });
    dirs.forEach(d => { if (d.type === 'hold' && SOUNDS.animals[d.prop] !== undefined && !beasts.has(d.prop)) beasts.set(d.prop, { from: d.at, pan: (r01() - .5) * .8 }); });
    if (bed === 'cow') beasts.set('cow', { from: 0, pan: .5 });
    beasts.forEach((b, a) => { const every = SOUNDS.animals[a]; if (!every) return;
      if (a === 'snake') { for (let t = at(b.from) + 1.2; t < s1 - .8; t += every * (.7 + r01() * .6)) proc(t, 'hiss', 1.1, .7); return; }
      if (has(a)) for (let t = at(b.from) + .8 + r01() * 1.5; t < s1 - .6; t += every * (.7 + r01() * .6)) shot(t, a, .2, b.pan); });
    // rides: an engine (or hooves) from the moment someone gets on until they get off or the scene ends
    dirs.forEach(d => { if (d.type !== 'hold' || !d.ride || !SOUNDS.rides[d.prop]) return;
      const off = dirs.find(q => q.type === 'drop' && q.prop === d.prop && q.who === d.who && q.at > d.at), a = at(d.at), b = off ? at(off.at) + .4 : s1;
      if (has(d.prop)) loops.push({ a: Math.trunc(a * SR), b: Math.trunc(b * SR), buf: pick(d.prop), gain: .35 }); else engines.push({ a: Math.trunc(a * SR), b: Math.trunc(b * SR), type: SOUNDS.rides[d.prop], ph: 0, lp: 0, lp2: 0 }); });
    // rain on an umbrella someone holds; a fan turning; steam at a tea stall
    if ((m.includes('rain') || m.includes('storm')) && dirs.some(d => d.type === 'hold' && d.prop === 'umbrella')) proc(s0, 'patter', s1 - s0, .9);
    if (dirs.some(d => d.type === 'hold' && d.prop === 'tablefan')) proc(s0, 'whir', s1 - s0, .8);
    if (sc.set === 'teastall' || sc.set === 'chaatstall') proc(s0, 'steam', s1 - s0, .5);
    // the acting: a hug's rustle, a page turned, a pencil, a broom, a sizzle, a seat taken, a photo, a heart cracking
    dirs.forEach(d => { const l = L[d.at]; if (!l) return; const a = l.a, b = l.b;
      if (d.type === 'act' && (d.act === 'hug' || d.act === 'give' || d.act === 'lean' || d.act === 'wipe')) proc(a + .25, 'rustle', .7, d.act === 'hug' ? 1 : .6);
      if (d.type === 'act' && d.act === 'read') proc(a + .3, 'page', .45);
      if (d.type === 'act' && d.act === 'write') proc(a + .2, 'scratch', Math.max(.6, b - a - .4));
      if (d.type === 'act' && d.act === 'sweep') for (let t = a + .2; t < b - .2; t += .55) proc(t, 'swish', .4);
      if (d.type === 'act' && d.act === 'cook') proc(a + .1, 'sizzle', Math.max(.8, b - a));
      if (d.type === 'act' && d.act === 'photo') shot(a + .55, 'shutter', .45);
      if (d.type === 'pose' && d.pose === 'sit') proc(a + .55, 'seat', .3);
      if (d.type === 'mood' && d.mood === 'heartbroken') { shot(a + .62, 'impact', .25); proc(a + .6, 'crack', .25); } });
    // moments: a text arriving, a journey, a card between scenes
    L.forEach(l => {
      if (l.msg && l.who && l.who !== hero) shot(l.a - .08, 'ding', l.game ? .18 : .3);
      if (l.journey) { shot(l.a + .25, 'whoosh', .22); const kind = SOUNDS.rides[l.journey.ride]; if (kind) engines.push({ a: Math.trunc((l.a + .4) * SR), b: Math.trunc((l.b - .4) * SR), type: kind, ph: 0, lp: 0, lp2: 0 }); }
      if (l.card) shot(l.a - .05, 'whoosh', .14); });
  });
  shots.sort((x, y) => x.at - y.at); procs.sort((x, y) => x.at - y.at);
  const extra = shots.length || loops.length || procs.length || engines.length;
  const any = c => c.rain || c.wind || c.waves || c.fire || c.flames || c.road || c.busy;
  if (!scenes.some(any) && !hits.length && !extra) return null;
  let seed = 0x5f3759df;
  const rand = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 * 2 - 1; };
  const cHi = pole(5200, SR), cLo = pole(420, SR), cWind = pole(380, SR), cSea = pole(900, SR), cBoom = pole(95, SR), cPop = pole(2600, SR);
  const cHit = pole(1800, SR), cStep = pole(260, SR), cKnock = pole(700, SR), cRoad = pole(160, SR), cPass = pole(700, SR), cTalkLo = pole(300, SR), cTalkHi = pole(1300, SR), cRoar = pole(240, SR);
  const st = { hi: 0, hitAt: -1, kind: '', hL: 0, hitLp: 0, stepLp: 0, si: 0, rB: 0, rL: 0, pB: 0, pL: 0, passAt: 0, passPan: 0, passT: -9, tL1: 0, tL2: 0, tR1: 0, tR2: 0, sy: 0, syAt: 0, fB: 0, fL: 0, hL: 0, hR: 0, lL: 0, lR: 0, bL: 0, bR: 0, wL: 0, wR: 0, sL: 0, sR: 0, sbL: 0, sbR: 0, boom: 0, boomB: 0, pop: 0, popAt: 0, popPan: 0, popEnvAt: -1 };
  const fade = Math.trunc(.6 * SR);
  // A footstep is not a thud. A heel lands (a short tap with its weight in the mids, 300 Hz to 3 kHz), the sole rolls with a soft scuff,
  // and the toe touches down a moment later, quieter. Indoors it is a clean tap on wood or tile; outdoors the scuff is gritty and longer.
  // Alternate feet land a little differently, so a walk never sounds like the same knock repeated.
  const cFbHi = pole(1500, SR), cFbLo = pole(260, SR), cScuff = pole(3000, SR), cScuffLo = pole(900, SR), cBody = pole(140, SR);
  Object.assign(st, { fh1: 0, fh1b: 0, fh2: 0, fs1: 0, fs2: 0, fb: 0 });
  function footstep(u, n) {
    const k = st.stepK, foot = k % 2 ? .8 : 1, run = st.kind === 'run', inside = st.inside;
    // band-passed noise for the tap, high-passed noise for the scuff, a whisper of low body (too much of it is what made the old knock)
    st.fh1 += cFbHi * (n - st.fh1); st.fh1b += cFbHi * (st.fh1 - st.fh1b); st.fh2 += cFbLo * (st.fh1b - st.fh2); const tap = (st.fh1b - st.fh2) * 1.8;
    st.fs1 += cScuff * (n - st.fs1); st.fs2 += cScuffLo * (st.fs1 - st.fs2); const scuff = st.fs1 - st.fs2;
    st.fb += cBody * (n - st.fb);
    const toeAt = run ? .045 : .075 + (k % 3) * .008;
    const heel = Math.min(1, u / .002) * Math.exp(-u / (inside ? .016 : .022));
    const toe = u > toeAt ? Math.min(1, (u - toeAt) / .003) * Math.exp(-(u - toeAt) / .014) * .45 : 0;
    const roll = u > .006 ? Math.exp(-(u - .006) / (inside ? .035 : .07)) * Math.min(1, (u - .006) / .012) : 0;
    const v = tap * (heel + toe) * (inside ? 1 : .8) + scuff * roll * (inside ? .12 : .3) + st.fb * heel * .35;
    return v * foot * (run ? .5 : .38);
  }
  // one short sound at a time, shaped from noise
  function hit(i) { while (st.hi < hits.length && i >= Math.trunc(hits[st.hi][0] * SR)) { const h = hits[st.hi]; st.hitAt = Math.trunc(h[0] * SR); st.kind = h[1]; st.inside = !!h[2]; st.stepK = h[3] || 0; st.hi++; }
    if (st.hitAt < 0) return 0; const u = (i - st.hitAt) / SR; if (u > (st.kind === 'bell' ? 1.6 : .5)) return 0; const n = rand();
    if (st.kind === 'slap') { st.hitLp += cHit * (n - st.hitLp); return (n - st.hitLp) * Math.exp(-u / .018) * .55; }
    if (st.kind === 'clap') { st.hitLp += cHit * (n - st.hitLp); return (n - st.hitLp * .6) * Math.exp(-u / .022) * .32; }
    if (st.kind === 'bell') { let v = n * Math.exp(-u / .004) * .2; for (const [f, a, dk] of [[523, .5, .9], [1046, .3, .6], [1443, .22, .45], [2825, .12, .25], [4650, .06, .15]]) v += Math.sin(TAU * f * u + f) * a * Math.exp(-u / dk) * Math.min(1, u / .002); return v * .16; }
    if (st.kind === 'knock') { st.hitLp += cKnock * (n - st.hitLp); return st.hitLp * Math.exp(-u / .03) * 1.4; }
    if (st.kind === 'step' || st.kind === 'run') return footstep(u, n);
    st.stepLp += cStep * .5 * (n - st.stepLp); return st.stepLp * Math.min(1, u / .01) * Math.exp(-u / .14) * 1.6; }
  // one noise-made sound at sample i of its own life (u seconds in, of dur seconds), with its own filter memory
  const P = { hp: pole(3200, SR), mid: pole(1600, SR), lo: pole(420, SR), steam: pole(5000, SR), fan: pole(260, SR) };
  function procVal(e, i) { const u = (i - e.at) / SR, dur = (e.end - e.at) / SR, s = e.st, n = rand();
    const fadeIO = Math.min(1, u / .05, (dur - u) / .08);
    switch (e.kind) {
      case 'rustle': { s.a += P.mid * (n - s.a); s.b += P.lo * (s.a - s.b); const sw = Math.sin(Math.PI * u / dur); return (s.a - s.b) * sw * sw * (.6 + .4 * Math.sin(u * 37)) * .12; }
      case 'page': { s.a += P.hp * (n - s.a); const sw = Math.sin(Math.PI * Math.min(1, u / dur)); return (n - s.a) * sw * Math.pow(u / dur, .5) * .06; }
      case 'scratch': { s.a += P.hp * (n - s.a); const am = Math.max(0, Math.sin(u * 2 * Math.PI * 9)) * (Math.sin(u * 2.3) > -.3 ? 1 : 0); return (n - s.a) * am * fadeIO * .045; }
      case 'swish': { s.a += P.mid * (n - s.a); s.b += P.lo * (s.a - s.b); const sw = Math.sin(Math.PI * u / dur); return (s.a - s.b) * sw * .1; }
      case 'sizzle': { s.a += P.hp * (n - s.a); const crack = Math.abs(rand()) > .997 ? rand() * .5 : 0; return ((n - s.a) * .5 + crack) * fadeIO * .05; }
      case 'seat': { s.a += P.lo * .4 * (n - s.a); return s.a * Math.min(1, u / .01) * Math.exp(-u / .07) * .9; }
      case 'crack': { s.a += P.hp * (n - s.a); return (n - s.a) * Math.exp(-u / .03) * .25 + (Math.abs(rand()) > .985 ? rand() * Math.exp(-u / .08) * .2 : 0); }
      case 'hiss': { s.a += P.steam * (n - s.a); s.b += P.hp * (s.a - s.b); const sw = Math.sin(Math.PI * u / dur); return (s.a - s.b) * sw * .05; }
      case 'patter': { // rain drumming on an umbrella's cloth: many soft taps
        if (Math.abs(rand()) > .9965) s.c = .5 + Math.abs(rand()) * .5; s.c *= .9935; s.a += P.mid * (n * s.c - s.a); return s.a * fadeIO * .5; }
      case 'whir': { s.a += P.fan * (n - s.a); return s.a * (.8 + .2 * Math.sin(u * 2 * Math.PI * 11)) * fadeIO * .5; }
      case 'steam': { s.a += P.steam * (n - s.a); s.b += P.hp * (s.a - s.b); return (s.a - s.b) * (.6 + .4 * Math.sin(u * .9)) * fadeIO * .018; }
    } return 0; }
  // engines from noise: a bike's putter, a scooter's buzz, a car's hum, a bus's growl, hooves on a road
  const EN = { bike: [34, .5, 300], scooter: [52, .55, 420], car: [27, .15, 180], heavy: [21, .45, 150] }, cHoof = pole(900, SR);
  function engineVal(g, i) { const n = rand(), t = (i - g.a) / SR, fade = Math.min(1, t / .6, (g.b - i) / SR / .6);
    if (g.type === 'hooves') { const step = (t * 3.6) % 1, k = step < .5 ? step : step - .5; g.lp += cHoof * (n - g.lp); return g.lp * Math.exp(-k / .025) * 1.1 * fade; }
    const [f, puls, cut] = EN[g.type] || EN.car, wob = 1 + .04 * Math.sin(t * 1.3); g.ph = (g.ph + f * wob / SR) % 1;
    g.lp += pole(cut, SR) * (n - g.lp); g.lp2 += pole(cut * .5, SR) * (g.lp - g.lp2);
    const pulse = (1 - puls) + puls * Math.exp(-g.ph * 7); return g.lp2 * pulse * 1.15 * fade; }
  const live = []; let si2 = 0, pi = 0;
  function extras(i) { let L = 0, R = 0;
    while (si2 < shots.length && shots[si2].at <= i) live.push(shots[si2++]);
    while (pi < procs.length && procs[pi].at <= i) live.push(procs[pi++]);
    for (let k = live.length - 1; k >= 0; k--) { const e = live[k];
      if (e.buf) { const j = i - e.at; if (j >= e.buf.length) { live.splice(k, 1); continue; } const v = e.buf[j] * e.gain; L += v * (1 - e.pan); R += v * (1 + e.pan); }
      else { if (i >= e.end) { live.splice(k, 1); continue; } const v = procVal(e, i) * e.gain; L += v; R += v; } }
    for (const lp of loops) if (i >= lp.a && i < lp.b) { const f = Math.min(1, (i - lp.a) / (SR * .8), (lp.b - i) / (SR * .8)), v = lp.buf[(i - lp.a) % lp.buf.length] * lp.gain * f; L += v; R += v; }
    for (const g of engines) if (i >= g.a && i < g.b) { const v = engineVal(g, i) * .11; L += v; R += v; }
    return [L, R]; }
  return function next(i) {
    const ex = extra ? extras(i) : null;
    const h = hits.length ? hit(i) : 0;
    while (st.si < scenes.length - 1 && i >= scenes[st.si].b) st.si++;
    const c = scenes[st.si]; if (!c || i < c.a) return ex ? [h + ex[0], h + ex[1]] : [h, h];
    if (!any(c)) return ex ? [h + ex[0], h + ex[1]] : [h, h];
    const e = Math.min(1, (i - c.a) / fade, (c.b - i) / fade), t = i / SR;
    const nL = rand(), nR = rand(); let L = 0, R = 0;
    if (c.rain) {
      // rain: white noise with the lows and the very highs taken off, a little different in each ear
      st.hL += cHi * (nL - st.hL); st.hR += cHi * (nR - st.hR); st.lL += cLo * (st.hL - st.lL); st.lR += cLo * (st.hR - st.lR);
      const g = c.storm ? .07 : .053; L += (st.hL - st.lL) * g; R += (st.hR - st.lR) * g;
    }
    if (c.storm) {
      // thunder: a low rumble that starts a moment after each lightning flash on screen (flashes repeat every 5.2 s)
      const ph = (t + 1.3) % 5.2, u = ph - .45;
      const env = u > 0 ? Math.min(1, u / .12) * Math.exp(-u / 1.4) : 0;
      st.boomB = st.boomB * .9995 + rand() * .03; st.boom += cBoom * (st.boomB - st.boom);
      const v = st.boom * env * .15; L += v; R += v;
    }
    if (c.wind) {
      // wind: slow brown noise that swells and falls
      st.bL = st.bL * .9992 + nL * .02; st.bR = st.bR * .9992 + nR * .02; st.wL += cWind * (st.bL - st.wL); st.wR += cWind * (st.bR - st.wR);
      const sw = .45 + .55 * Math.pow(Math.sin(TAU * t / 9.5 + 1.1) * .5 + .5, 2); L += st.wL * sw * .062; R += st.wR * sw * .062;
    }
    if (c.waves) {
      // the sea: a wave breaks every seven seconds or so, then pulls back
      st.sbL = st.sbL * .998 + nL * .05; st.sbR = st.sbR * .998 + nR * .05; st.sL += cSea * (st.sbL - st.sL); st.sR += cSea * (st.sbR - st.sR);
      const p = Math.max(0, ((t - c.s0) % 7.3) / 7.3), swell = p < .3 ? Math.pow(p / .3, 1.6) : Math.exp(-(p - .3) * 4.5);
      L += st.sL * (.12 + .88 * swell) * .088; R += st.sR * (.12 + .88 * swell) * .088;
    }
    if (c.fire) {
      // fireworks: a soft thump and a crackle, now and then, from the left or the right
      if (i >= st.popAt) { st.popEnvAt = i; st.popPan = rand() * .7; st.popAt = i + Math.trunc((1.1 + Math.abs(rand()) * 1.6) * SR); }
      const u = (i - st.popEnvAt) / SR;
      if (u >= 0 && u < 1.4) { st.pop += cPop * (nL - st.pop); const thump = Math.exp(-u / .05) * .7, crackle = (Math.abs(rand()) > .985 ? rand() : 0) * Math.exp(-u / .5) * .5;
        const v = (st.pop * thump + crackle) * .16; L += v * (1 - st.popPan); R += v * (1 + st.popPan); }
    }
    if (c.road) {
      // traffic: a low hum of the road, and now and then something going past from one side to the other
      st.rB = st.rB * .999 + nL * .03; st.rL += cRoad * (st.rB - st.rL); L += st.rL * .034; R += st.rL * .034;
      if (i >= st.passAt) { st.passT = t; st.passPan = rand() > 0 ? 1 : -1; st.passAt = i + Math.trunc((4 + Math.abs(rand()) * 5) * SR); }
      const u = (t - st.passT) / 2.6; if (u >= 0 && u < 1) { st.pB = st.pB * .995 + nR * .05; st.pL += cPass * (st.pB - st.pL); const sw = Math.sin(u * Math.PI), pan = st.passPan * (u * 2 - 1);
        const v = st.pL * sw * sw * .07; L += v * (1 - pan); R += v * (1 + pan); }
    }
    if (c.busy) {
      // people talking: voice-coloured noise that comes and goes at the speed of speech, different in each ear
      st.tL1 += cTalkHi * (nL - st.tL1); st.tL2 += cTalkLo * (st.tL1 - st.tL2); st.tR1 += cTalkHi * (nR - st.tR1); st.tR2 += cTalkLo * (st.tR1 - st.tR2);
      if (i >= st.syAt) { st.sy = .3 + Math.abs(rand()) * .7; st.syAt = i + Math.trunc((.12 + Math.abs(rand()) * .25) * SR); }
      const v = .075 * (.6 + .4 * st.sy); L += (st.tL1 - st.tL2) * v; R += (st.tR1 - st.tR2) * v * (1.2 - .4 * st.sy);
    }
    if (c.flames) {
      // fire: a low roar with sharp little cracks
      st.fB = st.fB * .998 + nL * .04; st.fL += cRoar * (st.fB - st.fL); const crack = Math.abs(rand()) > .9993 ? rand() * .14 : 0; L += st.fL * .07 + crack; R += st.fL * .07 + crack * .7;
    }
    return ex ? [L * e + h + ex[0], R * e + h + ex[1]] : [L * e + h, R * e + h];
  };
}
