/* The engine for the nine passage games. Each game file adds one object to GAMES; art.js draws.
   Text is always a pair [English, Ukrainian]. A Bible quotation is {q:[en, uk], r:[reference, reference]}, copied word for word (NASB 1995, Огієнко). */
const SET = window.SET || {}; // games/stories/ uses this engine too and sets its own words, sounds and links before loading it
const GAMES = [], $ = s => document.querySelector(s), H = 400;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const SITE = 'https://eku279.github.io', NEW = location.hostname === 'eku279.github.io' ? '' : ' target="_blank" rel="noopener"'; // on the site itself the lesson opens in the same tab

/* ---------- language and saving ---------- */
let lang = 'uk', done = {};
try { done = JSON.parse(localStorage.getItem('passage-games') || '{}') || {}; } catch {}
{ let s = null; try { s = localStorage.getItem('site-lang'); } catch {} lang = s ? (s === 'uk' ? 'uk' : 'en') : /^(uk|ru)/i.test(navigator.language || '') ? 'uk' : 'en'; }
const tr = x => x == null ? '' : typeof x === 'string' ? x : x[lang === 'uk' ? 1 : 0];
const UI = { h1: ['Walk the passage', 'Пройди уривок'], lead: ['Nine short games for the lessons in Growing in Christ. Each takes a few minutes. Read the passage before you play or after it.', 'Дев’ять коротких ігор до уроків «Рости у Христі». Кожна триває кілька хвилин. Прочитай уривок до гри або після неї.'],
  back: ['← Growing in Christ', '← Рости у Христі'], lesson: ['Lesson', 'Урок'], done: ['Finished', 'Пройдено'], start: ['Begin', 'Почати'], menu: ['Menu', 'Меню'], on: ['Sound is on', 'Звук увімкнено'], off: ['Sound is off', 'Звук вимкнено'], musOn: ['Music: on', 'Музика: увімкнено'], musOff: ['Music: off', 'Музика: вимкнено'], next: ['Next', 'Далі'],
  jump: ['Jump', 'Стрибок'], act: ['Act', 'Дія'], go: ['Go on', 'Грати далі'], again: ['Play again', 'Грати ще раз'], restart: ['Start over', 'Почати спочатку'], all: ['All the games', 'Усі ігри'], open: ['Open lesson', 'Відкрити урок'], read: ['Read the passage', 'Прочитати уривок'],
  paused: ['Paused', 'Пауза'], imagined: ['What the game adds', 'Що додано у грі'], finished: ['You reached the end', 'Кінець шляху'], walk: ['walk', 'іти'], space: ['Space', 'Пробіл'], hold: ['hold', 'тримай'],
  draft: ['The games were made with AI (Claude).', 'Ігри створено за допомогою ШІ (Claude).'],
  foot: [`Nothing you do here is sent anywhere. The games never show God in a picture. People and conversations that aren’t in the Bible are listed at the start of each game.`, 'Гра нікуди нічого не надсилає. Бога тут ніколи не зображено. На початку кожної гри сказано, яких людей і розмов немає в Біблії.'],
  nasb: ['English verses: New American Standard Bible®, Copyright © 1960, 1971, 1977, 1995 by The Lockman Foundation. Used by permission. All rights reserved. <a href="https://www.lockman.org">lockman.org</a>. Ukrainian verses: Ivan Ohienko’s translation.', 'Вірші українською: переклад Івана Огієнка. Англійські вірші: New American Standard Bible®, Copyright © 1960, 1971, 1977, 1995 by The Lockman Foundation. Used by permission. All rights reserved. <a href="https://www.lockman.org">lockman.org</a>'],
  more: ['Longer games', 'Довші ігри'], hw: ['Defend the town of Mansoul. After John Bunyan’s book.', 'Захисти місто Мансоул. За книжкою Джона Буньяна.'], pp: ['Walk with Christian from the City of Destruction to the Celestial City. After John Bunyan’s book.', 'Пройди з Християнином від міста Загибелі до Небесного Міста. За книжкою Джона Буньяна.'],
  sound: ['Music: old hymn tunes that go with the passages, in J. S. Bach’s settings, arranged and played by computer with the help of AI (Claude). “A Mighty Fortress” is in Stand Firm, and the tune of Psalm 42 in Come and See. Sounds: free recordings (CC0) from Freesound and Kenney.', 'Музика: старовинні мелодії гімнів, дібрані до уривків, у гармонізаціях Й. С. Баха. Аранжування та звучання створено на комп’ютері за допомогою ШІ (Claude). У грі «Встояти» звучить «Твердиня наша — вічний Бог», а в грі «Ходіть і побачте» мелодія 42-го псалма (в деяких Бібліях він 41-й). Звуки: безкоштовні записи (CC0) з Freesound і Kenney.'] };
