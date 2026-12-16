// Scriptly: the studio page. The text on the left is the film on the right, redrawn as you type.
// The same plan (Story.buildFilm) feeds the preview here and the exporter, so what you watch is what is saved.
'use strict';
const $ = id => document.getElementById(id), S = window.Story;
const NAR = '#b4a5ff', COLORS = ['#ff8fa3', '#7fd6c2', '#ffd98a', '#9cc3e6', '#f6a57a', '#a3e09a', '#e7a5ff'];
const placeKeys = () => Object.keys(S.places), placeWord = k => S.places[k].words[0];
const LIGHTS = ['day', 'evening', 'night', 'rain', 'rain, evening', 'rain, night'];
const SAMPLE = `# Kal Bhi Baarish Hogi
[bus stop, rain, evening]
बारिश वाली उस शाम, मैं बस स्टॉप पर अकेला खड़ा था।
छतरी घर पर भूल आया था, और बस हमेशा की तरह लेट थी।
तभी वो आई। नीली छतरी, हाथ में किताबें, और चेहरे पर झुंझलाहट।
उसने बिना कुछ कहे, छतरी थोड़ी सी मेरी तरफ़ झुका दी।
Aman: थैंक यू।
Riya: ज़्यादा ख़ुश मत हो, किताबें भीग रही थीं!

[cafe]
अगले दिन, कैंटीन में वो फिर मिली।
Riya: [laughter] तुम फिर छतरी भूल आए?
Aman: सच कहूँ? जान बूझकर।

[terrace, night]
उस दिन के बाद, मैंने कभी छतरी नहीं ख़रीदी।
`;
const st = { id: null, text: '', settings: { cast: {}, narrator: {} }, durs: {}, voices: [], voiceStudio: false, projects: [], story: null, film: null, t: 0, playing: false,
  buffers: {}, loading: {}, music: null, job: null, result: null, sample: false, ready: false };
const text = $('text'), paper = $('paper'), gutter = $('gutter'), stageFrame = $('film');
const api = (path, body) => fetch(path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json());
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const mmss = t => { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const safe = k => k.replace(/[^A-Za-z0-9_-]/g, '_');
const colorOf = name => name == null ? NAR : COLORS[Math.max(0, st.story.cast.indexOf(name)) % COLORS.length];
const sceneGlow = sc => (sc.mood || []).includes('night') ? '#6570e0' : (sc.mood || []).includes('rain') ? '#5f8fd6' : (S.places[sc.set] || {}).glow || '#ff4f7b';

// a shadow filter the character drawings ask for
document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute"><defs><filter id="sh"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-opacity=".25"/></filter></defs></svg>');

// ---------------- voices ----------------
const isFemaleVoice = v => S.nameKind(v.name).female;
function voiceFor(name) {
  const own = name == null ? st.settings.narrator.voice : (st.settings.cast[name] || {}).voice;
  if (own && st.voices.some(v => v.id === own)) return own;
  if (!st.voices.length) return null;
  const wantF = name == null ? false : S.nameKind(name).female;
  return (st.voices.find(v => isFemaleVoice(v) === wantF) || st.voices[0]).id;
}
const voiceName = id => (st.voices.find(v => v.id === id) || {}).name;

// ---------------- sound: each line's recording, played at its moment ----------------
let ctx = null; const live = [];
function audio() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); return ctx; }
function loadBuffer(key) {
  if (st.buffers[key] || st.loading[key] || !st.id) return;
  st.loading[key] = fetch(`/projects/${st.id}/audio/${safe(key)}.wav`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => audio().decodeAudioData(b))
    .then(buf => { st.buffers[key] = buf; delete st.loading[key]; lips(); }).catch(() => { delete st.loading[key]; });
}
// how wide the mouth opens on every frame: the loudness of the voice, quick to open and slower to close
function lips() {
  const f = st.film; if (!f) return; const n = Math.ceil(f.DURATION * 30) + 2, v = new Float32Array(n); let any = false;
  for (const L of f.lines) { const b = st.buffers[L.key]; if (!b || !L.voiced) continue; any = true;
    const d = b.getChannelData(0), hop = Math.floor(b.sampleRate / 30), k0 = Math.floor(L.a * 30);
    for (let i = 0; i * hop < d.length; i++) { let s = 0; const e = Math.min(d.length, (i + 1) * hop); for (let j = i * hop; j < e; j++) s += d[j] * d[j]; if (k0 + i < n) v[k0 + i] = Math.sqrt(s / hop); } }
  if (!any) { f.venv = null; return; }
  const loud = Array.from(v).filter(x => x > .004).sort((a, b) => a - b), ref = loud.length ? loud[Math.floor(loud.length * .95)] : 1; let a = 0;
  f.venv = Array.from(v, x => { const s = Math.min(1, x / ref); a = s > a ? s : a * .55 + s * .45; return Math.round(a * 99); });
  if (st.ready) stageFrame.contentWindow.loadFilm(f), draw();
}
function stopSound() { live.splice(0).forEach(s => { try { s.stop(); } catch (e) {} }); if (st.musicEl) st.musicEl.pause(); }
function startSound(t0) {
  const c = audio(); c.resume(); const now = c.currentTime + .03;
  for (const L of st.film.lines) { const b = st.buffers[L.key]; if (!b || !L.voiced || L.a + b.duration <= t0) continue;
    const src = c.createBufferSource(); src.buffer = b; src.connect(c.destination); src.start(now + Math.max(0, L.a - t0), Math.max(0, t0 - L.a)); live.push(src); }
  if (st.musicEl) { st.musicEl.volume = .22; st.musicEl.currentTime = st.musicEl.duration ? t0 % st.musicEl.duration : 0; st.musicEl.play().catch(() => {}); }
}

