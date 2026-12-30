/* The Holy War: rules, battles, story and sound. Text is in text.js, drawing in art.js. */
{
const $ = s => document.querySelector(s), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lo = mkc(W, H), c = lo.getContext('2d', { willReadFrequently: true }), dk = mkc(W, H), dc = dk.getContext('2d'), cv = $('#cv'), m = cv.getContext('2d');

/* ---------- what the player keeps ---------- */
const save = Object.assign({ cur: 1, won: [], easy: false, mute: false }, (() => { try { return JSON.parse(localStorage.getItem('holywar1')) || {}; } catch { return {}; } })());
if (!Number.isInteger(save.cur) || save.cur < 1 || save.cur > 7) save.cur = 1; if (!Array.isArray(save.won)) save.won = [];   // a damaged save must not lock the battles
const keep = () => { try { localStorage.setItem('holywar1', JSON.stringify(save)); } catch {} };
let lang = (() => { let l; try { l = localStorage.getItem('site-lang'); } catch {} return l === 'uk' || l === 'en' ? l : /^uk/i.test(navigator.language) ? 'uk' : 'en'; })();
const tr = p => p[lang === 'uk' ? 1 : 0], U = k => tr(UI[k]);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* ---------- sound: music and effects only, no voices ---------- */
let AC = null, master = null, cur = null, want = 'theme'; const BUF = {}, asked = {}, last = {};
const VOL = { swing: .22, hit: .3, hurt: .4, block: .3, knock: .6, gate: .6, roar: .5, bell: .5, pick: .35, pray: .55, flame: .3, slam: .45, fall: .6, page: .1 };
const TRACK = { theme: [18.7, 91.436], city: [13.25, 81.317], battle: [36.25, 84.258] };
{ const s = document.createElement('script'); s.src = '/buzz.js'; s.onload = () => Buzz.taps(); document.head.append(s); }   // vibration on Android phones
function audio() { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = save.mute ? 0 : 1; master.connect(AC.destination); Object.keys(VOL).forEach(load); load(want); } catch { AC = null; } if (AC && AC.state !== 'running' && !document.hidden) AC.resume().catch(() => {}); return AC; }
function load(n) { if (!AC || asked[n]) return; asked[n] = 1; fetch('audio/' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => AC.decodeAudioData(a)).then(b => { BUF[n] = b; if (TRACK[n]) music(want); }).catch(() => { asked[n] = 0; }); }
function music(n) { want = n; if (!AC) return; load(n); if (!BUF[n] || cur?.n === n) return; const t = AC.currentTime; if (cur) { const o = cur; o.g.gain.setTargetAtTime(0, t, .7); setTimeout(() => { try { o.s.stop(); } catch {} }, 3500); } const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BUF[n]; s.loop = true;[s.loopStart, s.loopEnd] = TRACK[n]; g.gain.value = 0; g.gain.setTargetAtTime(n === 'battle' ? .3 : .42, t, 1.2); s.connect(g); g.connect(master); s.start(); cur = { s, g, n }; }
const FEEL = { pick: 'pick', bell: 'win', roar: 'thud', slam: 'thud', fall: 'thud', pray: 'soft' };
function snd(n, v = 1, rate = 1, gap = .05) { window.Buzz?.(FEEL[n], n === 'slam' || n === 'fall' ? 900 : 60); if (save.mute || !AC || !BUF[n]) return; const t = AC.currentTime; if (t - (last[n] || 0) < gap) return; last[n] = t; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BUF[n]; s.playbackRate.value = rate; g.gain.value = VOL[n] * v; s.connect(g); g.connect(master); s.start(); }

/* ---------- companies and enemies ---------- */
/* cost, hp, dmg, every (seconds), reach in rows (9 = the whole road), cd = seconds before the next one is ready */
const UNIT = {
  sling: { cost: 50, hp: 80, dmg: 15, every: 1.15, reach: 9, cd: 2, c: '#8a7248' }, resi: { cost: 100, hp: 480, dmg: 34, every: .8, reach: 1, cd: 4, c: '#8a2f27', only: 1 }, barr: { cost: 40, hp: 340, cd: 6, c: '#6b4a2c' },
  conv: { cost: 90, hp: 110, dmg: 27, every: 1.25, reach: 9, cd: 4, c: '#cfc6a8', mark: 1 }, boan: { cost: 140, hp: 130, dmg: 27, every: 2.3, reach: 9, cd: 7, c: '#e3a93f', splash: 34 }, judg: { cost: 120, hp: 190, dmg: 9, every: .28, reach: 3, cd: 6, c: '#a5332a', flame: 1 }, exec: { cost: 100, hp: 520, dmg: 62, every: 1.35, reach: 1, cd: 6, c: '#8a2a22' },
  cred: { cost: 125, hp: 300, dmg: 30, every: 1, reach: 9, cd: 6, c: '#b5372b' }, pati: { cost: 70, hp: 720, regen: 9, cd: 8, c: '#4c4856' }, hope: { cost: 100, hp: 170, dmg: 14, every: 1.2, reach: 9, cd: 6, c: '#2f568c', slow: 1 }, char: { cost: 90, hp: 150, heal: 16, cd: 7, c: '#3d7447' }, self: { cost: 90, hp: 330, dmg: 30, every: .5, reach: 1, cd: 5, c: '#6d5a78' },
};
const FOE = {
  foot: { hp: 95, sp: 10, dmg: 13, every: 1 }, run: { hp: 58, sp: 20, dmg: 9, every: .8 }, brute: { hp: 340, sp: 7, dmg: 34, every: 1.4 }, fire: { hp: 85, sp: 9, dmg: 17, every: 1.9, far: 88 }, drum: { hp: 170, sp: 6.5, dmg: 6, every: 1.4 },
  doubt: { hp: 125, sp: 11, dmg: 9, every: 1 }, blood: { hp: 260, sp: 13, dmg: 27, every: .9 }, cap: { hp: 1300, sp: 5.5, dmg: 70, every: 1.5 }, diab: { hp: 1e9, sp: 3.4, dmg: 120, every: 1.5 },
};
/* hp and more: how tough and how many the enemies are; inc: bread each second. Set with automatic players, so test again after changing them.
   waves: [second, 'type count @ roads / seconds between', ...]. Roads 0 to 4 are Nose, Eye, Ear, Mouth, Feel; * is any open road. */