Object.assign(UI, SET.ui);
const verse = v => `<q>${lang === 'uk' ? '«' + v.q[1].replace(/\.$/, '') + '»' + (/\.$/.test(v.q[1]) ? '.' : '') : '“' + v.q[0] + '”'}</q><cite>${tr(v.r)}</cite>`;
const body = x => x && x.q ? verse(x) : tr(x);

/* ---------- sound ---------- */
let AC = null; const SND = {};
{ const s = document.createElement('script'); s.src = '/buzz.js'; s.onload = () => Buzz.taps(() => !G?.quiet); document.head.append(s); }   // vibration on Android phones
const FEEL = { pick: 'pick', block: 'block', hurt: 'hurt', knock: 'knock', gate: 'soft', bell: 'win', fall: 'thud', hit: 'hit' };
/* What the player wants to hear; the word games use the same setting. */
const hear = { m: true, s: true }; try { Object.assign(hear, JSON.parse(localStorage.getItem('game-sound') || '{}')); } catch {}
const silent = () => !hear.m && !hear.s, keepHear = () => { try { localStorage.setItem('game-sound', JSON.stringify(hear)); } catch {} };
const VOL = { jump: .16, pick: .3, page: .1, block: .5, hurt: .4, knock: .7, gate: .6, bell: .4, pray: .45, fall: .4, swing: .35, hit: .5 };
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); for (const n in VOL) fetch((SET.audio || 'audio/') + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => AC.decodeAudioData(b)).then(b => { SND[n] = b; }).catch(() => {}); } catch { return; } if (G) music(G.id); }
  if (AC.state !== 'running' && !document.hidden) AC.resume().catch(() => {});
}
function snd(n, v = 1, rate = 1) { if (!G?.quiet) window.Buzz?.(FEEL[n]); if (!hear.s || !AC || !SND[n]) return; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = SND[n]; s.playbackRate.value = rate; g.gain.value = VOL[n] * v; s.connect(g); g.connect(AC.destination); s.start(); }
/* One tune for each game, audio/music-<id>.mp3, repeated between these two seconds. Only the last one is kept in memory. */
const TUNE = { fold: [.5, 109.20587], stand: [.5, 103.37803], gaza: [.5, 119.77272], body: [.5, 93.96152], come: [.5, 118.55404] };
let playing = null, tune = null, loading = null, wantTune = null;
function music(id) {
  const own = GAMES.find(g => g.id === id); if (own && own.tune) id = own.tune;
  wantTune = hear.m && TUNE[id] ? id : null;
  if (playing && playing.id !== wantTune) { const o = playing; playing = null; o.g.gain.setTargetAtTime(0, AC.currentTime, .4); o.s.stop(AC.currentTime + 2.5); }
  if (!wantTune || playing || !AC) return;
  if (!tune || tune.id !== id) { if (loading === id) return; loading = id; fetch((SET.audio || 'audio/') + 'music-' + id + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => AC.decodeAudioData(b)).then(b => { if (loading === id) loading = null; if (wantTune === id) { tune = { id, b }; music(id); } }).catch(() => { if (loading === id) loading = null; }); return; }
  const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = tune.b; s.loop = true; [s.loopStart, s.loopEnd] = TUNE[id]; g.gain.value = 0; g.gain.setTargetAtTime(.34, AC.currentTime, .9); s.connect(g); g.connect(AC.destination); s.start(0, TUNE[id][0]); playing = { id, s, g };
}

/* ---------- state ---------- */
let G = null, W = 711, mode = 'home', scene = null, last = 0, T = 0, tint = 0;
const cv = $('#cv'), c = cv.getContext('2d'), play = $('#play');
const P = { x: 0, y: 0, vx: 0, vy: 0, on: true, face: 1, walk: 0, coy: 0, buf: 0, hold: 0, lock: false, hide: false, inv: 0, look: null, kind: 'person' };
const cam = { x: 0 }, keys = { l: 0, r: 0, jump: 0, hold: 0 }, tap = { act: 0 };
let L = null; // the level being played