// ---------------- the plan ----------------
let saveTimer = 0;
function plan() {
  st.story = S.parseStory(st.text);
  const cast = {}; st.story.cast.forEach(n => cast[n] = { voice: voiceFor(n), look: (st.settings.cast[n] || {}).look });
  st.film = S.buildFilm(st.story, { cast, narrator: { voice: voiceFor(null), as: st.settings.narrator.as }, durs: st.durs, format: st.settings.format });
  const tall = st.film.format === 'short'; $('show').classList.toggle('tall', tall); $('shape').classList.toggle('tall', tall); $('shape').setAttribute('aria-label', tall ? 'Make it a long video' : 'Make it a Short');
  st.film.lines.forEach(L => { if (L.voiced) loadBuffer(L.key); });
  st.t = Math.min(st.t, st.film.DURATION);
  $('title').textContent = st.film.title;
  if (st.ready) { lips(); stageFrame.contentWindow.loadFilm(st.film); }
  drawPaper(); drawStrip(); drawCast(); drawGo(); draw();
}
function edited() { st.sample = false; pause(); st.text = text.value; plan(); clearTimeout(saveTimer); saveTimer = setTimeout(save, 500); }
function save() { return api('/api/save', { id: st.id, title: st.film ? st.film.title : 'Story', text: st.text, settings: st.settings }).then(r => { if (!st.id) { st.id = r.id; refreshPages(); } st.id = r.id; }); }
function setLine(row, value, insert) { const rows = st.text.split('\n'); if (insert) rows.splice(row, 0, value); else rows[row] = value; text.value = st.text = rows.join('\n'); edited(); }