const LEVEL = {
  1: { lanes: [1, 2, 3], bread: 150, inc: 3.4, cards: ['sling', 'resi', 'barr'], hp: 1.35, more: 1.7, waves: [[7, 'foot1@2'], [18, 'foot2@2/3'], [31, 'foot1@1', 'foot1@3'], [45, 'run2@2/2', 'foot2@1/4'], [62, 'foot4@*/2'], [80, 'brute1@2', 'foot2@3/3'], [98, 'run3@1/1.4', 'run2@3/2', 'foot2@2/3'], [120, 'brute1@1', 'brute1@3', 'foot3@2/2', 'fire2@2/4']] },
  2: { lanes: [0, 1, 2, 3, 4], bread: 220, inc: 6.6, cards: ['conv', 'exec', 'boan', 'judg'], hp: 1.3, more: 1.4, waves: [[8, 'foot2@2/3'], [20, 'foot1@0', 'foot1@4'], [33, 'run3@1/1.5', 'foot2@3/3'], [50, 'brute1@2', 'foot3@*/2'], [68, 'fire2@0/4', 'run3@4/1.5', 'foot2@2/3'], [88, 'brute1@1', 'brute1@3', 'foot3@*/2'], [108, 'foot5@2/1.4', 'run4@*/1.5'], [130, 'cap1@2', 'foot4@*/3', 'fire2@4/4', 'brute1@0']] },
  3: { lanes: [0, 1, 2, 3, 4], bread: 220, inc: 5.4, cards: ['sling', 'pati', 'cred', 'char'], street: 6.5, falses: 3, hp: 1.4, more: 1.8, waves: [[10, 'foot2@*/3'], [26, 'run3@*/2'], [42, 'foot2@0/3', 'foot2@4/3'], [60, 'brute1@*', 'run2@2/2'], [80, 'foot5@*/2'], [100, 'fire2@1/4', 'brute1@3', 'foot2@2/3'], [122, 'run5@*/1.2', 'foot3@*/3', 'brute1@0'], [146, 'brute2@*/4', 'foot6@*/1.8']] },
  4: { lanes: [0, 1, 2, 3, 4], bread: 250, inc: 7.2, cards: ['sling', 'pati', 'cred', 'hope', 'char'], pet: 1, dark: 1, weak: 4, hp: 1.35, more: 1.6, waves: [[8, 'doubt2@4/4'], [22, 'doubt2@*/3', 'foot2@1/3'], [38, 'drum1@2', 'doubt3@2/2'], [56, 'doubt4@*/2', 'run2@0/2'], [76, 'drum1@4', 'doubt4@4/2.5', 'brute1@1'], [98, 'fire2@3/4', 'doubt5@*/1.8'], [120, 'drum1@1', 'drum1@3', 'foot5@*/2'], [144, 'cap1@4', 'doubt6@*/2', 'doubt3@4/3'], [166, 'cap1@3', 'run5@*/1.5', 'doubt5@*/2']] },
  5: { lanes: [0, 1, 2, 3, 4], bread: 300, inc: 7.6, cards: ['sling', 'pati', 'cred', 'hope', 'char'], pet: 1, castle: 1, dur: 180, hp: 1.45, more: 2.0, waves: [[6, 'doubt3@*/2'], [20, 'foot4@*/2', 'drum1@1'], [38, 'brute2@*/3', 'doubt3@*/2'], [58, 'diab1@2', 'doubt3@*/3'], [78, 'fire3@*/3', 'run4@*/1.5'], [98, 'cap1@0', 'doubt4@*/2'], [118, 'drum1@3', 'foot6@*/1.5'], [138, 'cap1@4', 'brute2@*/3', 'doubt4@*/2'], [156, 'run6@*/1', 'doubt5@*/1.5']] },
  6: { lanes: [0, 1, 2, 3, 4], bread: 320, inc: 9.4, cards: ['sling', 'pati', 'cred', 'hope', 'char', 'self'], pet: 1, street: 9, falses: 4, hp: 1.3, more: 1.27, waves: [[7, 'blood1@2', 'doubt2@4/3'], [22, 'blood2@1/3', 'doubt2@*/3'], [40, 'blood3@2/2.5', 'doubt3@4/2'], [60, 'brute2@*/3', 'blood2@1/3', 'drum1@3'], [82, 'blood5@*/2', 'fire2@0/4'], [104, 'cap1@1', 'doubt5@*/2', 'blood2@2/3'], [128, 'blood4@2/2', 'blood3@1/3', 'drum1@4', 'doubt3@4/2'], [152, 'cap1@2', 'cap1@4', 'blood6@*/2'], [174, 'blood5@*/1.2', 'doubt5@*/1.5']] },
};
const cx = i => i * COL + 24, fy = r => TOP + r * ROW + 26;

let B = null, mode = 'title', T = 0, view = { s: 1, ox: 0, oy: 0 }, dpr = 1, speed = 1, bgk = '';
const field = {};

function begin(n) {
  const L = LEVEL[n], q = []; let end = 0;
  for (const [at, ...specs] of L.waves) for (const sp of specs) { const [, k, num, ln, gap] = sp.match(/^([a-z]+)(\d+)@([\d*])(?:\/([\d.]+))?/); let used = -1; const N = /cap|diab|drum/.test(k) ? +num : Math.max(1, Math.round(num * L.more)); for (let i = 0; i < N; i++) { let l = ln === '*' ? pick(L.lanes.filter(x => x !== used)) : +ln; used = l; q.push({ at: at + i * (+gap || 1.5), k, l, w: at }); } }
  q.sort((a, b) => a.at - b.at); end = q[q.length - 1].at;
  B = { n, L, t: 0, bread: L.bread, q, end, total: q.length, units: [], foes: [], shots: [], fx: [], tags: [], walkers: [], loaf: null, loafT: 9, streetT: 5, sel: null, cur: { c: 2, r: 5 }, showCur: false, pet: .35, cd: {}, menu: null, over: 0, hint: 0, hintT: 0, taken: 0, dawn: 0, saviours: [], paused: false,
    gates: GATES.map((_, i) => ({ hp: 1, max: (L.castle ? 1800 : 640) * (L.weak === i ? .6 : 1), shake: 0 })) };
  if (L.castle) B.gates = Array(5).fill(B.gates[0]); for (const g of new Set(B.gates)) g.hp = g.max;
  field[n] = field[n] || buildField(n, L.lanes); show('play'); cards(); fit(); say(tr(HINTS[n]), 9); music('battle'); backdrop('siege'); draw();
}
const foesIn = l => B.foes.filter(f => f.l === l && !f.down), hopeOn = l => B.units.some(u => u.k === 'hope' && u.c === l);
const unitAt = (x, r) => B.units.find(u => u.c === x && u.r === r);
function say(t, s = 3) { const e = $('#say'); e.textContent = t; e.hidden = false; B.sayT = s; }
function tag(x, y, t, col = '#fff1d0') { B.tags.push({ x, y, t, col, life: 1.6 }); }
function burst(x, y, col, n = 6) { for (let i = 0; i < n; i++) B.fx.push({ k: 'p', x, y, vx: rnd(-34, 34), vy: rnd(-48, 6), life: rnd(.25, .6), col }); }

function place(k, x, r) {
  const D = UNIT[k], L = B.L; if (!L.lanes.includes(x) || r < 1 || r > 7) { say(U('here')); return false; }
  if (unitAt(x, r)) return false; if (D.only && B.units.some(u => u.k === k)) { say(U('one')); return false; }
  if (B.cd[k] > 0) { say(U('wait')); return false; } if (B.bread < D.cost) { say(U('noBread')); return false; }
  B.bread -= D.cost; B.cd[k] = D.cd; B.units.push({ k, c: x, r, x: cx(x), y: fy(r), hp: D.hp, max: D.hp, lv: 1, t: rnd(0, .4), hit: 0, act: 0, spent: D.cost }); burst(cx(x), fy(r), '#c9b48a', 7); snd('knock', .7, 1.2);
  if (B.bread < D.cost || D.only) B.sel = null; if (B.n === 1 && B.units.length === 3 && B.hint < 2) { B.hint = 2; say(tr(HINTS[1.2]), 6); } cards(); return true;
}
const upCost = u => Math.round(UNIT[u.k].cost * .9 / 5) * 5;
function strengthen(u) { const n = upCost(u); if (u.lv > 1) return; if (B.bread < n) return say(U('noBread')); B.bread -= n; u.spent += n; u.lv = 2; u.max = Math.round(u.max * 1.7); u.hp = Math.min(u.max, u.hp + u.max * .6); snd('block', 1.2, .8); burst(u.x, u.y - 12, '#e3b54a', 10); closeMenu(); }
function recall(u) { B.bread += Math.round(u.spent * .5 * (.4 + .6 * u.hp / u.max)); B.units = B.units.filter(v => v !== u); snd('gate', .4, 1.3); closeMenu(); }
function petition() {
  if (!B || B.paused || B.over || !B.L.pet) { if (B && B.n === 3) say(U('petWait')); return; } if (B.pet < 1) return say(U('petWait')); B.pet = 0; say(U('petUsed'), 3); snd('pray', 1.2); snd('gate', 1, 1.25);
  for (const f of B.foes) if (!f.down) { f.y = Math.max(TOP + 4, f.y - (f.k === 'diab' ? 92 : 74)); f.slow = 5; f.hit = .2; } for (const u of B.units) u.hp = Math.min(u.max, u.hp + u.max * .5); for (const g of new Set(B.gates)) g.hp = Math.min(g.max, g.hp + g.max * .2);
  B.fx.push({ k: 'ring', x: 120, y: WALL, r: 10, life: 1.5 }); cards();
}
function hurtFoe(f, d) {
  if (f.down) return; if (f.mark > 0) d *= 1.35; f.hp -= d; f.hit = .1; if (f.hp > 0) return;
  f.down = 1; if (f.k === 'blood') { f.kneel = 2.2; B.taken++; tag(f.x, f.y - 30, U('taken')); snd('block', .6, .7); } else { f.kneel = 0; burst(f.x, f.y - 10, '#5b4654', 9); snd('hurt', .5, rnd(.8, 1)); }
}
function hurtUnit(u, d) { u.hp -= d; u.hit = .12; snd('block', .6, rnd(.8, 1.1), .12); if (u.hp <= 0) { B.units = B.units.filter(v => v !== u); burst(u.x, u.y - 8, '#c9b48a', 12); snd('fall', .4, 1.4); if (B.menu === u) closeMenu(); } }
function hurtGate(i, d) { const g = B.gates[i]; g.hp -= d; g.shake = .2; if (B.n !== 2 && B.t - (g.dust || -1) > .45) { g.dust = B.t; dust(cx(i) + rnd(-6, 6), WALL + (B.L.castle ? 4 : 8)); } snd('slam', .7, rnd(.85, 1.05), .16); if (g.hp <= 0 && !B.over) { g.hp = 0; B.over = -1; B.overT = 1.7; B.fell = i; snd('fall'); burst(cx(i), WALL + 10, '#6b4527', 26); dust(B.L.castle ? 120 : cx(i), WALL + (B.L.castle ? 56 : 36), 'fall'); } }