/* ---------- words on screen ---------- */
let dlgDone = null, dlgDraw = null, toastT = 0, goalNow = null, cardDraw = null;
const goal = x => { goalNow = x; $('#goal').textContent = tr(x); };
const toast = (x, d = 3.4) => { $('#toast').innerHTML = body(x); $('#toast').classList.add('on'); toastT = d; };
function openDlg(who, what, opts) { // opts: [{t, i}] or null for a Next button
  letGo(); play.classList.add('talk'); $('#toast').classList.remove('on');
  dlgDraw = () => {
    $('#who').textContent = tr(who); $('#say').innerHTML = [].concat(what && what.q ? [what] : Array.isArray(what) && (what[0] && (what[0].q || Array.isArray(what[0]))) ? what : [what]).map(p => `<p>${body(p)}</p>`).join('');
    const o = $('#opts'); o.innerHTML = '';
    (opts || [{ t: UI.next, i: -1 }]).forEach(q => { const b = document.createElement('button'); b.innerHTML = body(q.t); if (!opts) b.className = 'next'; if (q.bad) { b.className = 'no'; b.disabled = true; } b.onclick = e => { e.stopPropagation(); if (performance.now() - dlgAt < 260) return; snd('page'); const d = dlgDone; closeDlg(); d(q.i); }; o.append(b); });
  };
  dlgDraw(); $('#dlg').hidden = false; $('#dlg').scrollTop = 0; dlgAt = performance.now(); if (!opts) $('#opts button').focus({ preventScroll: true });
}
let dlgAt = 0;
const closeDlg = () => { $('#dlg').hidden = true; dlgDraw = null; play.classList.remove('talk'); };

/* ---------- scenes: generators that pause the walking ---------- */
const run = g => { if (g && g.next) { scene = g; P.lock = true; P.vx = 0; } };
function* wait(t) { while (t > 0) t -= yield; }
function* panel(who, what, opts) { let r = null; dlgDone = i => { r = i; }; openDlg(who, what, opts); while (r === null) yield; return r; }
/* say(who, line, line...) shows one panel after another */
function* say(who, ...lines) { for (const l of lines) yield* panel(who, l, null); }
/* ask(who, question, [[text, reply]...], right): a wrong answer gets its reply and the question comes back without it */
function* ask(who, q, opts, right = 0, voice = null) {
  const bad = new Set(), order = opts.map((_, i) => i).sort((a, b) => hash(a * 7 + JSON.stringify(q).length) - hash(b * 7 + JSON.stringify(q).length));
  for (;;) {
    const r = yield* panel(who, q, order.map(i => ({ t: opts[i][0], i, bad: bad.has(i) })));
    if (opts[r][1]) yield* panel(voice, opts[r][1], null);
    if (r === right) { snd('pick'); return; }
    bad.add(r); L.miss++;
  }
}
/* put(who, q, items): tap the items in the right order */
function* put(who, q, items, no) {
  const got = [], order = items.map((_, i) => i).sort((a, b) => hash(a * 5 + 3) - hash(b * 5 + 3));
  while (got.length < items.length) {
    const r = yield* panel(who, [q, ...got.map(i => items[i])].map((x, k) => k ? [`${k}. ${tr2(x, 0)}`, `${k}. ${tr2(x, 1)}`] : x), order.filter(i => !got.includes(i)).map(i => ({ t: items[i], i })));
    if (r === got.length) { got.push(r); snd('pick'); } else { L.miss++; yield* panel(null, no, null); }
  }
}
const tr2 = (x, i) => typeof x === 'string' ? x : x[i];
function* walkTo(a, x, v = 120) { while (Math.abs(a.x - x) > 3) { const dt = yield, d = Math.sign(x - a.x); a.face = d; a.x += d * Math.min(v * dt, Math.abs(x - a.x)); a.walk = (a.walk || 0) + dt * v / 13; if (a === P) { const g = ground(P.x); if (g != null) P.y = g; } else if (!a.fixed) { const g = ground(a.x); if (g != null) a.y = g; } } if (a === P) P.walk = 0; else a.walk = 0; }
function* fade(v, d = .6) { const a = tint; let t = 0; while (t < d) { t += yield; tint = lerp(a, v, clamp(t / d, 0, 1)); } }