// ---------------- the diary page ----------------
function drawPaper() {
  const rows = st.text.split('\n'), sceneRow = {}, lineRow = {};
  const holdRow = {}; st.story.scenes.forEach(sc => { if (!sc.auto) sceneRow[sc.row] = sc; sc.dirs.forEach(d => holdRow[d.row] = d); }); st.film.lines.forEach(L => lineRow[L.row] = L);
  paper.innerHTML = rows.map((raw, i) => { const s = raw.trim(); let cls = '', html = esc(raw) || '​', style = '';
    if (s[0] === '#') cls = 'h1';
    else if (sceneRow[i]) { cls = 'tag' + (sceneRow[i].known ? '' : ' lost'); style = `--c:${sceneGlow(sceneRow[i])}`; html = esc(raw).replace(/(\[[^\]]*\])/, '<span>$1</span>'); }
    else if (holdRow[i]) { cls = 'hold'; html = html.replace(/^(\s*\S+)/, `<span class="who" style="--c:${colorOf(holdRow[i].who)}">$1</span>`); }
    else if (lineRow[i]) { const L = lineRow[i];
      if (L.who) html = html.replace(/^(\s*[^:：]+[:：])/, `<span class="who" style="--c:${colorOf(L.who)}">$1</span>`);
      html = html.replace(/(\[[a-z-]+\])/gi, '<span class="fx">$1</span>').replace(/(\|.*)$/, '<span class="cap">$1</span>'); }
    return `<div class="ln ${cls}" data-row="${i}" style="${style}">${html}</div>`; }).join('');
  syncPaper();
  gutter.innerHTML = '';
  st.film.lines.forEach(L => { const ln = paper.children[L.row]; if (!ln) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = L.voiced ? 'voiced' : ''; b.style.top = (ln.offsetTop + 4) + 'px'; b.style.setProperty('--c', colorOf(L.who));
    b.title = L.voiced ? 'Play from this line' : 'This line has no voice yet. Play from here'; b.innerHTML = '<i></i>'; b.dataset.n = L.n;
    b.onclick = () => { seek(L.a + .02); play(); }; gutter.appendChild(b); });
}
function syncPaper() { paper.style.paddingRight = (18 + text.offsetWidth - text.clientWidth) + 'px'; const y = -text.scrollTop; paper.style.transform = gutter.style.transform = `translateY(${y}px)`; }
text.addEventListener('input', edited); text.addEventListener('scroll', syncPaper); new ResizeObserver(() => { if (st.film) drawPaper(); }).observe(text);
function insertAtLineEnd(s) { const p = text.selectionStart, end = st.text.indexOf('\n', p), at = end < 0 ? st.text.length : end;
  text.value = st.text.slice(0, at) + s + st.text.slice(at); text.focus(); text.selectionStart = text.selectionEnd = at + s.length; edited(); }
$('addScene').onclick = () => { const used = st.story.scenes.map(sc => sc.set), next = placeKeys().find(k => !used.includes(k)) || 'terrace'; insertAtLineEnd(`\n\n[${placeWord(next)}]\n`); };
$('addHold').onclick = () => { const c = st.story.cast, name = c.length ? c[c.length - 1] : 'Riya', used = st.story.scenes.flatMap(sc => sc.dirs.map(d => d.prop)), things = [['umbrella', 'an umbrella'], ['cup', 'chai'], ['phone', 'a phone'], ['book', 'a book'], ['newspaper', 'a newspaper'], ['flower', 'a flower'], ['gift', 'a gift']];
  insertAtLineEnd(`\n${name} has ${(things.find(x => !used.includes(x[0])) || things[0])[1]}`); };
$('addSpeak').onclick = () => { const c = st.story.cast, name = c.length ? c[c.length > 1 ? (st.film.lines.length && st.film.lines[st.film.lines.length - 1].who === c[0] ? 1 : 0) : 0] : 'Riya'; insertAtLineEnd(`\n${name}: `); };