function update(dt) {
  const L = B.L, ease = save.easy; B.t += dt; if (B.sayT > 0 && (B.sayT -= dt) <= 0) $('#say').hidden = true;
  for (const f of B.fx) { f.life -= dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 150 * dt; } else if (f.k === 'ring') f.r += 230 * dt; else if (f.k === 'fx') f.t += dt; } B.fx = B.fx.filter(f => f.life > 0);
  for (const g of B.tags) { g.life -= dt; g.y -= 9 * dt; } B.tags = B.tags.filter(g => g.life > 0); for (const g of new Set(B.gates)) { g.shake = Math.max(0, g.shake - dt); g.hp = Math.min(g.max, g.hp + g.max * .002 * dt); }
  if (B.over) { B.overT -= dt; if (B.overT <= 0) return B.over > 0 ? won() : lost(); if (B.over < 0) return; }
  B.bread += L.inc * (ease ? 1.35 : 1) * dt; if (L.pet) B.pet = Math.min(1, B.pet + dt / (ease ? 38 : 50)); for (const k in B.cd) B.cd[k] = Math.max(0, B.cd[k] - dt);
  if (B.n === 1 && B.loaf && !B.hint) { B.hint = 1; say(tr(HINTS[1.1]), 5); }
  while (B.q.length && B.q[0].at <= B.t) { const s = B.q.shift(), D = FOE[s.k], hp = D.hp * L.hp * (ease ? .7 : 1); B.foes.push({ k: s.k, l: s.l, x: cx(s.l) + rnd(-8, 8), y: TOP + 2, hp, max: hp, t: rnd(0, .5), walk: rnd(0, 4), hit: 0, slow: 0, mark: 0 }); if (s.k === 'cap' || s.k === 'diab') snd('roar', 1, s.k === 'diab' ? .75 : 1); }
  /* bread on the road */
  if (B.loaf) { if ((B.loaf.t -= dt) <= 0) B.loaf = null; } else if ((B.loafT -= dt) <= 0) { B.loafT = 13; const l = pick(L.lanes); B.loaf = { x: cx(l) + pick([-15, 15]), y: fy(5 + (Math.random() * 3 | 0)) - 4, t: 8 }; }
  /* the street */
  if (L.street) { if ((B.streetT -= dt) <= 0 && B.t < B.end + 6) { B.streetT = L.street * rnd(.8, 1.25); const bad = Math.random() < .58, f = bad ? FALSE[Math.random() * L.falses | 0] : null, d = pick([1, -1]), g = d > 0 ? 1 + (Math.random() * 4 | 0) : Math.random() * 4 | 0; B.lane2 = !B.lane2; B.walkers.push({ bad: f, name: f ? f[0] : pick(LOYAL), look: pick(['town1', 'town2', 'fear', 'des']), x: d > 0 ? -8 : W + 8, y: B.lane2 ? STREET - 4 : STREET + 8, d, g, t: 0, walk: 0 }); } }
  for (const w of B.walkers) { const gx = cx(w.g); if (!w.at) { w.x += w.d * 17 * dt; w.walk += dt * 6; if ((gx - w.x) * w.d <= 0) { w.at = 1; w.t = w.bad ? (ease ? 5 : 3.4) : 0; } } else if ((w.t -= dt) <= 0 && !w.gone) { w.gone = 1; if (w.bad) { hurtGate(w.g, B.gates[w.g].max * (ease ? .18 : .25)); say(U('opened').replace('{a}', tr(w.bad[0])).replace('{g}', tr(GATES[w.g])), 3.5); } else { B.bread += 20; tag(w.x, w.y - 30, '+20'); snd('pick', .5); } } } B.walkers = B.walkers.filter(w => !w.gone);
  /* companies */
  const drums = B.foes.filter(f => f.k === 'drum' && !f.down);
  for (const u of B.units) {
    const D = UNIT[u.k], pw = u.lv > 1 ? 1.75 : 1; u.hit = Math.max(0, u.hit - dt); u.act = Math.max(0, u.act - dt); if (D.regen) u.hp = Math.min(u.max, u.hp + D.regen * pw * dt);
    const brave = hopeOn(u.c); u.mute = !brave && B.foes.some(f => f.k === 'doubt' && f.at === u && !f.down); u.sad = !brave && drums.some(f => Math.abs(f.x - u.x) < 62 && Math.abs(f.y - u.y) < 130);
    if (u.mute) continue; const k = u.sad ? .5 : 1; if (D.heal) { for (const v of B.units) if (Math.abs(v.c - u.c) <= 1 && Math.abs(v.r - u.r) <= 1 && v.hp < v.max) { v.hp = Math.min(v.max, v.hp + D.heal * pw * k * dt); if (Math.random() < dt * 2) B.fx.push({ k: 'p', x: v.x + rnd(-8, 8), y: v.y - 14, vx: 0, vy: -40, life: .5, col: '#a8d08a' }); } const g = B.gates[u.c]; g.hp = Math.min(g.max, g.hp + 5 * pw * k * dt); }
    if (!D.dmg) continue; u.t -= dt * k; if (u.t > 0) continue;
    const near = foesIn(u.c).filter(f => f.y > TOP + 8 && f.y < u.y + 22 && f.y > u.y - D.reach * ROW - 10).sort((a, b) => b.y - a.y); if (!near.length) { u.t = .08; continue; } u.t = D.every; u.act = .22; const d = D.dmg * pw;
    if (D.flame) { for (const f of near) hurtFoe(f, d); snd('flame', .5, rnd(.9, 1.1), .5); B.fx.push({ k: 'p', x: u.x + rnd(-6, 6), y: u.y - 20, vx: rnd(-8, 8), vy: -150, life: .5, col: pick(['#f08a3c', '#ffd27a', '#c9482c']) }, { k: 'p', x: u.x + rnd(-6, 6), y: u.y - 20, vx: rnd(-12, 12), vy: -120, life: .5, col: '#f0a84a' }); }
    else if (D.reach === 1) { hurtFoe(near[0], d); if (u.k === 'exec' && near[1]) hurtFoe(near[1], d * .5); snd('hit', .6, rnd(.8, 1.1)); }
    else { B.shots.push({ k: u.k, l: u.c, x: u.x, y: u.y - 16, from: u.y, d, D }); snd('swing', .7, rnd(1, 1.4), .1); }
  }
  for (const s of B.shots) { s.y -= 190 * dt; if (s.y < TOP) s.gone = 1; let hit = null; for (const f of foesIn(s.l)) if (f.y < s.from + 22 && s.y <= f.y - 6 && (!hit || f.y > hit.y)) hit = f; if (hit) { s.gone = 1; if (s.D.splash) { for (const f of B.foes) if (!f.down && Math.hypot(f.x - hit.x, f.y - hit.y) < s.D.splash) { hurtFoe(f, s.d); f.slow = Math.max(f.slow, 1.3); } B.fx.push({ k: 'boom', x: hit.x, y: hit.y - 10, life: .35 }); dust(hit.x, hit.y); snd('slam', .5, 1.5); } else { if (s.D.mark) hit.mark = 3; if (s.D.slow) hit.slow = Math.max(hit.slow, 2.4); hurtFoe(hit, s.d); snd('hit', .35, rnd(1, 1.3)); } burst(hit.x, hit.y - 12, '#d9cdb0', 3); } } B.shots = B.shots.filter(s => !s.gone);
  /* enemies */
  for (const f of B.foes) {
    f.hit = Math.max(0, f.hit - dt); f.act = Math.max(0, (f.act || 0) - dt); if (f.down) { f.kneel -= dt; continue; } const D = FOE[f.k]; f.slow = Math.max(0, f.slow - dt); f.mark = Math.max(0, f.mark - dt);
    if (f.flee) { f.x += f.flee * 70 * dt; f.y -= 24 * dt; f.walk += dt * 14; if (f.x < -20 || f.x > W + 20) { f.down = 1; f.kneel = 0; } continue; }
    f.at = null; let u = null; for (const v of B.units) if (v.c === f.l && f.y >= v.y - 17 && f.y <= v.y + 8 && (!u || v.y < u.y)) u = v;
    let far = null; if (!u && D.far) for (const v of B.units) if (v.c === f.l && v.y > f.y && v.y - f.y < D.far && (!far || v.y < far.y)) far = v;
    if (u || far || f.y >= WALL - 3) { f.at = u; f.t -= dt * (f.slow > 0 ? .6 : 1); if (f.t <= 0) { f.t = D.every; f.act = .25; if (far) { B.fx.push({ k: 'brand', x: f.x, y: f.y - 16, tx: far.x, ty: far.y - 10, life: .5, max: .5 }); hurtUnit(far, D.dmg); } else if (u) hurtUnit(u, D.dmg); else hurtGate(f.l, D.dmg); } }
    else { const v = D.sp * (f.slow > 0 ? .45 : 1); f.y += v * dt; f.walk += v * dt * .55; }
    if (f.k === 'drum' && (f.beat = (f.beat || 0) - dt) <= 0) { f.beat = .72; snd('knock', .55, .55, .3); }
  }
  B.foes = B.foes.filter(f => !(f.down && f.kneel <= 0));
  /* the end of a battle */
  if (!B.over && L.dur) { if (B.t >= L.dur && !B.dawn) { B.dawn = 1; B.dawnT = 0; B.q = []; snd('bell'); snd('gate', 1, 1.2); music('city'); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) B.saviours.push({ x: cx(i) + (j % 2 ? 9 : -9), y: TOP - 4 - j * 20, flag: j === 0, walk: i }); }
    if (B.dawn) { B.dawnT += dt; for (const s of B.saviours) { s.y = Math.min(WALL - 30, s.y + 58 * dt); s.walk += dt * 8; for (const f of B.foes) if (!f.down && !f.flee && s.y > f.y - 14) { f.flee = f.x < 120 ? -1 : 1; if (f.k === 'diab') snd('roar', .8, 1.3); } } if (B.dawnT > 6) { B.over = 1; B.overT = .1; } } }
  else if (!B.over && !B.q.length && !B.foes.length) { B.over = 1; B.overT = 1.8; say(U(B.n === 2 ? 'wonCamp' : 'won'), 3); snd('bell'); }
}