/* ---------- the level kit ---------- */
/* land: points [x, y]; between two points the ground is a straight slope; null between points makes a gap */
function level(o) { return Object.assign({ w: 3000, land: [], ledges: [], walls: [], folk: [], spots: [], zones: [], shots: [], decor: [], tail: [], parts: [], meters: [], miss: 0, safe: { x: 80, y: 320 }, end: false, t: 0, wind: 0 }, o); }
function ground(x) { const a = L.land; for (let i = 1; i < a.length; i++) { if (!a[i] || !a[i - 1]) continue; if (x >= a[i - 1][0] && x <= a[i][0]) { const [x0, y0] = a[i - 1], [x1, y1] = a[i]; return x1 === x0 ? y1 : lerp(y0, y1, (x - x0) / (x1 - x0)); } } return null; }
const spot = (x, label, fn, o) => { const s = Object.assign({ x, r: 46, label, run: fn, on: true, once: true }, o); L.spots.push(s); return s; };
const zone = (x, fn) => L.zones.push({ x, run: fn, hit: false });
const folk = (x, look, o) => { const f = Object.assign({ x, y: ground(x) ?? 320, look, face: -1, walk: 0 }, o); L.folk.push(f); return f; };
const ledge = (x, y, w, o) => { const s = Object.assign({ x, y, w }, o); L.ledges.push(s); return s; };
const wall = (x, y, w, h, o) => { const s = Object.assign({ x, y, w, h }, o); L.walls.push(s); return s; };
const deco = (x, fn, front, wide = 200) => L.decor.push({ x, fn, front, wide });
const join = f => { L.tail.push(f); f.follow = true; };
const puff = (x, y, col, n = 8) => { for (let i = 0; i < n; i++) L.parts.push({ x, y, vx: (hash(T + i) - .5) * 160, vy: -hash(T * 2 + i) * 130, t: .7, col }); };

/* ---------- moving ---------- */
const HALF = 10;
function moveP(dt) {
  const want = P.lock ? 0 : keys.r - (L.noLeft ? 0 : keys.l), slow = L.slow ? L.slow() : 1, top = (L.speed || 165) * slow * (P.hold && L.holdSlow && P.on ? .35 : 1);
  P.vx = lerp(P.vx, want * top, 1 - Math.pow(.0004, dt)); if (Math.abs(P.vx) < 2) P.vx = 0; if (want) P.face = want;
  P.buf -= dt; P.coy -= dt; if (P.inv > 0) P.inv -= dt;
  if (P.buf > 0 && P.coy > 0 && !P.lock) { P.vy = -(L.leap || 430); P.on = false; P.buf = P.coy = 0; snd('jump', 1, .95 + hash(T) * .15); }
  if (!keys.jump && P.vy < -180 && !P.lock) P.vy += 1500 * dt;
  let nx = clamp(P.x + P.vx * dt, 20, L.w - 20); const tall = P.kind === 'sheep' ? 26 : 54;
  for (const s of L.walls) if (!s.off && P.y > s.y + 4 && P.y - tall < s.y + s.h && nx + HALF > s.x && nx - HALF < s.x + s.w) { nx = P.x + HALF <= s.x + 1 ? s.x - HALF : P.x - HALF >= s.x + s.w - 1 ? s.x + s.w + HALF : nx; P.vx = 0; }
  const g0 = ground(P.x), g1 = ground(nx); if (g1 != null && P.y > g1 + 12 && (g0 == null || g0 - g1 > 14)) { nx = P.x; P.vx = 0; }
  P.x = nx; const y0 = P.y; P.vy = Math.min(P.vy + 1250 * dt, 620); P.y += P.vy * dt; const was = P.on; P.on = false;
  const g = ground(P.x); if (g != null && P.vy >= 0 && P.y >= g - (was ? 9 : 0) && y0 <= g + 14) { P.y = g; P.vy = 0; P.on = true; }
  if (P.vy >= 0) { for (const s of L.ledges) if (!s.off && P.x > s.x - 7 && P.x < s.x + s.w + 7 && y0 <= s.y + 3 + (s.dy || 0) && P.y >= s.y - (was ? 5 : 0)) { P.y = s.y; P.vy = 0; P.on = true; P.stand = s; }
    for (const s of L.walls) if (!s.off && P.x > s.x - 7 && P.x < s.x + s.w + 7 && y0 <= s.y + 3 && P.y >= s.y) { P.y = s.y; P.vy = 0; P.on = true; } }
  if (P.on) { P.coy = .1; P.walk += Math.abs(P.vx) * dt / 13; if (!P.vx) P.walk = 0; if (g != null && ground(P.x - 45) != null && ground(P.x + 45) != null && Math.abs(P.y - g) < 1 && !L.noSafe) L.safe = { x: P.x, y: g }; }
  if (P.y > H + 90) { P.vy = 0; if (L.fallen) L.fallen(); else { snd('fall'); toast(['Try that jump again.', 'Спробуй стрибнути ще раз.']); } P.x = L.safe.x; P.y = L.safe.y; P.vx = 0; P.inv = 1.2; }
}
function followers(dt) { L.tail.forEach((f, i) => { const gap = f.gap || 40 + i * 30, top = f.max || 190, d = P.x - P.face * gap - f.x, far = Math.abs(P.x - f.x); f.vx = far > gap + 8 ? clamp(d * 3.2, -top, top) : 0; const nx = f.x + f.vx * dt, g = ground(nx), under = g != null ? null : L.ledges.find(s => !s.off && nx > s.x - 14 && nx < s.x + s.w + 14); if (g != null || under || far > 260) f.x = nx; const y = under && (g == null || under.y < g) ? under.y : g; if (y != null) f.y = Math.abs(y - f.y) > 40 ? y : lerp(f.y, y, .3); if (f.vx) { f.face = Math.sign(f.vx); f.walk += Math.abs(f.vx) * dt / 13; } else { f.walk = 0; f.face = P.x > f.x ? 1 : -1; } }); }