// ---------------- the scene strip ----------------
const strip = $('strip');
function drawStrip() {
  strip.innerHTML = '';
  st.film.scenes.forEach((sc, i) => { const src = st.story.scenes[i], d = document.createElement('div'), span = sc.s1 - sc.s0;
    d.className = 'scene'; d.style.flex = `${Math.max(span, 1.5)} 1 0`; d.style.setProperty('--c', sceneGlow(sc)); d.dataset.i = i;
    const rainy = sc.mood.includes('rain'), hour = ['evening', 'night'].find(l => sc.mood.includes(l)), light = rainy ? (hour ? 'rain, ' + hour : 'rain') : hour || 'day';
    d.innerHTML = `<div class="names"><button type="button" class="place" title="Change the place">${(S.places[sc.set] || {}).name || sc.set}</button><button type="button" class="light" title="Change the light">${(light[0].toUpperCase() + light.slice(1)).replace(', ', ' \u00B7 ')}</button></div><div class="ticks">`
      + sc.lines.map(L => `<i class="${L.voiced ? '' : 'silent'}" style="left:${(L.a - sc.s0) / span * 100}%;width:${(L.b - L.a) / span * 100}%;--c:${colorOf(L.who)}"></i>`).join('') + '</div>';
    const retag = (place, lt) => { const tag = `[${place}${lt === 'day' ? '' : ', ' + lt}]`; setLine(src.row, tag, src.auto); };
    const placeNow = placeWord(sc.set in S.places ? sc.set : 'room');
    d.querySelector('.place').onclick = e => { e.stopPropagation(); const ks = placeKeys(); retag(placeWord(ks[(ks.indexOf(sc.set) + 1) % ks.length]), light); };
    d.querySelector('.light').onclick = e => { e.stopPropagation(); retag(placeNow, LIGHTS[(LIGHTS.indexOf(light) + 1) % LIGHTS.length]); };
    strip.appendChild(d); });
  const h = document.createElement('div'); h.className = 'head'; h.id = 'head'; strip.appendChild(h);
}
function timeAtX(x) { const f = st.film, els = [...strip.querySelectorAll('.scene')]; if (!els.length) return 0;
  const r0 = strip.getBoundingClientRect(); x -= r0.left;
  for (let i = 0; i < els.length; i++) { const e = els[i], sc = f.scenes[i], nextLeft = i < els.length - 1 ? els[i + 1].offsetLeft : Infinity;
    if (x < nextLeft || i === els.length - 1) { const p = Math.min(1, Math.max(0, (x - e.offsetLeft) / e.offsetWidth)); return i === els.length - 1 && x > e.offsetLeft + e.offsetWidth ? f.endStart : sc.s0 + p * (sc.s1 - sc.s0); } }
  return 0; }
function xAtTime(t) { const f = st.film, els = [...strip.querySelectorAll('.scene')]; if (!els.length) return 0;
  for (let i = els.length - 1; i >= 0; i--) { const sc = f.scenes[i]; if (t >= sc.s0) return els[i].offsetLeft + Math.min(1, (t - sc.s0) / (sc.s1 - sc.s0)) * els[i].offsetWidth; }
  return 0; }
let scrub = false;
strip.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; scrub = true; strip.setPointerCapture(e.pointerId); pause(); seek(timeAtX(e.clientX)); });
strip.addEventListener('pointermove', e => { if (scrub) seek(timeAtX(e.clientX)); });
strip.addEventListener('pointerup', () => scrub = false); strip.addEventListener('pointercancel', () => scrub = false);

// ---------------- who speaks ----------------
function faceSvg(look) { const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '-128 -800 256 256');
  const P = person(s, Object.assign({}, look)); pose(P, { x: 0, y: 20, scale: 1, smile: .55 }, 0); return s; }