/* ---------- effects: torches, smoke, rain and dust (pictures in fx-sheet.js, made by tools/holy_war_fx.mjs) ---------- */
/* The light round a torch always has the same strength: the flame moves, the brightness of the picture does not. */
function fx(n, x, y, t) { const s = FXS[n]; if (!FXI.complete || !FXI.naturalWidth) return; let i = Math.floor(t * s.fps); if (s.loop) i = (i % s.n + s.n) % s.n; else if (i >= s.n) return; c.drawImage(FXI, i % s.per * s.w, s.y + (i / s.per | 0) * s.h, s.w, s.h, Math.round(x) - s.ox, Math.round(y) - s.oy, s.w, s.h); }
const halo = {}; function glow(x, y, r) { const k = halo[r] = halo[r] || (() => { const q = mkc(r * 2, r * 2), g = q.getContext('2d'), a = g.createRadialGradient(r, r, 1, r, r, r); a.addColorStop(0, 'rgba(255,176,84,.34)'); a.addColorStop(.5, 'rgba(255,150,60,.12)'); a.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = a; g.fillRect(0, 0, r * 2, r * 2); return q; })(); c.drawImage(k, Math.round(x) - r, Math.round(y) - r); }
function torches(list, n, t) { const up = n === 'torch' ? 15 : 10; for (const [x, y] of list) { glow(x, y - up, n === 'torch' ? 26 : 15); fx(n, x, y, calm ? .5 : t + x * .037); } }
const torchAt = n => n === 5 ? [[89, WALL + 38], [151, WALL + 38]] : [48, 96, 144, 192].map(x => [x, WALL + (n === 2 ? 24 : 28)]);
const PLTORCH = { title: 1, night: 1, castle: 1, siege: 1 }, PLSMOKE = { fallen: [[36, 176], [172, 172], [204, 182]] };
/* Rain for the night attack (battle 4), after PixelFX's rain: drops at three depths, each one landing with a small splash. */
const RAIN = [[46, 2.6, 3, '#4d5f86'], [30, 3.6, 6, '#7088b4'], [12, 4.6, 10, '#a2bbdf']];
function rain(t) { if (calm) return; RAIN.forEach(([n, sp, len, col], d) => { for (let i = 0; i < n; i++) { const p = t * sp * (.9 + .2 * hash(i + d * 50)) * .45 + hash(i * 3 + d), k = Math.floor(p), u = p - k, X = hash(i * 7 + k * 13 + d) * (W + 50) - 10, Y = 60 + hash(i * 11 + k * 5 + d) * (H - 60), fall = 190; if (u < .8) { const v = u / .8, y = Y - fall * (1 - v), x = X + (Y - y) * .2; c.fillStyle = col; for (let j = 0; j < len; j += 2) c.fillRect(Math.round(x + j * .2), Math.round(y - j), 1, 2); } else if (d) { const v = (u - .8) / .2, w = 1 + Math.round(v * 2); c.fillStyle = col; if (v < .5) { c.fillRect(Math.round(X), Math.round(Y) - 2, 1, 1); } c.fillRect(Math.round(X) - w, Math.round(Y), 1, 1); c.fillRect(Math.round(X) + w, Math.round(Y), 1, 1); } } }); }
function dust(x, y, n = Math.random() < .5 ? 'dust' : 'dust2') { if (!calm) B.fx.push({ k: 'fx', n, x, y, t: 0, life: FXS[n].n / FXS[n].fps }); }