let near = null;
function update(dt) {
  T += dt; if (toastT > 0 && (toastT -= dt) <= 0) $('#toast').classList.remove('on');
  if (mode !== 'play') { tap.act = 0; return; }
  L.t += dt;
  if (scene) { const s = scene, r = s.next(dt); if (r.done && scene === s) { scene = null; P.lock = false; } }
  if (mode !== 'play') return;
  P.hold = keys.hold && L.hold && !P.lock ? 1 : 0;
  if (!L.ride) moveP(dt);
  followers(dt);
  near = null; if (!P.lock) for (const s of L.spots) if (s.on && Math.abs(P.x - s.x) < s.r && Math.abs(P.y - (s.y ?? P.y)) < 70) near = s;
  if (tap.act && !P.lock) { if (near) { const s = near; if (s.once) s.on = false; near = null; snd('page'); run(s.run()); } else if (L.act) L.act(); }
  tap.act = 0;
  if (!scene) for (const z of L.zones) if (!z.hit && (z.left ? P.x <= z.x : P.x >= z.x)) { z.hit = true; run(z.run()); break; }
  if (L.update) L.update(dt);
  for (const p of L.parts) { p.t -= dt; p.vy += 320 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } L.parts = L.parts.filter(p => p.t > 0);
  const want = L.camAt != null ? Math.max(0, L.camAt - W / 2) : clamp((L.focus ? L.focus() : P.x) - W * (P.face < 0 && !L.ride ? .5 : .38), 0, Math.max(0, L.w - W)); cam.x = lerp(cam.x, want, 1 - Math.pow(.02, dt));
  pads(); meters();
}
let padWas = '';
function pads() {
  const m = [lang, near && near.label[0], !!L.hold, L.hold && L.hold[0], !!L.act, L.actName && L.actName[0]].join(); if (m === padWas) return; padWas = m;
  const a = $('#btns [data-k=act]'), h = $('#btns [data-k=hold]'); a.textContent = tr(near ? near.label : L.actName || UI.act); a.classList.toggle('near', !!near); a.classList.toggle('off', !near && !L.act); h.hidden = !L.hold; $('#pad').classList.toggle('three', !!L.hold); if (L.hold) h.textContent = tr(L.hold); $('#btns [data-k=jump]').textContent = tr(UI.jump);
  $('#keys').innerHTML = `<kbd>←</kbd><kbd>→</kbd>${tr(UI.walk)}${SET.noJump ? '' : `<kbd>${tr(UI.space)}</kbd>${tr(UI.jump).toLowerCase()}`}<kbd>${SET.noJump ? tr(UI.space) : 'E'}</kbd>${tr(near ? near.label : L.actName || UI.act).toLowerCase()}` + (L.hold ? `<kbd>S</kbd>${tr(L.hold).toLowerCase()} (${tr(UI.hold)})` : '');
}
let metWas = '';
function meters() { const m = L.meters.map(q => tr(q.t) + Math.round(q.v() * 40)).join('|'); if (m === metWas) return; metWas = m; const box = $('#meters'); if (box.childElementCount !== L.meters.length || box.dataset.l !== lang) { box.dataset.l = lang; box.innerHTML = L.meters.map(q => `<div>${tr(q.t)}<span><i></i></span></div>`).join(''); } L.meters.forEach((q, i) => { box.children[i].querySelector('i').style.width = clamp(q.v(), 0, 1) * 100 + '%'; }); }