function cycleVoice(cur) { if (!st.voices.length) return null; const i = st.voices.findIndex(v => v.id === cur); return st.voices[(i + 1) % st.voices.length].id; }
function drawCast() {
  const box = $('cast'); box.innerHTML = '';
  const card = (color, face, name, small, pills) => { const d = document.createElement('div'); d.className = 'who-card'; d.style.setProperty('--c', color);
    d.appendChild(face); const n = document.createElement('div'); n.className = 'nm'; n.innerHTML = esc(name) + (small ? `<small>${esc(small)}</small>` : ''); d.appendChild(n);
    const ps = document.createElement('div'); ps.className = 'pills'; pills.forEach(p => ps.appendChild(p)); d.appendChild(ps); box.appendChild(d); };
  const pill = (label, title, fn, none) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pill' + (none ? ' none' : ''); b.textContent = label; b.title = title; b.onclick = fn; return b; };
  const silent = name => st.film.lines.filter(L => L.who === name && !L.voiced).length;
  const vPill = name => { const v = voiceFor(name); return pill(v ? '♪ ' + voiceName(v) : 'no voice yet', 'Change the voice', () => {
    const nx = cycleVoice(v); if (!nx) return refresh(); if (name == null) st.settings.narrator.voice = nx; else (st.settings.cast[name] = st.settings.cast[name] || {}).voice = nx; plan(); save(); }, !v); };
  // the storyteller
  const tf = document.createElement('div'); tf.className = 'face tell'; tf.textContent = '“';
  const pills = [vPill(null)];
  if (st.story.cast.length) pills.push(pill('is ' + st.film.hero, 'Who is telling the story', () => { const c = st.story.cast; st.settings.narrator.as = c[(c.indexOf(st.film.hero) + 1) % c.length]; plan(); save(); }));
  card(NAR, tf, 'Storyteller', silent(null) ? `${silent(null)} silent` : '', pills);
  st.story.cast.forEach(name => { const p = st.film.people[name], f = document.createElement('button'); f.type = 'button'; f.className = 'face'; f.title = 'Change the clothes'; f.appendChild(faceSvg(p.look));
    f.onclick = () => { (st.settings.cast[name] = st.settings.cast[name] || {}).look = p.lookIndex + 1; plan(); save(); };
    card(colorOf(name), f, name, silent(name) ? `${silent(name)} silent` : '', [vPill(name)]); });
}

// ---------------- the one button: voice, then film, then watch ----------------
const go = $('go');
// what the finished video was made from: if the story still matches it, the button offers to watch it
const sigOf = f => S.hash(JSON.stringify([f.title, f.scenes.map(sc => [sc.set, sc.mood, sc.here]), f.lines.map(L => [L.key, L.rom, Math.round(L.a * 100)]), Object.values(f.people).map(p => p.lookIndex), f.scenes.map(sc => sc.holds), f.format, st.music]));
const resultNow = () => st.film.format === 'short' ? st.resultShort : st.result;
function goState() {
  const f = st.film, j = st.job, need = f.lines.filter(L => L.voice && !L.voiced), mute = f.lines.filter(L => !L.voice);
  if (j && j.running) return { busy: true, pct: j.total ? j.done / j.total : 0, label: j.kind === 'voice' ? (st.redo ? 'A new take' : 'Finding the voice') : (st.film.format === 'short' ? 'Making the Short' : 'Making the film'),
    sub: j.kind === 'voice' ? `${Math.min(j.done + 1, j.total)} of ${j.total}` : `${j.note} · ${Math.round((j.total ? j.done / j.total : 0) * 100)}%` };
  if (!f.lines.length) return { off: true, label: 'Write a story', sub: 'The film appears as you type' };
  const err = j && j.error ? j.error : null;
  if (mute.length || need.length) { let sub = err || `${need.length + mute.length} ${need.length + mute.length === 1 ? 'line is' : 'lines are'} still silent`;
    if (!st.voiceStudio) sub = 'Voice Studio is closed. Open it, then press here.'; else if (!st.voices.length) sub = 'Voice Studio has no saved voice yet.';
    return { act: 'voice', label: 'Give it a voice', sub }; }
  const short = f.format === 'short', r = resultNow();
  if (r && r.sig === sigOf(f)) return { act: 'watch', done: true, label: short ? 'Watch the Short' : 'Watch the film', sub: 'Saved in 1 Videos › ' + (short ? 'Shorts' : 'Long Videos') };
  if (short) return { act: 'film', label: 'Make the Short', sub: err || (f.DURATION > 180 ? `${mmss(f.DURATION)} is too long for a Short: 3:00 is the limit` : `${mmss(f.DURATION)} tall video, with text to paste`) };
  return { act: 'film', label: 'Make the film', sub: err || `${mmss(f.DURATION)} long, with thumbnail and subtitles` };
}
function drawGo() { const g = goState(); go.className = 'go' + (g.busy ? ' busy' : '') + (g.done ? ' done' : ''); go.disabled = !!g.off;
  $('goLabel').textContent = g.label; $('goSub').textContent = g.sub || ''; $('goFill').style.width = g.busy ? (g.pct * 100).toFixed(1) + '%' : '0%';
  const f = st.film, silent = f.lines.filter(L => !L.voiced).length;
  $('say').innerHTML = f.lines.length ? `<b>${f.scenes.length}</b> ${f.scenes.length === 1 ? 'scene' : 'scenes'} · <b>${mmss(f.DURATION)}</b>` + (silent ? ` · ${silent} silent` : ' · every line has a voice') : ''; }