/* ---------- drawing ---------- */
const fr = w => (Math.floor(w) % 4 + 4) % 4;
function bar(x, y, w, k, col) { c.fillStyle = '#0b070c'; c.fillRect(x - 1, y - 1, w + 2, 4); c.fillStyle = col; c.fillRect(x, y, Math.max(0, Math.round(w * k)), 2); }
function drawBattle() {
  const L = B.L; c.globalAlpha = 1; c.drawImage(field[B.n], 0, 0);
  if (!L.castle) for (let i = 0; i < 5; i++) { const g = B.gates[i], k = g.hp / g.max, sx = g.shake > 0 && !calm ? Math.round(Math.sin(B.t * 60)) : 0, x = cx(i) + sx; if (B.n === 2) { flag(c, x - 5, WALL + 22, [['#e3a93f', 'bolt', '#1f1a26'], ['#cfc6a8', 'book', '#6b2a1f'], ['#e6dcc0', null], ['#a5332a', 'fire', '#f0b04a'], ['#8a2a22', 'axe', '#e6dcc0']][i], B.t + i, 26); } else { gate(c, x, WALL + 36, 26, 28, k, B.over < 0 && B.fell === i, THEME[B.n].wall); c.fillStyle = '#0b070c'; c.fillRect(x - 6, WALL + 14, 12, 12); c.fillStyle = '#4d3a44'; c.fillRect(x - 5, WALL + 15, 10, 10); emb(c, x - 4, WALL + 16, GATEEMB[i], '#efe2c0'); } bar(cx(i) - 13, WALL + (B.n === 2 ? 27 : 38), 26, k, k > .5 ? '#a8c47a' : k > .25 ? '#e3b54a' : '#d2523c'); }
  else { const g = B.gates[0]; bar(60, WALL + 8, 120, g.hp / g.max, g.hp > g.max * .5 ? '#a8c47a' : '#e3b54a'); flag(c, 24, WALL - 8, PLACE.castle.flag, B.t, 24); flag(c, 208, WALL - 8, PLACE.castle.flag, B.t + 1, 24); for (const x of [70, 96, 146, 172]) put(c, person('herald', { back: 0 }), x, WALL + 4); }
  torches(torchAt(B.n), 'torch', B.t);
  /* smoke from a gate that is more than half broken, or from the castle */
  if (B.n !== 2) if (L.castle) { const g = B.gates[0]; if (g.hp < g.max * .5) for (const x of [28, 212]) fx('smoke', x, WALL - 16, calm ? 1 : B.t + x); } else for (let i = 0; i < 5; i++) { const g = B.gates[i]; if (g.hp < g.max * .5) fx('smoke', cx(i), WALL + 12, calm ? 1 : B.t + i * .8); }
  /* where a company may stand */
  if (B.sel) for (const l of L.lanes) for (let r = 1; r < 8; r++) if (!unitAt(l, r)) { const x = l * COL + 5, y = TOP + r * ROW + 2, on = B.showCur && B.cur.c === l && B.cur.r === r; c.fillStyle = on ? 'rgba(255,232,170,.42)' : 'rgba(255,232,170,.13)'; c.fillRect(x, y, COL - 10, ROW - 4); }
  if (B.showCur) { const x = B.cur.c * COL + 4, y = B.cur.r > 7 ? STREET - 24 : TOP + B.cur.r * ROW + 1; c.fillStyle = '#ffe7a6'; for (const [a, b] of [[0, 0], [COL - 14, 0], [0, ROW - 3], [COL - 14, ROW - 3]]) c.fillRect(x + a, y + b, 6, 1); }
  if (B.menu) { const u = B.menu; c.fillStyle = 'rgba(255,232,170,.3)'; c.fillRect(u.x - 19, u.y - 24, 38, 27); }
  if (B.loaf) { const l = B.loaf, y = l.y + Math.round(Math.sin(B.t * 3) * 1.5); shadow(c, l.x, l.y + 4, 7); c.fillStyle = '#2b1a10'; c.fillRect(l.x - 7, y - 6, 14, 9); emb(c, l.x - 7, y - 9, 'loaf', '#e3a85a', 2); c.fillStyle = '#fbe0a8'; c.fillRect(l.x - 4, y - 4, 3, 1); c.fillRect(l.x + 1, y - 4, 3, 1); }
  const all = [...B.units.map(u => ({ y: u.y, u })), ...B.foes.map(f => ({ y: f.y, f })), ...B.saviours.map(s => ({ y: s.y, s }))].sort((a, b) => a.y - b.y);
  for (const { u, f, s } of all) {
    if (u) { company(c, u.k, u.x, u.y - (u.act > .12 && UNIT[u.k].reach === 1 ? 2 : 0), u.lv, B.t, u.act > 0 ? 1 : 0, u.hit > 0); if (u.hp < u.max) bar(u.x - 11, u.y + 1, 22, u.hp / u.max, u.hp > u.max * .4 ? '#a8c47a' : '#e3b54a'); if (u.lv > 1) { c.fillStyle = '#ffe08a'; c.fillRect(u.x - 1, u.y - 29, 3, 1); c.fillRect(u.x, u.y - 30, 1, 3); } if (u.mute || u.sad) { c.fillStyle = u.mute ? '#b9c6e6' : '#c9a0e0'; for (const i of [-4, 0, 4]) c.fillRect(u.x + i, u.y - 30, 2, 2); } }
    else if (f) { const big = f.k === 'diab' ? 2 : f.k === 'cap' ? 1.5 : 1; if (f.y < TOP - 6) continue; shadow(c, f.x, f.y, 7 * big); if (f.k === 'cap') flag(c, f.x + 10, f.y - 4, LOOK.cap.flag, B.t, 32); put(c, person(f.k, { frame: fr(f.walk), hit: f.hit > 0, kneel: f.down && f.k === 'blood' }), f.x, f.y + (f.act > .1 ? 2 : 0), big); if (f.slow > 0 && !f.down) { c.fillStyle = '#cfd6dc'; c.fillRect(f.x - 5, f.y, 10, 1); c.fillRect(f.x - 6, f.y - 1, 1, 1); c.fillRect(f.x + 5, f.y - 1, 1, 1); } if (f.hp < f.max && !f.down && f.k !== 'diab') bar(f.x - 8, f.y - 27 * big - 1, 16, f.hp / f.max, '#d2523c'); }
    else { if (s.flag) flag(c, s.x + 6, s.y - 3, ['#f0e6cc', 'shield', '#d9a43c'], B.t + s.x, 32); put(c, person('soldier', { frame: fr(s.walk) }), s.x, s.y); }
  }
  for (const s of B.shots) { const x = Math.round(s.x), y = Math.round(s.y); if (s.k === 'cred' || s.k === 'conv') { c.fillStyle = s.k === 'cred' ? '#f4e2a8' : '#e6dcc0'; c.fillRect(x, y - 8, 1, 9); c.fillRect(x - 1, y - 6, 1, 5); c.fillStyle = '#c98a2f'; c.fillRect(x - 2, y + 1, 4, 1); c.fillRect(x, y + 2, 1, 2); } else if (s.k === 'hope') { c.fillStyle = '#dfe6ec'; c.fillRect(x, y - 5, 1, 7); c.fillRect(x - 2, y + 1, 5, 1); c.fillRect(x - 2, y - 3, 5, 1); } else if (s.k === 'boan') { c.fillStyle = '#ffd27a'; c.fillRect(x, y - 7, 2, 4); c.fillRect(x - 2, y - 3, 2, 4); c.fillRect(x, y + 1, 2, 3); } else { c.fillStyle = '#0b070c'; c.fillRect(x - 2, y - 2, 5, 5); c.fillStyle = '#c9c2b6'; c.fillRect(x - 1, y - 1, 3, 3); } }
  for (const w of B.walkers) { shadow(c, w.x, w.y, 7); put(c, person(w.look, { frame: w.at ? 0 : fr(w.walk) }), w.x, w.y, 1, w.d < 0); }
  for (const f of B.fx) { if (f.k === 'fx') fx(f.n, f.x, f.y, f.t); else if (f.k === 'p') { c.fillStyle = f.col; c.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); } else if (f.k === 'ring') { c.strokeStyle = `rgba(255,241,205,${clamp(f.life * .6, 0, .6)})`; c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y, f.r, Math.PI, 0); c.stroke(); } else if (f.k === 'boom') { c.fillStyle = `rgba(227,169,63,${f.life})`; for (let i = 0; i < 10; i++) { const a = i * .63, q = 30 * (1 - f.life / .35); c.fillRect(Math.round(f.x + Math.cos(a) * q), Math.round(f.y + Math.sin(a) * q * .7), 3, 3); } } else if (f.k === 'brand') { const k = 1 - f.life / f.max, x = f.x + (f.tx - f.x) * k, y = f.y + (f.ty - f.y) * k - Math.sin(k * 3.14) * 14; c.fillStyle = '#f08a3c'; c.fillRect(x - 1, y - 1, 4, 4); c.fillStyle = '#ffe08a'; c.fillRect(x, y, 2, 2); } }
  /* night: each company carries its own light */
  const dark = L.dark ? .62 : L.castle ? .4 * (1 - clamp((B.t - L.dur + 50) / 50, 0, 1)) : 0;
  if (dark > .01) { dc.globalCompositeOperation = 'source-over'; dc.clearRect(0, 0, W, H); dc.fillStyle = `rgba(8,8,26,${dark})`; dc.fillRect(0, 0, W, H); dc.globalCompositeOperation = 'destination-out'; const hole = (x, y, r, a) => { const g = dc.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); dc.fillStyle = g; dc.fillRect(x - r, y - r, 2 * r, 2 * r); }; for (const u of B.units) hole(u.x, u.y - 14, 44, .9); for (let i = 0; i < 5; i++) hole(cx(i), WALL + 14, 34, .8); for (const [x, y] of torchAt(B.n)) hole(x, y - 14, 30, .75); for (const f of B.foes) if (f.k === 'fire' || f.k === 'diab') hole(f.x, f.y - 16, 34, .7); if (B.loaf) hole(B.loaf.x, B.loaf.y, 18, .8); c.drawImage(dk, 0, 0); c.fillStyle = '#d6e4ff'; for (const f of B.foes) if (!f.down && f.k !== 'diab' && f.k !== 'cap') { c.fillStyle = LOOK[f.k].eye; c.fillRect(Math.round(f.x) - 2, Math.round(f.y) - 20, 1, 1); c.fillRect(Math.round(f.x) + 1, Math.round(f.y) - 20, 1, 1); } }
  if (L.dark) rain(B.t);
  if (B.dawn) { c.fillStyle = `rgba(255,214,150,${Math.min(.16, B.dawnT * .05)})`; c.fillRect(0, 0, W, H); }
}
function label(x, y, t, col, bg, size = 13) { const s = view.s, X = (x * s + view.ox) * dpr; m.font = `700 ${size * dpr}px "Alegreya Sans","Trebuchet MS",sans-serif`; m.textAlign = 'center'; m.textBaseline = 'middle'; const w = m.measureText(t).width, px = clamp(X, w / 2 + 6 * dpr, cv.width - w / 2 - 6 * dpr), py = (y * s + view.oy) * dpr; if (bg) { m.fillStyle = bg; m.fillRect(px - w / 2 - 5 * dpr, py - size * .68 * dpr, w + 10 * dpr, size * 1.36 * dpr); } else { m.lineWidth = 3 * dpr; m.strokeStyle = '#0b070c'; m.lineJoin = 'round'; m.strokeText(t, px, py); } m.fillStyle = col; m.fillText(t, px, py + dpr * .5); }
/* the people stand in front of the torches and the smoke */
function castOf(k, cast) { const p = PLACE[k]; for (const [n, x, face] of cast || []) { const y = p.onwall ? 296 : 298; shadow(c, x, y, 13); put(c, person(n), x, y, n === 'diab' ? 2 : 1.5, face > 0 ? 0 : 1); } }
let slow = 0, plain = false;
function draw() {
  const t0 = performance.now(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (mode === 'play' && B) drawBattle(); else { const k = scene.bg, t = calm ? .5 : T; drawPlace(c, k, null, calm ? 0 : T); if (PLTORCH[k]) torches([60, 100, 140, 180].map(x => [x, 224]), 'small', t); for (const [x, y] of PLSMOKE[k] || []) fx('smoke', x, y, t + x); castOf(k, scene.cast); }
  if (!plain) print(c);
  m.setTransform(1, 0, 0, 1, 0, 0); m.imageSmoothingEnabled = false; if (mode !== 'play') view.oy += ((view.to || 0) - view.oy) * (calm ? 1 : .18); m.fillStyle = mode === 'play' ? '#150f18' : PLACE[scene.bg].sky[0]; m.fillRect(0, 0, cv.width, cv.height); m.drawImage(lo, view.ox * dpr, view.oy * dpr, W * view.s * dpr, H * view.s * dpr);
  if (mode !== 'play') { const y = (view.oy + H * view.s) * dpr - 1; m.fillStyle = '#150f18'; if (y < cv.height) m.fillRect(0, y, cv.width, cv.height - y); }
  if (mode === 'play' && B) { for (const w of B.walkers) label(w.x, w.y - 30, tr(w.name), w.at && w.bad ? '#fff' : '#2b1a18', w.at && w.bad ? '#a63428' : '#e9dcbc', 14); for (const g of B.tags) label(g.x, g.y, g.t, g.col, null, 15); }
  if (performance.now() - t0 > 24) { if (++slow > 40) plain = true; } else slow = Math.max(0, slow - 1);
}

/* ---------- panels, cards, input ---------- */
let scene = { bg: 'title', cast: [] };
PLACE.title = { sky: ['#1c1a30', '#b5654a'], hill: '#4a4838', fg: '#3a372c', wall: '#8a7d70', roof: '#8a4636', flag: null, lit: 1, tents: 1 };
const portrait = () => innerWidth < innerHeight;
function fit() {
  const menu = mode !== 'play', port = portrait(), st = $('#stage'); let w, h;
  if (menu) { h = innerHeight - (port ? 0 : 16); w = port ? Math.min(innerWidth, h * .8) : Math.min(innerWidth - 28, h * (innerHeight < 480 ? 1.25 : .66)); if (port) h = Math.min(h, w * 2.05); }
  else if (port) { const H0 = innerHeight - $('#top').offsetHeight - $('#bar').offsetHeight, s = Math.min(innerWidth / W, H0 / H); w = W * s; h = H * s; }
  else { const s = Math.min((innerHeight - 16) / H, (innerWidth - 330) / W); w = W * s; h = H * s; }
  st.style.width = w + 'px'; st.style.height = h + 'px'; dpr = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const s = menu ? Math.max(w / W, h / H * .94) : w / W; view = { s, ox: (w - W * s) / 2, oy: 0 }; aim(1); if (bgk) backdrop(bgk, 1); if (mode) draw();
}
/* In a story the picture slides up so that the people stand clear of the words; on the title it slides down, clear of the name. */
function aim(now) { if (mode === 'play') return; const s = view.s, h = $('#stage').clientHeight; let y = 0; if (mode === 'story') y = Math.min(0, $('#paper').offsetTop - 306 * s); else if (mode === 'title') { const g = $('#go').getBoundingClientRect().top - $('#stage').getBoundingClientRect().top; y = clamp(g - 262 * s, 0, 70 * s); } view.to = y; if (now) view.oy = y; }
let bg = null;
function backdrop(k, force) { if (k === bgk && !force) return; bgk = k; if (!bg) { bg = document.createElement('canvas'); bg.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;image-rendering:pixelated'; document.body.prepend(bg); } const r = innerHeight / innerWidth; bg.width = 240; bg.height = Math.max(20, Math.round(240 * Math.min(r, 1.6))); const g = bg.getContext('2d'), y = clamp(170 - bg.height * .55, 0, H - bg.height); g.drawImage(buildPlace(k), 0, -y); g.fillStyle = 'rgba(21,15,24,.74)'; g.fillRect(0, 0, 240, bg.height); }
function show(x) { mode = x; document.body.classList.toggle('menu', x !== 'play'); $('#title').hidden = x !== 'title'; $('#story').hidden = x !== 'story'; $('#sheet').hidden = x !== 'sheet'; if (x !== 'play') { $('#say').hidden = true; closeMenu(); } $('#list').hidden = false; fit(); }
function words() {
  document.documentElement.lang = lang; document.title = tr(UI.title); document.querySelectorAll('[data-t]').forEach(e => { e.textContent = U(e.dataset.t); });
  $('#go').textContent = save.cur > 6 ? U('again') : save.cur > 1 ? U('cont') : U('start'); $('#dif').textContent = U(save.easy ? 'easyOn' : 'easyOff'); $('#snd').textContent = U(save.mute ? 'soundOff' : 'soundOn'); $('#psb').textContent = 'II'; $('#psb').setAttribute('aria-label', U('pause')); $('#spd').setAttribute('aria-label', U('speed')); cv.setAttribute('aria-label', tr(UI.title) + '. ' + U('keys')); if (B) cards();
}
function toTitle() { B = null; scene = { bg: 'title', cast: [] }; music('theme'); show('title'); backdrop('title'); words(); }
function cards() {
  const L = B.L, bar = $('#bar'); bar.textContent = '';
  L.cards.forEach((k, i) => { const D = UNIT[k], b = document.createElement('button'); b.className = 'card'; b.style.setProperty('--c', D.c); b.dataset.k = k; b.setAttribute('aria-label', `${tr(WHO[k][0])}. ${tr(WHO[k][1])} ${U('bread')}: ${D.cost}`); const p = mkc(24, 26), g = p.getContext('2d'); if (k === 'barr') { g.translate(12, 24); g.scale(.6, 1); barricade(g, 0, 0); } else put(g, person(k), 12, 25); const u = document.createElement('u'), n = document.createElement('b'), s = document.createElement('small'); n.textContent = D.cost; s.textContent = i + 1; b.append(p, n, s, u); b.onclick = () => choose(k); bar.append(b); });
  if (B.n >= 3) { const b = document.createElement('button'); b.className = 'card'; b.id = 'pet'; b.innerHTML = '<i></i><canvas width="24" height="26"></canvas><span></span>'; b.querySelector('span').textContent = U('pet'); const g = b.querySelector('canvas').getContext('2d'); g.fillStyle = '#2b1a18'; g.fillRect(4, 4, 16, 18); g.fillStyle = '#fff6de'; g.fillRect(5, 5, 14, 16); g.fillStyle = '#8d7a66'; for (const y of [8, 11, 14]) g.fillRect(7, y, 10, 1); g.fillStyle = '#a63428'; g.fillRect(10, 17, 5, 5); b.onclick = petition; bar.append(b); }
  hud(1);
}
let hudT = 0;
function hud(force) {
  const now = performance.now(); if (!force && now - hudT < 90) return; hudT = now; const L = B.L; $('#breadn').textContent = Math.floor(B.bread);
  document.querySelectorAll('.card[data-k]').forEach(b => { const k = b.dataset.k, D = UNIT[k], used = D.only && B.units.some(u => u.k === k); b.classList.toggle('on', B.sel === k); b.classList.toggle('poor', B.bread < D.cost || !!used); b.querySelector('u').style.transform = `scaleY(${(B.cd[k] || 0) / D.cd})`; });
  const p = $('#pet'); if (p) { p.classList.toggle('poor', !L.pet || B.pet < 1); p.querySelector('i').style.height = L.pet ? B.pet * 100 + '%' : 0; p.querySelector('span').textContent = L.pet ? U('pet') : U('petWait'); }
  const w = [...new Set(L.waves.map(x => x[0]))], i = w.filter(x => x <= B.t + 1).length, k = L.dur ? B.t / L.dur : B.t / (B.end + 14);
  let s = L.dur ? `${U('sunrise')}: ${Math.max(0, Math.ceil(L.dur - B.t))}` : `${portrait() ? '' : tr(LEVELNAMES[B.n - 1]) + '. '}${U('wave')} ${Math.max(1, i)} ${U('of')} ${w.length}`; if (B.taken) s += `. ${U('takenS')}: ${B.taken}`; $('#progt').textContent = s; $('#progi').style.width = clamp(k, 0, 1) * 100 + '%';
}
function choose(k) { if (!B || B.over || B.paused) return; closeMenu(); B.sel = B.sel === k ? null : k; if (B.sel) say(`${tr(WHO[k][0])}. ${tr(WHO[k][1])}`, 4); hud(1); }
function openMenu(u) {
  B.menu = u; B.sel = null; const e = $('#menu'), D = UNIT[u.k], s = view.s; e.textContent = ''; const h = document.createElement('b'), a = document.createElement('button'), b = document.createElement('button'); h.textContent = tr(WHO[u.k][0]); a.textContent = u.lv > 1 ? U('full') : `${U('up')}: ${upCost(u)}`; a.disabled = u.lv > 1; a.onclick = () => strengthen(u); b.textContent = U('recall'); b.onclick = () => recall(u); e.append(h, a, b); e.hidden = false;
  const W0 = $('#stage').clientWidth, H0 = $('#stage').clientHeight; e.style.left = clamp(u.x * s - 88, 4, W0 - 180) + 'px'; e.style.top = clamp(u.y * s + 8 + e.offsetHeight > H0 ? u.y * s - 34 * s - e.offsetHeight : u.y * s + 8, 4, H0 - e.offsetHeight - 4) + 'px';
}
function closeMenu() { $('#menu').hidden = true; if (B) B.menu = null; }
function tap(x, y) { /* in picture units */
  if (!B || B.paused || B.over) return; const near = (a, b, r) => Math.hypot(x - a, y - b) < r;
  if (B.loaf && near(B.loaf.x, B.loaf.y - 2, 17)) { B.bread += 40; tag(B.loaf.x, B.loaf.y - 10, '+40'); B.loaf = null; snd('pick'); return; }
  const w = B.walkers.filter(w => !w.gone && Math.abs(w.x - x) < 26 && y > w.y - 38 && y < w.y + 10).sort((a, b) => Math.hypot(a.x - x, a.y - 12 - y) - Math.hypot(b.x - x, b.y - 12 - y))[0];
  if (w) { w.gone = 1; if (w.bad) { B.bread += 15; say(`${tr(w.bad[0])} ${U('caught')} ${tr(w.bad[1])}. +15`, 3); burst(w.x, w.y - 10, '#a63428', 10); snd('hit', 1, .8); B.caught = (B.caught || 0) + 1; } else { B.bread = Math.max(0, B.bread - 25); say(`${tr(w.name)} ${U('loyal')} −25`, 3); snd('hurt'); } return; }
  if (y > WALL + 6) { closeMenu(); return; } const l = clamp(x / COL | 0, 0, 4), r = clamp((y - TOP) / ROW | 0, 0, 7), u = unitAt(l, r) || B.units.find(v => v.c === l && y > v.y - 28 && y < v.y + 3);
  B.cur = { c: l, r }; if (u && !(B.sel && !unitAt(l, r))) { B.menu === u ? closeMenu() : openMenu(u); return; } if (!$('#menu').hidden) { closeMenu(); return; } if (B.sel) place(B.sel, l, r);
}
cv.addEventListener('pointerdown', e => { audio(); if (mode !== 'play') return; const q = cv.getBoundingClientRect(); B.showCur = false; tap((e.clientX - q.left - view.ox) / view.s, (e.clientY - q.top - view.oy) / view.s); });
cv.addEventListener('pointermove', e => { if (mode !== 'play' || !B || e.pointerType !== 'mouse') return; const q = cv.getBoundingClientRect(), x = (e.clientX - q.left) / view.s, y = (e.clientY - q.top) / view.s; B.cur = { c: clamp(x / COL | 0, 0, 4), r: clamp((y - TOP) / ROW | 0, 0, 7) }; B.showCur = !!B.sel && y < WALL && y > TOP; });
addEventListener('keydown', e => {
  audio(); if (mode === 'story') { if ((e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') && !e.target.closest?.('button')) { e.preventDefault(); advance(); } return; }
  if (mode !== 'play' || !B) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (/^[pP]$|^Escape$/.test(e.key)) { e.preventDefault(); if (!$('#menu').hidden) closeMenu(); else pause(); return; } if (B.paused) return;
  if (d) { e.preventDefault(); B.showCur = true; B.cur = { c: clamp(B.cur.c + d[0], 0, 4), r: clamp(B.cur.r + d[1], 1, B.L.street ? 8 : 7) }; } else if (/^[1-6]$/.test(e.key)) { const k = B.L.cards[e.key - 1]; if (k) choose(k); } else if (e.key === ' ') { e.preventDefault(); petition(); }
  else if (e.key === 'Enter' && !e.target.closest?.('button')) { e.preventDefault(); const q = B.cur, l = B.loaf, w = q.r > 7 && B.walkers.filter(w => !w.gone && Math.abs(w.x - cx(q.c)) < 26).sort((a, b) => !a.bad - !b.bad || Math.abs(a.x - cx(q.c)) - Math.abs(b.x - cx(q.c)))[0]; if (w) return tap(w.x, w.y - 12); if (q.r > 7) return; if (l && Math.abs(l.x - cx(q.c)) < 24 && Math.abs(l.y + 4 - fy(q.r)) < 4) return tap(l.x, l.y - 2);
    const u = unitAt(B.cur.c, B.cur.r); if (u) { openMenu(u); $('#menu button').focus(); } else if (B.sel) place(B.sel, B.cur.c, B.cur.r); }
});

/* story */
let Q = [], onEnd = null, asking = null;
function tell(key, then) { Q = [...SCENES[key]]; onEnd = then; asking = null; show('story'); advance(); }
function advance() {
  if (asking) return; snd('page', 1, rnd(.9, 1.2)); const x = Q.shift(); if (!x) { const f = onEnd; onEnd = null; f?.(); return; }
  if (x.bg) { scene = { bg: x.bg, cast: (x.cast || []).filter(p => LOOK[p[0]]) }; backdrop(x.bg); return advance(); }
  const p = $('#paper'); p.textContent = ''; const add = (tag, t, to = p) => { const e = document.createElement(tag); e.textContent = t; to.append(e); return e; };
  if (x.ask) { asking = x; add('h2', tr(x.ask)); const o = add('div', ''); o.className = 'opts'; for (const op of x.opts) add('button', tr(op.t), o).onclick = e => { e.stopPropagation(); asking = null; Q = [...op.then, ...(op.no ? [x] : []), ...Q]; advance(); }; p.classList.remove('long'); aim(); return; }
  let t; if (x.verse) { t = tr(GRACE.t); add('p', t); add('cite', tr(GRACE.ref)); } else { const who = P[x[0]]; t = x[lang === 'uk' ? 2 : 1]; if (who) add('h2', tr(who)); add('p', t); } p.classList.toggle('long', t.length > 185);
  const f = add('div', ''); f.className = 'foot'; add('button', U('skip'), f).onclick = e => { e.stopPropagation(); Q = []; advance(); }; add('button', U('next'), f); aim();
}
$('#story').addEventListener('click', () => { audio(); advance(); });

/* sheets */
function sheet(build) { const s = $('#sheet'); s.textContent = ''; s.scrollTop = 0; build(s); show('sheet'); }
const el = (tag, t, cls, to) => { const e = document.createElement(tag); if (t != null) e.textContent = t; if (cls) e.className = cls; to?.append(e); return e; };
const btn = (t, f, to, main) => { const b = el('button', t, 'btn' + (main ? ' main' : ''), to); b.onclick = () => { audio(); f(); }; return b; };
function verse(v, to) { const d = el('div', null, 'vs', to); el('p', tr(v.t), '', d); el('cite', tr(v.ref) + (lang === 'uk' ? ', переклад Огієнка' : ', BSB'), '', d); }
function won() { const n = B.n; save.won[n - 1] = 1; save.cur = Math.max(save.cur, n + 1); keep(); B = null; music(n === 1 ? 'theme' : 'city'); tell('out' + n, () => sheet(s => { s.style.justifyContent = 'safe center'; el('h2', tr(LEVELNAMES[n - 1]), '', s); verse(VERSES[n - 1], s); const r = el('div', null, 'row', s); r.style.marginTop = '12px'; btn(U('next'), () => n < 6 ? chapter(n + 1) : ending(), r, 1); })); }
function lost() { const n = B.n, g = B.fell, L = B.L; save.fail = (save.fail || 0) + 1; keep(); B = null; music('theme'); scene = { bg: 'fallen', cast: [] }; sheet(s => { s.style.justifyContent = 'safe center'; el('h2', L.castle ? U('lostCastle') : n === 2 ? U('lostCamp') : `${tr(GATES[g])} ${U('lost')}`, '', s); el('p', U('lostT'), '', s); const r = el('div', null, 'row', s); r.style.marginTop = '12px'; btn(U('retry'), () => begin(n), r, 1); if (!save.easy) btn(U('gentle'), () => { save.easy = true; keep(); begin(n); }, r); btn(U('quit'), toTitle, r); }); }
function chapter(n) { music('theme'); tell('intro' + n, () => begin(n)); }
function ending() { music('city'); scene = { bg: 'dawn', cast: [] }; sheet(s => { s.style.justifyContent = ''; el('h2', U('end'), '', s); el('p', U('endT'), '', s); verse(VERSES[5], s); const l = el('div', null, 'links', s); for (const [k, u] of [['l1', '/pytannia/'], ['l2', '/growing/'], ['l3', '/bible/']]) { const a = el('a', U(k), '', l); a.href = 'https://eku279.github.io' + u; a.target = '_blank'; a.rel = 'noopener'; } el('p', U('credit'), 'fine', s); btn(U('back'), toTitle, el('div', null, 'row', s), 1); }); }
function battles() { sheet(s => { s.style.justifyContent = ''; el('h2', U('battles'), '', s); const l = el('div', null, 'list', s); LEVELNAMES.forEach((x, i) => { const b = el('button', null, '', l); el('span', i + 1, '', b); b.append(i < save.cur ? tr(x) : `${tr(x)}. ${U('locked')}`); b.disabled = i >= save.cur; b.onclick = () => { audio(); chapter(i + 1); }; }); btn(U('back'), toTitle, el('div', null, 'row', s)); }); }
function verses() { sheet(s => { s.style.justifyContent = ''; el('h2', U('verses'), '', s); let any = 0; VERSES.forEach((v, i) => { if (save.won[i]) { verse(v, s); any = 1; if (i === 1) verse(GRACE, s); } }); if (!any) el('p', U('verseNone'), '', s); el('p', U('credit'), 'fine', s); btn(U('back'), toTitle, el('div', null, 'row', s)); }); }
function pause() {
  if (!B || B.over || B.paused) return; B.paused = true; closeMenu(); const o = document.createElement('section'); o.className = 'ov sheet'; o.id = 'pausebox'; el('h2', U('paused'), '', o); const l = el('div', null, 'list', o), go = (t, f) => { const b = el('button', t, '', l); b.onclick = f; return b; }, end = () => { o.remove(); if (B) B.paused = false; };
  go(U('resume'), end).id = 'resume'; const n = B.n; go(U('retry'), () => { o.remove(); begin(n); }); const m1 = go(U(save.mute ? 'soundOff' : 'soundOn'), () => { mute(); m1.textContent = U(save.mute ? 'soundOff' : 'soundOn'); }); const g1 = go(U('other'), () => { setLang(); o.remove(); B.paused = false; pause(); }); go(U('quit'), () => { o.remove(); toTitle(); }); el('p', tr(HINTS[n]), '', o); if (matchMedia('(pointer:fine)').matches) el('p', U('keys'), 'fine', o); $('#stage').append(o); $('#resume').focus();
}
function mute() { save.mute = !save.mute; keep(); audio(); if (master) master.gain.value = save.mute ? 0 : 1; words(); }
function setLang() { lang = lang === 'uk' ? 'en' : 'uk'; try { localStorage.setItem('site-lang', lang); } catch {} $('#say').hidden = true; words(); }
$('#go').onclick = () => { audio(); if (save.cur > 6) save.cur = 7; chapter(save.cur > 6 ? 1 : save.cur); }; $('#bat').onclick = () => { audio(); battles(); }; $('#ver').onclick = () => { audio(); verses(); }; $('#lng').onclick = () => { audio(); setLang(); }; $('#dif').onclick = () => { save.easy = !save.easy; keep(); words(); }; $('#snd').onclick = mute; $('#psb').onclick = pause; $('#spd').onclick = e => { speed = speed === 1 ? 2 : 1; e.currentTarget.textContent = speed + '×'; };
{ const g = $('#bread canvas').getContext('2d'); emb(g, 1, 1, 'loaf', '#e3a85a'); }

/* the clock */
let lastT = 0, acc = 0; const STEP = 1 / 60;
function frame(ts) { requestAnimationFrame(frame); const dt = Math.min(.05, (ts - lastT) / 1000 || 0); lastT = ts; if (window.HW?.hold) return; T += dt; if (mode === 'play' && B && !B.paused) { acc += dt * speed; while (acc >= STEP && B && mode === 'play') { acc -= STEP; update(STEP); } if (B && mode === 'play') hud(); } draw(); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') pause(); AC?.suspend?.(); } else if (AC) AC.resume().catch(() => {}); });
addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200));
window.HW = { LEVEL, get B() { return B; }, get mode() { return mode; }, begin, place, strengthen, petition, tap, update, draw, chapter, ending, tell, save, UNIT, FOE, hud, advance, setLang, STEP, hold: false }; /* used by the automatic tests */
toTitle(); fit(); document.fonts?.ready.then(() => fit()); requestAnimationFrame(frame);
}