/* ---------- drawing ---------- */
function render() {
  const s = cv.height / H; c.setTransform(s, 0, 0, s, 0, 0); if (!L) return;
  G.sky(c, cam.x, W, L); c.save(); c.translate(-cam.x, -lift);
  const seen = (x, r) => x > cam.x - r && x < cam.x + W + r;
  for (const d of L.decor) if (!d.front && seen(d.x, d.wide)) { c.save(); c.translate(d.x, ground(d.x) ?? 320); d.fn(c, T); c.restore(); }
  for (const l of L.ledges) if (!l.off && !l.ghost && seen(l.x + l.w / 2, l.w)) (G.ledge || Art.ledge)(c, l, L);
  G.land(c, L, cam.x, W);
  for (const w of L.walls) if (!w.off && seen(w.x + w.w / 2, w.w + 60)) (w.draw || Art.wall)(c, w, T);
  if (L.behind) L.behind(c, T);
  for (const q of L.spots) if (q.on && q.mark !== false && seen(q.x, 60)) Art.mark(c, q.x, (q.y ?? ground(q.x) ?? 320) - (q.up || 92), T, q === near);
  for (const f of L.folk) if (!f.hide && seen(f.x, 90)) (f.draw || Art.person)(c, f.x, f.y, f, T);
  if (L.under) L.under(c, T);
  if (!P.hide) (P.kind === 'sheep' ? Art.sheep : Art.person)(c, P.x, P.y, { look: P.look, face: P.face, walk: P.walk, air: !P.on, vy: P.vy, hold: P.hold, gear: P.gear, me: true, pose: P.pose }, T);
  for (const p of L.parts) { c.globalAlpha = clamp(p.t * 2, 0, 1); c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, 3, 0, 7); c.fill(); } c.globalAlpha = 1;
  if (L.over) L.over(c, T);
  for (const d of L.decor) if (d.front && seen(d.x, d.wide)) { c.save(); c.translate(d.x, ground(d.x) ?? 320); d.fn(c, T); c.restore(); }
  c.restore(); if (L.veil) L.veil(c, W, T);
  if (tint > 0) { c.fillStyle = `rgba(12,24,17,${tint})`; c.fillRect(0, 0, W, H); }
}
function frame(ts) {
  const dt = Math.min(.034, (ts - last) / 1000 || 0); last = ts;
  if (window.BOT) for (let i = 0; i < BOT.speed; i++) { BOT.step(); update(1 / 60); } else update(dt); // BOT: the automatic tests
  if (mode !== 'home') render(); requestAnimationFrame(frame);
}

/* ---------- size ---------- */
let lift = 0; // sideways on a phone the ground is raised above the thumb buttons
let touch = matchMedia('(pointer:coarse)').matches;
function fit() {
  const vw = innerWidth, vh = innerHeight, port = vh > vw * 1.05, land = touch && !port; play.classList.toggle('touch', touch); play.classList.toggle('port', port); play.classList.toggle('land', land); lift = land ? 52 : 0;
  let w, h; if (port) { w = vw; h = Math.min(vw * 1.02, vh * .56); } else if (land) { w = vw; h = vh; } else { h = Math.min(vh - 70, vw * 9 / 16, 760); w = Math.min(vw, h * 16 / 9); }
  const st = $('#stage').style; st.width = w + 'px'; st.height = h + 'px'; play.style.setProperty('--top', Math.round(h) + 'px'); W = H * w / h; const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); padWas = '';
}
addEventListener('resize', fit);