go.onclick = async () => { const g = goState(); if (g.busy || g.off) return;
  await save();
  if (g.act === 'voice') { await refresh(); if (!st.voices.length) return drawGo(); plan();
    const lines = st.film.lines.filter(L => L.voice && !L.voiced).map(L => ({ key: L.key, voice: L.voice, dev: L.dev }));
    if (!lines.length) return; pause(); await api('/api/voice', { id: st.id, lines }); poll(); }
  else if (g.act === 'film') { pause(); await api('/api/render', { id: st.id, film: Object.assign({}, st.film, { sig: sigOf(st.film) }) }); poll(); }
  else if (g.act === 'watch') api('/api/reveal', { path: resultNow().video, play: true }); };
let pollTimer = 0;
function poll() { clearTimeout(pollTimer); api('/api/job').then(j => { st.job = j;
  if (j.running) pollTimer = setTimeout(poll, 350);
  else { if (j.kind === 'voice' && j.result) { st.durs = j.result.durs; if (st.redo) { delete st.buffers[st.redo]; st.redo = null; } plan(); } if (j.kind === 'render' && j.result && j.id === st.id) { if (j.result.short) st.resultShort = j.result; else st.result = j.result; } }
  drawGo(); placeRetake(); }); }

// ---------------- playing ----------------
let clock0 = 0, raf = 0;
function draw() {
  const f = st.film; if (!f) return; const t = st.t;
  if (st.ready) stageFrame.contentWindow.seek(t);
  $('ring').style.strokeDasharray = `${Math.min(100, t / f.DURATION * 100)} 100`;
  $('clock').innerHTML = `${mmss(t)} <i>/ ${mmss(f.DURATION)}</i>`;
  let si = 0; f.scenes.forEach((sc, i) => { if (t >= sc.s0) si = i; });
  const sc = f.scenes[si]; if (sc) document.documentElement.style.setProperty('--glow', sceneGlow(sc));
  strip.querySelectorAll('.scene').forEach((e, i) => e.classList.toggle('now', i === si && t < f.endStart));
  const h = $('head'); if (h) h.style.left = xAtTime(t) + 'px';
  let cur = -1; f.lines.forEach(L => { if (t >= L.a - .06 && t < L.b + .3) cur = L.n; });
  const row = cur >= 0 ? f.lines[cur].row : -1;
  if (draw.row !== row || draw.paper !== paper.firstChild || draw.was !== st.playing) { draw.was = st.playing; paper.querySelectorAll('.now').forEach(e => e.classList.remove('now')); gutter.querySelectorAll('.now').forEach(e => e.classList.remove('now'));
    if (row >= 0 && paper.children[row]) { paper.children[row].classList.add('now'); const b = gutter.querySelector(`[data-n="${cur}"]`); if (b) b.classList.add('now');
      if (st.playing) { const ln = paper.children[row], top = ln.offsetTop, vis = text.clientHeight; if (top < text.scrollTop + 20 || top > text.scrollTop + vis - 90) text.scrollTop = Math.max(0, top - vis / 3); } }
    draw.row = row; draw.paper = paper.firstChild; placeRetake(); }
  const beat = st.playing && f.venv ? (f.venv[Math.floor(t * 30)] || 0) / 99 : 0; document.documentElement.style.setProperty('--beat', beat.toFixed(2));
}
function seek(t) { st.t = Math.min(Math.max(0, t), st.film.DURATION); if (st.playing) { stopSound(); clock0 = performance.now() - st.t * 1000; startSound(st.t); } draw(); }
function tick() { if (!st.playing) return; st.t = (performance.now() - clock0) / 1000;
  if (st.t >= st.film.DURATION) { if (st.sample) { st.t = 0; clock0 = performance.now(); } else { st.t = st.film.DURATION; pause(); return; } }
  draw(); raf = requestAnimationFrame(tick); }
