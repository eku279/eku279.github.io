'use strict';
/* Animals, their numbers, and contests between them */
const xpFor = l => Math.floor(.8 * l ** 3), an = s => (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s;
const cap = s => s[0].toUpperCase() + s.slice(1);
const movesAt = (k, lv) => [...new Set(K[k].learn.filter(a => a[0] <= lv).map(a => a[1]))].slice(-4);
function make(k, lv, g, o = {}) { const y = K[k].y && lv < K[k].grow ? 1 : 0, a = { k, lv, g: g || (Math.random() < .5 ? 'm' : 'f'), y, xp: xpFor(lv), mv: (o.mv || movesAt(k, lv)).map(id => ({ id, u: M[id].pp })), st: null }; if (o.rare) a.rare = 1; a.hp = stats(a).hp; return a; }
function stats(a) { const b = K[a.k].b, f = a.y ? .84 : 1, s = i => Math.floor(b[i] * f * a.lv / 50) + 5; return { hp: Math.floor(b[0] * f * a.lv / 50) + a.lv + 10, atk: s(1), def: s(2), spd: s(3) }; }
const nameOf = a => a.y ? K[a.k].y : K[a.k].n, art = (a, flip) => pic(a.k, a.y, a.rare, flip), alive = () => S.party.filter(a => a.hp > 0);
const heal = () => { for (const a of S.party) { a.hp = stats(a).hp; for (const m of a.mv) m.u = M[m.id].pp; } };
const reg = k => S.reg[k] ||= { m: 0, f: 0 }, pairs = () => Object.values(S.reg).filter(r => r.m && r.f).length;

let B = null;
function guess(a, d, m, A = B?.up, D = B?.up) { if (!m.p) return 0; const x = stats(a), y = stats(d); return ((2 * a.lv / 5 + 2) * m.p * x.atk / y.def / 50 + 2) * versus(m.t, K[d.k].t) * (m.t === K[a.k].t ? 1.4 : 1); }
const lift = n => n >= 0 ? (2 + n) / 2 : 2 / (2 - n), fresh = () => ({ atk: 0, def: 0, acc: 0, sleep: 0 });
const msg = t => { B.last = t; return say(t, { auto: 520 }); };

function drawBattle() {
  const L = LAND[B.land], n = isNight(), sky = n ? ['#26305c', '#6a78a8'] : L.sky;
  for (let i = 0; i < 10; i++) R(0, i * 6, W, 6, mix(sky[0], sky[1], i / 9)); if (n) for (let i = 0; i < 16; i++) R(rnd(i, 3) * 160 | 0, rnd(i, 4) * 40 | 0, 1, 1, '#fff6d0');
  const hill = n ? mix(L.hill, '#26305c', .5) : L.hill, g = n ? mix(L.g, '#26305c', .42) : L.g, g2 = n ? mix(L.g2, '#26305c', .42) : L.g2;
  for (let x = 0; x < W; x += 2) { const h = 9 + Math.sin(x / 17) * 5 + Math.sin(x / 7 + 2) * 2 | 0; R(x, 54 - h, 2, h + 2, hill); } R(0, 54, W, 48, g); for (let i = 0; i < 26; i++) R(rnd(i, 8) * 156 | 0, 57 + (rnd(i, 9) * 42 | 0), 4, 1, g2);
  const oval = (x, y, a, b) => { for (let j = -b; j <= b; j++) { const w = Math.sqrt(1 - j * j / (b * b + .1)) * a | 0; R(x - w, y + j, w * 2, 1, j > b - 3 ? dark(g2) : g2); } }; oval(118, 60, 40, 7); oval(40, 98, 44, 8);
  const F = B.fx, bob = Math.sin(clock / 420) > .3 ? 1 : 0;
  const put = (a, x, y, flip, f) => { if (!a || f.hide) return; const s = art(a, flip), h = Math.max(0, 56 - f.drop); if (f.flash && clock % 120 < 60) return; cx.save(); cx.globalAlpha = f.a ?? 1; if (f.sil) cx.drawImage(shadow(s, f.sil), x + f.x, y + f.y, 56, 56); else if (h) cx.drawImage(s, 0, 0, 56, h, x + f.x | 0, y + f.y + f.drop | 0, 56, h); cx.restore(); };
  put(B.foe, 91, 4 + (B.foe?.hp > 0 && !B.fs.sleep ? bob : 0), 0, F.f); put(B.me, 12, 43 + (B.me?.hp > 0 ? 1 - bob : 0), 1, F.m);
  if (F.gift) F.gift();
  if (B.foe && B.card) { const a = B.foe, r = S.reg[a.k]; box(2, 3, 78, 27); T(cap(nameOf(a)), 7, 6, INK, 9); mark(a.g, 7 + wide(cap(nameOf(a)), 9) + 3, 6); T('Lv ' + a.lv, 7, 16, '#6a5444', 9); bar(34, 19, 41, B.sf / stats(a).hp); if (B.fs.sleep) T('z', 71, 5, '#5a5ab0', 9); else if (!B.trainer && r && r[a.g]) { R(70, 7, 5, 5, INK); R(71, 8, 3, 3, '#6fc04a'); } }
  if (B.me && B.card) { const a = B.me, s = stats(a); box(76, 64, 82, 34); T(cap(nameOf(a)), 81, 67, INK, 9); mark(a.g, 81 + wide(cap(nameOf(a)), 9) + 3, 67); T('Lv ' + a.lv, 81, 77, '#6a5444', 9); bar(107, 80, 46, B.sm / s.hp); T(Math.ceil(B.sm) + '/' + s.hp, 153, 85, INK, 9, 'right'); const a0 = xpFor(a.lv), a1 = xpFor(a.lv + 1); R(81, 92, 40, 2, '#d8c49c'); R(81, 92, 40 * Math.min(1, (a.xp - a0) / (a1 - a0)) | 0, 2, '#3f8fd0'); if (B.ms.sleep) T('z', 149, 66, '#5a5ab0', 9); }
  box(0, 100, W, 44); if (!ui.some(u => u.say) && B.last) wrap(B.last, ui.length ? 58 : 140).slice(0, 3).forEach((l, i) => T(l, 8, 106 + i * 12, INK));
  if (B.wipe != null) { const k = B.wipe; for (let i = 0; i < 9; i++) R(i % 2 ? W * (1 - k) : 0, i * 16, W * k, 16, INK); }
}
const mix = (a, b, t) => { const p = hex(a), q = hex(b); return rgb(p.map((v, i) => v + (q[i] - v) * t)); };
const sideFx = () => ({ x: 0, y: 0, drop: 0, a: 1 });
async function slideHp(foe, to) { const k = foe ? 'sf' : 'sm', from = B[k]; await tween(Math.min(700, 180 + Math.abs(from - to) * 14), t => { B[k] = from + (to - from) * t; }); }
async function enter(a, foe) { if (foe) { B.foe = a; B.fs = fresh(); B.sf = a.hp; } else { B.me = a; B.ms = fresh(); B.sm = a.hp; B.used.add(a); } const f = B.fx[foe ? 'f' : 'm'] = sideFx(); f.x = foe ? 80 : -80; await tween(380, t => { f.x = (foe ? 80 : -80) * (1 - t) ** 2; }); }

async function useMove(foe, mv) {
  const a = foe ? B.foe : B.me, d = foe ? B.me : B.foe, as = foe ? B.fs : B.ms, ds = foe ? B.ms : B.fs, me = (foe ? (B.trainer ? 'Their ' : 'The wild ') : 'Your ') + nameOf(a), him = (foe ? 'your ' : B.trainer ? 'their ' : 'the wild ') + nameOf(d), F = B.fx[foe ? 'f' : 'm'], D = B.fx[foe ? 'm' : 'f'];
  if (as.sleep) { as.sleep--; if (as.sleep) { await msg(me + ' is fast asleep.'); return; } await msg(me + ' wakes up.'); }
  const m = M[mv.id]; if (mv.u) mv.u--; await msg(`${me} uses ${m.n}!`);
  const go = foe ? -1 : 1; await tween(110, t => { F.x = 10 * t * go; F.y = -4 * Math.sin(t * 3); }); await tween(110, t => { F.x = 10 * (1 - t) * go; F.y = 0; });
  if (m.acc && Math.random() * 100 > m.acc * 3 / (3 + as.acc)) { Snd.fx('miss'); await msg('It misses.'); return; }
  if (m.p) {
    const v = versus(m.t, K[d.k].t), crit = Math.random() < 1 / 16, dmg = Math.max(1, Math.floor(guess(a, d, m) * lift(as.atk) / lift(ds.def) * (crit ? 1.5 : 1) * (.86 + Math.random() * .14)));
    Snd.fx(v > 1 ? 'strong' : v < 1 ? 'weak' : 'hit'); D.flash = 1; await wait(260); D.flash = 0; d.hp = Math.max(0, d.hp - dmg); await slideHp(!foe, d.hp);
    if (crit) await msg('Right on the spot!'); if (v > 1) await msg('That worked very well.'); if (v < 1) await msg('That did not do much.');
    if (m.fx === 'recoil') { a.hp = Math.max(1, a.hp - Math.ceil(dmg / 4)); await slideHp(foe, a.hp); await msg(me + ' is winded.'); }
    if (ds.sleep && d.hp > 0 && Math.random() < .5) { ds.sleep = 0; await msg(cap(him) + ' wakes up.'); }
  }
  const step = async (s, k, n, who, good) => { if (Math.abs(s[k] + n) > 4) return msg('Nothing changes.'); s[k] += n; Snd.fx(good ? 'up' : 'low'); await msg(cap(who) + { atk: "'s force ", def: "'s guard ", acc: "'s aim " }[k] + (good ? 'rises.' : 'drops.')); };
  if (d.hp > 0) switch (m.fx) {
    case 'atk+': await step(as, 'atk', 1, me, 1); break; case 'def+': await step(as, 'def', 1, me, 1); break;
    case 'atk-': await step(ds, 'atk', -1, him); break; case 'def-': await step(ds, 'def', -1, him); break;
    case 'acc-': if (ds.acc < 3 && Math.random() < .4) { ds.acc++; await msg(cap(him) + ' has sand in its eyes.'); } break;
    case 'heal': a.hp = Math.min(stats(a).hp, a.hp + Math.ceil(stats(a).hp * .4)); Snd.fx('eat'); await slideHp(foe, a.hp); await msg(me + ' feels better.'); break;
    case 'sleep': if (ds.sleep) await msg('It is already asleep.'); else { ds.sleep = 2 + (Math.random() * 2 | 0); Snd.fx('low'); await msg(cap(him) + ' falls asleep.'); }
  }
}
const foePick = () => { const c = B.foe.mv.filter(m => m.u > 0 && !(M[m.id].fx === 'heal' && B.foe.hp > stats(B.foe).hp * .6)); if (!c.length) return { id: 'nudge', u: 0 }; if (Math.random() < (B.trainer ? .7 : .45)) return c.reduce((x, y) => guess(B.foe, B.me, M[y.id]) > guess(B.foe, B.me, M[x.id]) ? y : x); return c[Math.random() * c.length | 0]; };
async function drop(foe) { const f = B.fx[foe ? 'f' : 'm']; Snd.fx('down'); await tween(420, t => { f.drop = 56 * t; }); f.hide = 1; }

async function gain(a, n) { a.xp += n; let up = 0; while (a.lv < 60 && a.xp >= xpFor(a.lv + 1)) { const was = stats(a).hp; a.lv++; up = 1; a.hp = Math.min(stats(a).hp, a.hp + stats(a).hp - was); if (a === B.me) B.sm = a.hp; Snd.fx('level'); await msg(`Your ${nameOf(a)} reaches level ${a.lv}!`); for (const [l, id] of K[a.k].learn) if (l === a.lv) await learn(a, id); } return up; }
async function learn(a, id) {
  if (a.mv.some(m => m.id === id)) return; const it = `Your ${nameOf(a)}`;
  if (a.mv.length < 4) { a.mv.push({ id, u: M[id].pp }); Snd.fx('up'); return say(`${it} learns ${M[id].n}!`); }
  const c = await say(`${it} could learn ${M[id].n}, but it already knows four things. Which one should go?`, { hold: 1 });
  const i = await choose([...a.mv.map(m => ({ l: M[m.id].n, c: TONE[M[m.id].t], r: M[m.id].p || '-' })), { l: 'New: ' + M[id].n, c: TONE[M[id].t], r: M[id].p || '-' }], { x: 20, y: 20, w: 120, title: 'Forget which one?' }); c();
  if (i >= 0 && i < 4) { const o = M[a.mv[i].id].n; a.mv[i] = { id, u: M[id].pp }; await say(`${it} forgets ${o} and learns ${M[id].n}.`); } else await say(`${it} does not learn ${M[id].n}.`);
}
async function join(a) { const r = reg(a.k), had = r.m && r.f, first = !r[a.g]; r[a.g] = 1; if (S.party.length < 6) S.party.push(a); else S.fold.push(a); return !had && r.m && r.f ? 'pair' : first ? 'new' : ''; }

async function offer(id) {
  const it = ITEMS[id], a = B.foe, max = stats(a).hp; S.bag[id]--; await msg(`You hold out some ${it.n.toLowerCase()}...`);
  let t = 0; B.fx.gift = () => { const x = 34 + (100 - 34) * t, y = 78 - Math.sin(t * Math.PI) * 34 - 22 * t; R(x, y, 7, 7, INK); R(x + 1, y + 1, 5, 5, id === 'honey' ? '#f2b632' : '#a04a8c'); R(x + 1, y + 1, 2, 2, id === 'honey' ? '#fff0b0' : '#e08ac8'); }; await tween(480, k => { t = k; });
  const odds = Math.min(.97, (1 - .72 * a.hp / max) * K[a.k].trust / 200 * (it.give === 2 ? 1.9 : 1) * (B.fs.sleep ? 1.6 : 1) + .04), step = odds ** (1 / 3); let n = 0; while (n < 3 && Math.random() < step) n++;
  for (let i = 0; i < Math.min(3, n + 1); i++) { Snd.fx('eat'); const f = B.fx.f; await tween(300, k => { f.y = Math.sin(k * Math.PI) * 4; }); f.y = 0; await wait(260); }
  B.fx.gift = null;
  if (n < 3) { await msg(['It sniffs, and backs away.', 'It takes a bite, but it does not trust you yet.', 'So close! It almost came along.'][n]); return false; }
  Snd.fx('join'); await say(`The ${nameOf(a)} eats out of your hand. It wants to come with you!`); const full = S.party.length >= 6, res = await join(a);
  if (res === 'pair') { Snd.fx('part'); await say(`A pair! A male and a female ${K[a.k].n} for the ark. That makes ${pairs()} ${pairs() === 1 ? 'pair' : 'pairs'}.`); }
  else if (res === 'new') await say(`Now you need its mate: a ${a.g === 'm' ? 'female' : 'male'} ${K[a.k].n}.`);
  if (full) await say('Six animals already walk with you, so this one goes to the fold at the camp.'); return true;
}
async function grown() { for (const a of S.party) if (a.y && a.lv >= K[a.k].grow && a.hp > 0) { const old = nameOf(a); scene = 'grow'; G = { a, t: 0 }; await say(`Look at your ${old}...`, { auto: 500 }); Snd.fx('grow'); await tween(2200, t => { G.t = t; }); a.y = 0; G.t = 1; Snd.fx('join'); await say(`Your ${old} is fully grown! It is ${an(nameOf(a))} now.`); G = null; } }
let G = null;
function drawGrow() { for (let i = 0; i < 12; i++) R(0, i * 12, W, 12, mix('#fbe6b0', '#8ccbe8', i / 11)); if (!G) return; const old = G.a.y && (G.t < .2 || Math.sin(G.t * G.t * 60) > 0), s = pic(G.a.k, old ? 1 : 0, G.a.rare); cx.drawImage(G.a.y && G.t > .1 ? shadow(s, '#fffbe8') : s, 52, 26, 56, 56); }

/* foes: animals. o: { trainer: {name, silver, lose}, land } → 'win' | 'lose' | 'flee' | 'join' */
async function battle(foes, o = {}) {
  const T0 = o.trainer; B = { foes, i: 0, trainer: T0, land: o.land || MAPS[S.map].land, me: null, foe: null, ms: fresh(), fs: fresh(), sm: 0, sf: 0, fx: { f: sideFx(), m: sideFx() }, used: new Set(), wipe: 0, last: '' };
  const old = Snd.want; Snd.music(T0?.keeper || T0?.rival ? 'keeper' : 'battle'); Snd.fx('wild'); const keep = scene; await tween(520, t => { B.wipe = t; if (scene !== 'battle') World.wipe = t; }); World.wipe = null; scene = 'battle'; await tween(300, t => { B.wipe = 1 - t; }); B.wipe = null;
  await enter(foes[0], 1); await msg(T0 ? `${T0.name} brings out ${an(nameOf(foes[0]))}!` : `${cap(an(nameOf(foes[0])))} steps out of the grass!`); if (foes[0].rare) { Snd.fx('spot'); await msg('What a rare coat it has!'); }
  await enter(alive()[0], 0); B.card = 1; await msg(`Go on, ${nameOf(B.me)}!`);
  let out = null, runs = 0;
  while (!out) {
    let act = null;
    while (!act) {
      B.last = `What will your ${nameOf(B.me)} do?`; const c = await choose(['Act', 'Offer', 'Animals', 'Leave'], { x: 68, y: 105, w: 90, cols: 2, rows: 2, cancel: false, rh: 14, sel: B.sel || 0 }); B.sel = c;
      if (c === 0) { const ms = B.me.mv; if (!ms.some(m => m.u)) { act = { mv: { id: 'nudge', u: 0 } }; break; }
        const i = await choose(ms.map(m => ({ l: M[m.id].n, c: TONE[M[m.id].t], r: `${m.u}/${M[m.id].pp}`, off: !m.u })), { x: 0, y: 89, w: W, rows: 4, sel: Math.min(B.ms.pick || 0, ms.length - 1), extra: s => { const m = M[ms[s].id]; box(0, 73, W, 18); T(m.d, 6, 77, INK, 9); } }); if (i >= 0) { B.ms.pick = i; act = { mv: ms[i] }; } }
      else if (c === 1) { const ids = Object.keys(ITEMS).filter(k => S.bag[k] > 0); if (!ids.length) { await msg('Your bag is empty.'); continue; }
        const i = await choose(ids.map(k => ({ l: ITEMS[k].n, r: 'x' + S.bag[k] })), { x: 0, y: 73, w: W, rows: 4, extra: s => { box(0, 57, W, 18); T(ITEMS[ids[s]].d, 5, 61, INK, 8); } }); if (i < 0) continue; const id = ids[i];
        if (ITEMS[id].give) { if (T0) { await msg('That animal already has a home.'); continue; } act = { give: id }; }
        else { const j = await pickAnimal('Who gets it?', a => canUse(id, a)); if (j >= 0) act = { use: id, on: S.party[j] }; } }
      else if (c === 2) { const j = await pickAnimal('Bring out which one?', a => a.hp > 0 && a !== B.me, 1); if (j >= 0) act = { sw: S.party[j] }; }
      else { if (T0) { await msg('You cannot walk away from a contest!'); continue; } act = { flee: 1 }; }
    }
    if (act.flee) { runs++; if (stats(B.me).spd * 1.2 >= stats(B.foe).spd || Math.random() < .45 + runs * .2) { Snd.fx('back'); await msg('You back away quietly.'); out = 'flee'; break; } await msg('It will not let you go yet!'); await useMove(1, foePick()); }
    else if (act.give) { if (await offer(act.give)) { out = 'join'; break; } await useMove(1, foePick()); }
    else if (act.use) { useItem(act.use, act.on); if (act.on === B.me) await slideHp(0, B.me.hp); await msg(`Your ${nameOf(act.on)} feels better.`); await useMove(1, foePick()); }
    else if (act.sw) { await msg(`Well done, ${nameOf(B.me)}. Come back.`); await enter(act.sw, 0); await msg(`Go on, ${nameOf(B.me)}!`); await useMove(1, foePick()); }
    else { const f = foePick(), first = stats(B.me).spd >= stats(B.foe).spd; for (const foe of first ? [0, 1] : [1, 0]) { if (B.me.hp <= 0 || B.foe.hp <= 0) break; await useMove(foe, foe ? f : act.mv); } }
    if (B.foe.hp <= 0) {
      const f = B.foe; await drop(1); await msg(T0 ? `Their ${nameOf(f)} is worn out.` : `The wild ${nameOf(f)} is worn out and trots away.`);
      const b = K[f.k].b, base = (b[0] + b[1] + b[2] + b[3]) / 4, n = Math.ceil(base * f.lv / 7 * (T0 ? 1.8 : 1.55)); for (const a of S.party) if (a.hp > 0) await gain(a, B.used.has(a) ? n : Math.ceil(n * .55)); B.used.clear(); if (B.me.hp > 0) B.used.add(B.me);
      if (++B.i >= foes.length) out = 'win'; else { await enter(foes[B.i], 1); await msg(`${T0.name} brings out ${an(nameOf(B.foe))}!`); }
    }
    if (B.me.hp <= 0) { await drop(0); await msg(`Your ${nameOf(B.me)} is worn out.`); B.used.delete(B.me); if (out === 'win') { if (!alive().length) S.party[0].hp = 1; } else if (!alive().length) out = 'lose'; else { let j = -1; while (j < 0) j = await pickAnimal('Who goes next?', a => a.hp > 0, 1); await enter(S.party[j], 0); await msg(`Go on, ${nameOf(B.me)}!`); } }
  }
  if (T0 && out === 'win') { Snd.music(null); Snd.fx('join'); for (const l of T0.lose || []) await say(l, { name: T0.name }); if (T0.silver) { S.silver += T0.silver; Snd.fx('coin'); await say(`You receive ${T0.silver} silver.`); } }
  if (out === 'win' || out === 'join') await grown();
  if (out === 'lose') { Snd.music(null); await say('All your animals are worn out. You lead them slowly home...'); }
  scene = keep; B = null; Snd.music(old); save(); return out;
}