/* ---------- keys and thumbs ---------- */
const letGo = () => { keys.l = keys.r = keys.jump = keys.hold = 0; document.querySelectorAll('#pad .dn').forEach(b => b.classList.remove('dn')); };
const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyS: 'hold', ArrowDown: 'hold', KeyE: 'act', Enter: 'act' };
addEventListener('keydown', e => {
  if (mode === 'home') return; audio(); if (e.code === 'Escape') { mode === 'pause' ? resume() : pause(); return; }
  let k = KEY[e.code]; if (SET.noJump && k === 'jump') k = 'act'; if (!k) return; if (e.target.closest && e.target.closest('button,a') && (e.code === 'Enter' || e.code === 'Space')) return;
  e.preventDefault(); if (e.repeat) return; if (!$('#dlg').hidden) { const b = $('#opts .next'); if (b && (k === 'act' || k === 'jump')) b.click(); return; }
  if (k === 'act') tap.act = 1; else { keys[k] = 1; if (k === 'jump') P.buf = .14; }
});
addEventListener('keyup', e => { const k = KEY[e.code]; if (k && k !== 'act') keys[k] = 0; });
addEventListener('blur', letGo); addEventListener('pointerdown', audio, true);
addEventListener('touchstart', () => { if (!touch) { touch = true; fit(); } }, { passive: true, once: true });
document.addEventListener('visibilitychange', () => { letGo(); if (document.hidden) { if (AC) AC.suspend().catch(() => {}); if (mode === 'play' && $('#dlg').hidden) pause(); } });
{ const w = $('#walk'), [a, b] = w.children, at = e => { const r = w.getBoundingClientRect(), right = e.clientX > r.left + r.width / 2; keys.r = +right; keys.l = +!right; a.classList.toggle('dn', !right); b.classList.toggle('dn', right); }, off = () => { keys.l = keys.r = 0; a.classList.remove('dn'); b.classList.remove('dn'); };
  w.addEventListener('pointerdown', e => { e.preventDefault(); try { w.setPointerCapture(e.pointerId); } catch {} at(e); }); w.addEventListener('pointermove', e => { if (keys.l || keys.r) at(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) w.addEventListener(n, off); }
document.querySelectorAll('#btns button').forEach(b => { const k = b.dataset.k, up = () => { if (k !== 'act') keys[k] = 0; b.classList.remove('dn'); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('dn'); try { b.setPointerCapture(e.pointerId); } catch {} if (k === 'act') tap.act = 1; else { keys[k] = 1; if (k === 'jump') P.buf = .14; } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, up); });
addEventListener('contextmenu', e => { if (e.target.closest('#play')) e.preventDefault(); });

/* ---------- cards: start, pause, end ---------- */
function card(draw) { cardDraw = draw; $('#card').innerHTML = `<div>${draw()}</div>`; $('#card').hidden = false; $('#card').scrollTop = 0; $('#card .go').focus({ preventScroll: true }); }
const bg = g => `https://www.biblegateway.com/passage/?search=${encodeURIComponent(g.pass)}&version=${lang === 'uk' ? 'UKR' : 'NASB1995'}`;
const kicker = g => (g.lesson ? `${tr(UI.lesson)} ${g.lesson} · ` : '') + tr(g.ref);
const lessonLink = g => SET.link ? SET.link(g) : `<a href="${SITE}/growing/#lesson-${g.lesson}"${NEW}>${tr(UI.open)} ${g.lesson}</a>`;
function open(id, push = true) {
  G = GAMES.find(g => g.id === id); if (!G) return home(); if (push && location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
  scene = null; closeDlg(); tint = 0; Object.assign(P, { x: 80, vx: 0, vy: 0, on: true, face: 1, walk: 0, lock: false, hide: false, kind: 'person', gear: {}, pose: null, look: null, inv: 0, hold: 0 });
  L = level({}); L = G.build() || L; P.y = ground(P.x) ?? 320; L.safe = { x: P.x, y: P.y }; cam.x = 0; metWas = padWas = ''; $('#meters').innerHTML = ''; $('#toast').classList.remove('on'); goal(null);
  music(id); mode = 'card'; $('#home').hidden = true; play.hidden = false; fit(); names(); render();
  card(() => `<p class="k">${kicker(G)}</p><h2>${tr(G.title)}</h2><p>${tr(G.intro)}</p><p class="n"><b>${tr(UI.imagined)}:</b> ${tr(G.note)}</p><div class="acts"><button class="go" data-c="start">${tr(UI.start)}</button><button data-c="home">${tr(UI.all)}</button></div>`);
}
function finish() {
  mode = 'end'; done[G.id] = 1; try { localStorage.setItem('passage-games', JSON.stringify(done)); } catch {} if (!G.quiet) snd('bell'); $('#toast').classList.remove('on');
  card(() => `<p class="k">${tr(UI.finished)}</p><h2>${tr(G.title)}</h2><blockquote>${verse(G.verse)}</blockquote><p>${tr(G.take)}</p><div class="acts">${lessonLink(G).replace('<a', '<a class="go"')}${SET.link ? '' : `<a href="${bg(G)}" target="_blank" rel="noopener">${tr(UI.read)}</a>`}<button data-c="again">${tr(UI.again)}</button><button data-c="home">${tr(UI.all)}</button></div>`);
}
function pause() { if (mode !== 'play') return; letGo(); mode = 'pause'; card(() => `<h2>${tr(UI.paused)}</h2><p>${tr(goalNow)}</p><div class="acts"><button class="go" data-c="resume">${tr(UI.go)}</button><button data-c="again">${tr(UI.restart)}</button><button data-c="music">${tr(hear.m ? UI.musOn : UI.musOff)}</button><button data-c="home">${tr(UI.all)}</button></div>`); }
function resume() { $('#card').hidden = true; mode = 'play'; }
$('#card').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; const k = b.dataset.c; snd('page'); if (k === 'music') { hear.m = !hear.m; keepHear(); names(); music(G.id); card(cardDraw); $('#card [data-c=music]').focus({ preventScroll: true }); } else if (k === 'home') home(); else if (k === 'again') { const id = G.id; open(id); $('#card').hidden = true; mode = 'play'; if (G.start) run(G.start()); } else { resume(); if (k === 'start' && G.start) run(G.start()); } });
$('#menu').onclick = pause; $('#snd').onclick = () => { hear.m = hear.s = silent(); keepHear(); names(); audio(); if (G) music(G.id); if (mode === 'pause') $('#card').innerHTML = `<div>${cardDraw()}</div>`; }; $('#lng').onclick = () => setLang(lang === 'uk' ? 'en' : 'uk');

/* ---------- start page ---------- */
function names() { document.documentElement.lang = lang; $('#snd').innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="${silent() ? 'M16 9l5 6M21 9l-5 6' : 'M16 9c1.6 1.8 1.6 4.2 0 6M18.6 6.6c3 3.2 3 7.6 0 10.8'}" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`; $('#snd').setAttribute('aria-label', tr(silent() ? UI.off : UI.on)); $('#menu').textContent = tr(UI.menu); $('#lng').textContent = lang === 'uk' ? 'EN' : 'УК'; $('#lng').setAttribute('aria-label', lang === 'uk' ? 'English' : 'Українська'); cv.setAttribute('aria-label', G ? tr(G.title) : ''); }
function setLang(l) { lang = l; try { localStorage.setItem('site-lang', l); } catch {} names(); padWas = metWas = ''; if (mode === 'home') home(); else { goal(goalNow); if (dlgDraw && !$('#dlg').hidden) dlgDraw(); if (!$('#card').hidden && cardDraw) $('#card').innerHTML = `<div>${cardDraw()}</div>`; $('#toast').classList.remove('on'); } }
function home() {
  music(null); mode = 'home'; G = null; L = null; scene = null; closeDlg(); $('#card').hidden = true; play.hidden = true; $('#home').hidden = false; history.replaceState(null, '', location.pathname + location.search); names();
  $('#h1').textContent = tr(UI.h1); $('#lead').textContent = tr(UI.lead); $('#back').textContent = tr(UI.back); document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $('#foot').innerHTML = [UI.draft, UI.foot, UI.nasb, UI.sound].map(x => `<p>${tr(x)}</p>`).join('');
  $('#list').innerHTML = GAMES.map(g => `<li><button data-g="${g.id}"><canvas width="960" height="480"></canvas><div><small>${kicker(g)}</small><h2>${tr(g.title)}</h2><p>${tr(g.line)}</p>${done[g.id] ? `<p class="done">${tr(UI.done)}</p>` : ''}</div></button></li>`).join('');
  $('#more').innerHTML = SET.more ? SET.more() : `<h2>${tr(UI.more)}</h2><p><a href="${SITE}/games/holy-war/">${tr(['The Holy War', 'Духовна війна'])}</a><br>${tr(UI.hw)}</p><p><a href="${SITE}/pilgrim/">${tr(['The Pilgrim’s Progress', 'Подорож Пілігрима'])}</a><br>${tr(UI.pp)}</p>`;
  GAMES.forEach((g, i) => poster(g, $('#list').children[i].querySelector('canvas')));
}
function poster(g, k) { const x = k.getContext('2d'), keep = [L, W, G]; G = g; L = level({}); L = g.build() || L; W = 800; x.setTransform(1.2, 0, 0, 1.2, 0, 0); g.poster(x); [L, W, G] = keep; Object.assign(P, { gear: {}, kind: 'person', look: null }); }
document.querySelector('.lang').onclick = e => { const b = e.target.closest('[data-lang]'); if (b) setLang(b.dataset.lang); };
$('#list').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { audio(); open(b.dataset.g); } };
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (GAMES.some(g => g.id === h)) open(h, false); else if (/^(uk|en)$/.test(h)) setLang(h); });
function boot() { GAMES.sort((a, b) => (a.lesson || 0) - (b.lesson || 0)); const h = location.hash.slice(1); if (/^(uk|en)$/.test(h)) lang = h; if (GAMES.some(g => g.id === h)) open(h, false); else home(); document.fonts?.ready.then(() => mode === 'home' && home()); requestAnimationFrame(frame); }