function play() { if (st.playing || !st.film || !st.film.lines.length) return; if (st.t >= st.film.DURATION - .05) st.t = 0; st.playing = true; $('stage').classList.add('playing'); $('play').setAttribute('aria-label', 'Pause');
  clock0 = performance.now() - st.t * 1000; startSound(st.t); raf = requestAnimationFrame(tick); }
function pause() { if (!st.playing) return; st.playing = false; $('stage').classList.remove('playing'); $('play').setAttribute('aria-label', 'Play'); cancelAnimationFrame(raf); stopSound(); draw(); }
$('stage').addEventListener('click', e => { if (e.target.closest('.song')) return; st.sample = false; st.playing ? pause() : play(); });
document.addEventListener('keydown', e => { if (e.code === 'Space' && document.activeElement !== text && !e.target.closest('button')) { e.preventDefault(); st.sample = false; st.playing ? pause() : play(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

// ---------------- wide film or tall Short ----------------
$('shape').onclick = e => { e.stopPropagation(); pause(); const flip = () => { st.settings.format = st.film.format === 'short' ? 'long' : 'short'; plan(); save(); };
  document.startViewTransition ? document.startViewTransition(flip) : flip(); };

// ---------------- a new take of one line: shown on the line you are on, when it has a voice ----------------
const retake = $('retake');
function placeRetake() { const f = st.film, busy = st.job && st.job.running, L = !st.playing && !busy && f ? f.lines.find(x => x.row === draw.row) : null, ln = L && L.voiced && st.voiceStudio ? paper.children[L.row] : null;
  retake.hidden = !ln; if (ln) { retake.style.top = (ln.offsetTop + ln.offsetHeight - text.scrollTop - 31) + 'px'; retake.dataset.n = L.n; } }
retake.onclick = async () => { const L = st.film.lines[+retake.dataset.n]; if (!L) return; st.redo = L.key; retake.hidden = true;
  await save(); await api('/api/voice', { id: st.id, lines: [{ key: L.key, voice: L.voice, dev: L.dev, redo: true }] }); poll(); };
text.addEventListener('scroll', placeRetake);

// ---------------- a song under the story ----------------
function setMusic(name) { st.music = name; $('song').classList.toggle('has', !!name); $('songName').textContent = name ? 'Song added · remove' : 'Add a song';
  if (st.musicEl) { st.musicEl.pause(); st.musicEl = null; } if (name) { st.musicEl = new Audio(`/projects/${st.id}/${name}?${Date.now()}`); st.musicEl.loop = true; } }
async function sendSong(file) { await save(); const r = await fetch(`/api/music?id=${st.id}&name=${encodeURIComponent(file ? file.name : 'x.mp3')}`, { method: 'POST', body: file || '' }).then(r => r.json()); if (!r.error) { setMusic(r.music); drawGo(); } }
$('song').onclick = e => { e.stopPropagation(); st.music ? sendSong(null) : $('songFile').click(); };
$('songFile').onchange = e => { if (e.target.files[0]) sendSong(e.target.files[0]); e.target.value = ''; };
let dragN = 0; const stage = $('stage');
addEventListener('dragenter', e => { if ([...e.dataTransfer.types].includes('Files')) { dragN++; stage.classList.add('dragging'); } });
addEventListener('dragleave', () => { if (--dragN <= 0) { dragN = 0; stage.classList.remove('dragging'); } });
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); dragN = 0; stage.classList.remove('dragging'); const f = e.dataTransfer.files[0]; if (f && /\.(mp3|wav|m4a|ogg|flac)$/i.test(f.name)) sendSong(f); });

// ---------------- stories ----------------
function refreshPages() { return api('/api/state').then(s => { st.projects = s.projects; drawPages(); }); }
function drawPages() { const box = $('pages'); box.innerHTML = '';
  st.projects.filter(p => p.id[0] !== '_').forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.className = p.id === st.id ? 'on' : '';
    const t = document.createElement('span'); t.textContent = p.title; b.appendChild(t); b.onclick = () => p.id !== st.id && save().then(() => open(p.id));
    if (p.id === st.id) { const bin = document.createElement('span'); bin.className = 'bin'; bin.title = 'Hold to delete this story'; bin.setAttribute('role', 'button'); bin.setAttribute('aria-label', 'Hold to delete this story');
      bin.innerHTML = '<svg viewBox="0 0 20 20"><path d="M5,6 h10 l-1,11 h-8z M3,6 h14 M8,3 h4 v3 M8.5,9 v5 M11.5,9 v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      let timer = 0; const stop = () => { clearTimeout(timer); b.classList.remove('going'); };
      bin.onpointerdown = e => { e.stopPropagation(); b.classList.add('going'); timer = setTimeout(() => { stop(); removeStory(p.id); }, 950); };
      bin.onpointerup = bin.onpointerleave = bin.onpointercancel = stop; bin.onclick = e => e.stopPropagation(); b.appendChild(bin); }
    box.appendChild(b); });
  const n = document.createElement('button'); n.type = 'button'; n.className = 'new'; n.textContent = '+ New story'; n.onclick = () => save().then(() => fresh('# Nayi Kahani\n[terrace, evening]\n')); box.appendChild(n); }
// deletes the story's text and voices; finished videos stay where they are
async function removeStory(id) { pause(); clearTimeout(saveTimer); await api('/api/delete', { id }); st.id = null; await refresh();
  const mine = st.projects.filter(p => p.id[0] !== '_'); if (mine.length) open(mine[0].id); else { st.sample = true; fresh(SAMPLE); } }
function show(p) { pause(); st.id = p.id; st.text = text.value = p.text; st.settings = Object.assign({ cast: {}, narrator: {} }, p.settings || {}); st.settings.cast = st.settings.cast || {}; st.settings.narrator = st.settings.narrator || {};
  st.durs = p.durs || {}; st.buffers = {}; st.result = p.result || null; st.resultShort = p.resultShort || null; st.music = p.music || null; st.t = 0; text.scrollTop = 0; plan(); setMusic(p.music || null); drawGo(); drawPages(); }
function open(id) { return api('/api/project?id=' + encodeURIComponent(id)).then(show); }
function fresh(body) { show({ id: null, text: body, settings: {}, durs: {} }); return save().then(refreshPages).then(() => { text.focus(); text.selectionStart = text.selectionEnd = text.value.length; }); }
function refresh() { return api('/api/state').then(s => { st.voices = s.voices; st.voiceStudio = s.voiceStudio; st.projects = s.projects; st.job = s.job; }); }

// ---------------- start ----------------
function stageReady() { if (st.ready || !stageFrame.contentWindow || !stageFrame.contentWindow.loadFilm) return; st.ready = true; if (st.film) { stageFrame.contentWindow.loadFilm(st.film); draw(); if (st.sample) play(); } }
addEventListener('message', e => { if (e.data && e.data.stage === 'ready') stageReady(); }); stageFrame.addEventListener('load', stageReady);
addEventListener('resize', () => { if (st.film) draw(); });
// the dots beside the lines are placed by measuring the text, so measure again once the real fonts are in
document.fonts.ready.then(() => { if (st.film) { drawPaper(); draw(); } }); document.fonts.addEventListener('loadingdone', () => { if (st.film) { drawPaper(); draw(); } });
refresh().then(() => { const mine = st.projects.filter(p => p.id[0] !== '_');
  if (mine.length) return open(mine[0].id); st.sample = true; return fresh(SAMPLE).then(() => { st.sample = true; text.blur(); }); })
  .then(() => { stageReady(); if (st.job && st.job.running) poll(); if (st.sample && st.ready) play(); });
// Voice Studio may be opened after this page: look again when the window gets attention
addEventListener('focus', () => refresh().then(() => { if (st.film && !(st.job && st.job.running)) { drawCast(); drawGo(); } }));
