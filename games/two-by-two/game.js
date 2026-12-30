'use strict';
/* The world, the people, the menus and the story */
const KEY = 'two-by-two', Opt = { fast: 0, mute: 0 };
let S = null; const World = { t: 0, wipe: null };
function newGame(who) { return { v: 1, who, map: 'camp', x: 13, y: 10, dir: 'up', parts: 0, built: 0, party: [], fold: [], reg: {}, bag: { figs: 6, barley: 3, honey: 0, balm: 0 }, silver: 60, beat: {}, flags: {}, figs: {}, heal: ['camp', 9, 15], shift: 0, steps: 0 }; }
let memory = null;
/* A saved game that lost something it needs is left alone: Continue is only offered for one that can go on. */
function sound(d) {
  const obj = o => o && typeof o === 'object' && !Array.isArray(o), beast = a => obj(a) && K[a.k] && a.lv > 0 && Array.isArray(a.mv) && a.mv.every(m => m && M[m.id]);
  if (!obj(d) || d.v !== 1 || !Object.hasOwn(MAPS, d.map) || !LOOKS[d.who] || !Number.isInteger(d.x) || !Number.isInteger(d.y) || !Array.isArray(d.party) || !d.party.length || !d.party.every(beast)) return null;
  const f = newGame(d.who), s = { ...f, ...d }; for (const k in f) if (obj(f[k]) && !obj(s[k])) s[k] = f[k];
  if (!Array.isArray(s.fold) || !s.fold.every(beast)) s.fold = []; if (!Array.isArray(s.heal) || !Object.hasOwn(MAPS, s.heal[0])) s.heal = f.heal;
  for (const k of ['parts', 'built', 'silver', 'shift', 'steps']) if (typeof s[k] !== 'number') s[k] = f[k];
  return s;
}
function save() { if (!S) return false; memory = JSON.stringify(S); try { localStorage.setItem(KEY, memory); return true; } catch { return false; } }
function loadSave() { try { const j = memory || localStorage.getItem(KEY); const d = j && JSON.parse(j); return sound(d); } catch { return null; } }
function saveOpt() { try { localStorage.setItem(KEY + '-opt', JSON.stringify(Opt)); } catch {} }
try { Object.assign(Opt, JSON.parse(localStorage.getItem(KEY + '-opt') || '{}')); } catch {}

/* The clock on the wall is the clock in the game. Resting moves it. */
const hour = () => { const d = new Date(); return (d.getHours() + d.getMinutes() / 60 + (S?.shift || 0) + 24) % 24; };
const isNight = () => { const h = hour(); return h >= 19 || h < 6; };
function tint() { const h = hour(), pts = [[0, 34, 44, 110, .5], [5, 34, 44, 110, .5], [6.5, 240, 150, 120, .22], [8, 255, 255, 255, 0], [16.5, 255, 255, 255, 0], [18, 250, 140, 70, .26], [19.5, 34, 44, 110, .48], [24, 34, 44, 110, .5]]; for (let i = 1; i < pts.length; i++) if (h <= pts[i][0]) { const a = pts[i - 1], b = pts[i], t = (h - a[0]) / (b[0] - a[0]); return a.map((v, k) => k ? v + (b[k] - v) * t : 0).slice(1); } return [0, 0, 0, 0]; }

const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
const people = {}, sprite = l => people[l] ||= person(LOOKS[l]);
const TWIN = { Shem: "Shem's wife", Ham: "Ham's wife", Japheth: "Shem's wife", "Japheth's wife": "Ham's wife" };
const here = () => MAPS[S.map].npcs.filter(n => !(n.gone && n.gone(S)) && !(n.show && !n.show(S)));
const face = n => n.self === S.who ? TWIN[n.self] : n.self || n.look, called = n => n.self === S.who ? TWIN[n.self] : n.name;
const npcAt = (x, y) => here().find(n => (n.x === x || n.wide && n.x + 1 === x) && (n.y === y || n.tall && n.y + 1 === y));
const song = () => { const m = MAPS[S.map].music; return m === 'road' && isNight() ? 'night' : m; };

/* ---------- drawing the world ---------- */
const objArt = {};
function drawWorld() {
  const m = MAPS[S.map], g = mapGrid(S.map), px = (S.x + World.ox) * 16, py = (S.y + World.oy) * 16, ax = Math.round(Math.max(0, Math.min(m.w * 16 - W, px - 72))), ay = Math.round(Math.max(0, Math.min(m.h * 16 - H, py - 64)));
  const x0 = ax >> 4, y0 = ay >> 4, list = [], wf = (clock / 500 | 0) % 2;
  for (let y = y0; y <= y0 + 10; y++) for (let x = x0; x <= x0 + 10; x++) { const c = g[y]?.[x]; if (!c) continue; const v = rnd(x, y, 9) * 6 | 0; let q = c; if (c === 'F' && S.figs[S.map + x + ',' + y] === new Date().toDateString()) q = 'E';
    if ('TCP'.includes(c)) { cx.drawImage(tile(m.land, '.', v), x * 16 - ax, y * 16 - ay); list.push([y * 16 + 15, () => cx.drawImage(tile(m.land, c, 0), x * 16 - ax, y * 16 - ay - 8)]); } else cx.drawImage(tile(m.land, q, '~#'.includes(c) ? v % 4 : v, c === '~' ? wf : 0), x * 16 - ax, y * 16 - ay); }
  for (const k in m.signs) { const [x, y] = k.split(',').map(Number); list.push([y * 16 + 15, () => { const a = x * 16 - ax, b = y * 16 - ay; R(a + 7, b + 8, 2, 7, INK); R(a + 1, b + 2, 14, 8, INK); R(a + 2, b + 3, 12, 6, '#c99a62'); R(a + 4, b + 4, 8, 1, '#6b4428'); R(a + 4, b + 6, 6, 1, '#6b4428'); }]); }
  for (const o of m.objs) { const s = o.k === 'ark' ? objArt['ark' + S.built] ||= OBJ.ark(S.built) : objArt[S.map + o.x + o.y] ||= OBJ.tent(...o.c); list.push([(o.y + o.h) * 16 - 2, () => cx.drawImage(s, o.x * 16 - ax, (o.y + o.h) * 16 - s.height - ay)]); }
  for (const n of here()) { const nx = (n.x + (n.ox || 0) + (n.wide ? .5 : 0)) * 16 - ax, ny = (n.y + (n.oy || 0) + (n.tall ? .5 : 0)) * 16 - ay; if (nx < -40 || nx > 190 || ny < -40 || ny > 180) continue; list.push([(n.y + (n.oy || 0)) * 16 + 14, () => { if (n.look === 'beast') { cx.drawImage(pic('behemoth'), nx - 14, ny - 30, 42, 42); return; } R(nx + 3, ny + 13, 10, 2, '#241a2e40'); cx.drawImage(sprite(face(n))[n.d || n.dir][n.ox || n.oy ? (clock / 110 | 0) % 4 : 0], nx, ny - 3); if (n.bang) { box(nx + 2, ny - 18, 12, 14); T('!', nx + 8, ny - 16, '#c0302f', 10, 'center'); } }]); }
  list.push([py + 14.5, () => { const f = World.t > 0 ? 1 + (S.steps % 2) * 2 : 0; R(px - ax + 3, py - ay + 13, 10, 2, '#241a2e40'); cx.drawImage(sprite(S.who)[S.dir][World.t > .25 && World.t < .8 ? f : 0], Math.round(px - ax), Math.round(py - ay) - 3); if (g[Math.round(S.y + World.oy)]?.[Math.round(S.x + World.ox)] === '"') cx.drawImage(tile(m.land, 'g', 0), 0, 8, 16, 8, Math.round(px - ax), Math.round(py - ay) + 7, 16, 8); }]);
  list.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
  const [r, gr, b, al] = tint(); if (al > .01) { cx.save(); cx.globalCompositeOperation = al > .3 ? 'multiply' : 'source-over'; cx.fillStyle = al > .3 ? `rgb(${255 - (255 - r - 70) * al * 1.5},${255 - (255 - gr - 70) * al * 1.5},${255 - (255 - b - 60) * al * 1.2})` : `rgba(${r},${gr},${b},${al})`; cx.fillRect(0, 0, W, H); cx.restore(); }
  if (isNight() && S.map === 'camp' && S.built >= 3) for (let i = 0; i < 9; i++) R(9 * 16 - ax + 25 + i * 13, 7 * 16 - 92 + 25 - ay, 5, 4, '#ffdc78');
  if (World.sign > 0) { const y = World.sign < 300 ? -20 + World.sign / 15 : World.sign > 2300 ? -20 + (2600 - World.sign) / 15 : 0, w = wide(m.name) + 18; box(4, 4 + y, w, 16); T(m.name, 13, 7 + y); }
  if (World.wipe != null) { const k = World.wipe; for (let i = 0; i < 9; i++) R(i % 2 ? W * (1 - k) : 0, i * 16, W * k, 16, INK); }
  if (World.fade) R(0, 0, W, H, `rgba(20,14,28,${World.fade})`);
}
World.ox = World.oy = World.sign = World.fade = 0;

/* ---------- walking ---------- */
const fade = async (to, ms = 260) => { const a = World.fade; await tween(ms, t => { World.fade = a + (to - a) * t; }); };
async function go(map, x, y, dir) { await fade(1); Object.assign(S, { map, x, y }); if (dir) S.dir = dir; World.ox = World.oy = 0; World.sign = 2600; Snd.music(song()); save(); await fade(0); }
function walk(d) {
  if (World.t > 0) { World.t += d / (held.b ? 105 : 175); const [a, b] = DIR[S.dir], k = Math.min(1, World.t); World.ox = -a * (1 - k); World.oy = -b * (1 - k); if (k >= 1) { World.t = 0; World.ox = World.oy = 0; S.steps++; arrive(); if (busy) return; } else return; }
  if (busy || ui.length || scene !== 'world') return;
  const k = ['up', 'down', 'left', 'right'].find(k => held[k]); if (!k) { World.turn = 0; return; }
  if (S.dir !== k) { S.dir = k; World.turn = 70; } if (World.turn > 0) { World.turn -= d; return; }
  const [a, b] = DIR[k], x = S.x + a, y = S.y + b; if (solidAt(S.map, x, y) || npcAt(x, y)) { if (!World.bump || clock - World.bump > 420) { World.bump = clock; Snd.fx('bump'); } return; }
  S.x = x; S.y = y; World.t = .001; World.ox = -a; World.oy = -b;
}
function arrive() {
  const m = MAPS[S.map], e = m.exits.find(e => e[0] === S.x && e[1] === S.y); if (e) return run(() => go(e[2], e[3], e[4]));
  for (const n of here()) if (n.sight && !S.beat[n.id]) { const [a, b] = DIR[n.dir]; for (let i = 1; i <= n.sight; i++) { const x = n.x + a * i, y = n.y + b * i; if (solidAt(S.map, x, y)) break; if (x === S.x && y === S.y) return run(() => spotted(n, i)); } }
  if (mapGrid(S.map)[S.y][S.x] === '"') { Snd.fx('grass'); World.safe = (World.safe || 0) - 1; if (m.wild && World.safe < 0 && Math.random() < m.wild.rate) { World.safe = 4; run(wild); } }
}
function rollWild() { const w = MAPS[S.map].wild, l = isNight() ? w.night : w.day; let n = Math.random() * l.reduce((s, a) => s + a[3], 0), k = l[0]; for (const a of l) { if ((n -= a[3]) < 0) { k = a; break; } } const lv = k[1] + (Math.random() * (k[2] - k[1] + 1) | 0), r = S.reg[k[0]]; let g; if (r && !r.m !== !r.f && Math.random() < .75) g = r.m ? 'f' : 'm'; return make(k[0], lv, g, { rare: Math.random() < 1 / 90 }); }
async function wild() { const r = await battle([rollWild()]); if (r === 'lose') await lost(); }
async function lost() { heal(); save(); const [m, x, y] = S.heal; await go(m, x, y, 'up'); await say('Your animals drink, eat and lie down. In a little while they are on their feet again.'); }
async function spotted(n, i) { n.bang = 1; Snd.fx('spot'); await wait(620); n.bang = 0; const [a, b] = DIR[n.dir]; const hx = n.x, hy = n.y; for (let k = 1; k < i; k++) { await tween(190, t => { n.ox = a * t; n.oy = b * t; }); n.x += a; n.y += b; n.ox = n.oy = 0; } S.dir = OPP[n.dir]; await contest(n); n.back = [hx, hy]; }
function rival(n) { const c = { sheep: 'eagle', lion: 'frog', eagle: 'deer' }[S.flags.first] || 'raven', rest = n.size === 3 ? ['raven', 'donkey'] : n.size === 4 ? ['leopard', 'camel', 'horse'] : []; return [...rest.map((k, i) => [k, n.lv - 1 - (i === 0 ? 1 : 0)]), [c, n.lv]]; }
async function contest(n) {
  for (const l of n.say(S)) await say(l, { name: n.name });
  const team = (n.team === 'rival' ? rival(n) : n.team).map(([k, l]) => make(k, l)), r = await battle(team, { trainer: { name: _(n.name).split(' ').pop(), silver: n.silver, lose: n.lose, keeper: n.keeper != null, rival: n.team === 'rival' } });
  if (r === 'lose') return lost(); S.beat[n.id] = 1;
  if (n.keeper != null) { S.parts = Math.max(S.parts, n.keeper + 1); const p = PARTS[n.keeper]; Snd.fx('part'); await say(X.part(p)); await say(`${_(p.d)} (${_(p.ref)})`); S.bag.honey += 3; await say(X.honey(_(n.name).split(' ').pop())); await say('Take the news to Noah at the camp.'); }
  if (n.id === 'zakar1') { S.bag.figs += 5; await say('Zakar dropped five figs. You pick them up.'); } save();
}

/* ---------- pressing A in the world ---------- */
onWorldKey = k => { if (scene !== 'world' || World.t > 0) return; if (k === 'menu') { Snd.fx('tap'); run(mainMenu); } else if (k === 'a') { const f = interact(); if (f) { Snd.fx('tap'); run(f); } } };
function interact() {
  const [a, b] = DIR[S.dir], x = S.x + a, y = S.y + b, n = npcAt(x, y), m = MAPS[S.map], c = mapGrid(S.map)[y]?.[x];
  if (n) return async () => { if (!n.wide && !n.tall) n.d = OPP[S.dir]; await meet(n); n.d = null; };
  if (m.signs[x + ',' + y]) return () => say(m.signs[x + ',' + y]);
  if (c === 'w') return async () => { heal(); S.heal = [S.map, S.x, S.y]; Snd.fx('heal'); await say('Cool, clear water. All your animals drink until they are strong again.'); save(); };
  if (c === 'F') return async () => { const id = S.map + x + ',' + y, d = new Date().toDateString(); if (S.figs[id] === d) return say('No ripe figs left today. Come back tomorrow.'); S.figs[id] = d; S.bag.figs += 3; Snd.fx('join'); await say('You pick three ripe figs.'); save(); };
  if (c === '~') return () => say(S.map === 'dunes' ? 'An oasis. Small, blue and very quiet.' : 'You can see the sky in the water.');
  const o = m.objs.find(o => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h);
  if (o?.k === 'ark') return () => say(['The first ribs of the ark. Three hundred cubits long, by the time it is done.', 'Food for all of them, waiting in sacks beside the bare ribs.', 'Gopher wood, plank upon plank. It smells wonderful.', 'Black with pitch, inside and out. Not a drop will get in.', 'One door, in the side. It is open.', 'Three decks, one door and a roof. The ark is ready.'][S.built]);
  if (o) return () => say('The tent flap is tied shut.');
}
async function meet(n) {
  if (n.do) return DO[n.do](n); const nm = called(n);
  if (n.team) { if (!S.beat[n.id]) return contest(n); for (const l of n.after) await say(l, { name: nm }); return; }
  for (const l of n.say(S)) await say(l, { name: nm });
}
const HINT = ['Take the east path to the Fold Meadow. Harun has barns full of food there.', 'We need gopher wood. Go north from the meadow, into Cedar Wood, and ask for Tirza.', 'We need pitch. Go south from the meadow to Reed River. Mahol boils pitch across the bridge.', 'We need a door. Go east from the river into the Dunes. Zera the joiner lives by the oasis.', 'We need the roof. The path to Eagle Heights starts in the northwest of our camp. Look for Avner at the top.'];
const DO = {
  async noah(n) {
    const N = { name: 'Noah' };
    if (!S.party.length) return start();
    if (S.built < S.parts) { const k = S.parts; Snd.fx('part'); for (let i = 0; i < 6; i++) { S.built = i % 2 ? k : k - 1; await wait(130); } S.built = k;
      await say([0, 'Food! You did it. You see, we take food for every one of them, just as God said.', 'Gopher wood! Feel that grain. Now she begins to look like an ark.', 'Pitch, inside and out. When the water comes, not a drop of it will reach us.', 'The door. Put it in the side, just as God told me. Leave it open. It must stay open as long as there is time.', 'The roof! Then it is finished. Everything, just as He commanded.'][k], N); save(); if (k < 5) return say(HINT[k], N); }
    if (S.parts < 5) { await say(HINT[S.parts], N); if (S.parts === 0) await say('And bring the animals home as you find them. Two of every kind, a male and a female.', N); return; }
    if (!S.beat.zakar3) return say('Zakar has come up the hill to mock again. Go and answer him. Be patient with him: I have asked him so many times to come in.', N);
    if (pairs() < 6) return say(X.notyet(pairs()), N);
    if (S.flags.done) await say('You have seen how it ends. There may still be pairs out there for you to find.', N); else await say(X.time(pairs()), N);
    if (await ask('Shall we go into the ark?', 'Noah', 0, 'Not yet', 'Go in')) return ending();
  },
  async mother() { heal(); S.heal = ['camp', S.x, S.y]; Snd.fx('heal'); await say('Sit down, all of you. Eat. There, now your animals are strong again.', { name: "Noah's wife" }); save(); const n = isNight(); if (await ask(n ? 'Do you want to sleep here until morning?' : 'Do you want to rest here until evening?', "Noah's wife")) { await fade(1, 600); const d = new Date(), t = n ? 9 : 20.5; S.shift = ((t - d.getHours() - d.getMinutes() / 60) % 24 + 24) % 24; await wait(500); Snd.music(song()); await fade(0, 600); await say(n ? 'Good morning! There is bread.' : 'It is evening. Take care out there. Different animals are awake now.', { name: "Noah's wife" }); save(); } },
  async fold(n) { const nm = called(n); await say(S.fold.length ? X.fold(S.fold.length) : 'This is the fold. When six animals walk with you, the next ones come to me.', { name: nm }); await foldMenu(nm); },
  async shop() { await say('Figs, honey, barley, balm! Your silver is good here.', { name: 'Trader' }); let i = 0; for (;;) { const ids = Object.keys(ITEMS); i = await choose(ids.map(k => ({ l: ITEMS[k].n, r: ITEMS[k].cost, off: S.silver < ITEMS[k].cost })), { x: 30, y: 6, w: 126, title: X.purse(S.silver), sel: Math.max(0, i), extra: s => { box(0, 100, W, 44); wrap(ITEMS[ids[s]].d, 140).forEach((l, j) => T(l, 9, 106 + j * 12)); T(X.have(S.bag[ids[s]] || 0), 151, 130, '#6a5444', 10, 'right'); } }); if (i < 0) break; S.silver -= ITEMS[ids[i]].cost; S.bag[ids[i]] = (S.bag[ids[i]] || 0) + 1; Snd.fx('coin'); } save(); await say('Come again! While there is still somebody to come to.', { name: 'Trader' }); },
  async behemoth() { await say('Behind the reeds, something breathes. The ground moves a little when it does.'); if (!await ask('Step closer?')) return; const r = await battle([make('behemoth', 30)]); if (r === 'lose') return lost(); if (r === 'join') { S.flags.behemoth = 1; const g = reg('behemoth'), o = g.m ? 'f' : 'm'; g[o] = 1; Snd.fx('part'); await say('The reeds part again. Its mate has been lying there all along, and it follows quietly behind.'); await say('Nobody could have brought these two in by force. A pair of behemoths for the ark!'); save(); } else await say('It sinks back into the marsh. It will be here if you come again.'); }
};

/* ---------- lists of animals ---------- */
const canUse = (id, a) => ITEMS[id].heal && a.hp < stats(a).hp && (a.hp > 0 || ITEMS[id].wake);
function useItem(id, a) { S.bag[id]--; a.hp = Math.min(stats(a).hp, a.hp + ITEMS[id].heal); Snd.fx('heal'); }
function animalList(list, title, ok, cancel = true, sel = 0) {
  let top = 0; const vis = 5, o = {
    key(k) { if (k === 'down') sel = (sel + 1) % list.length; else if (k === 'up') sel = (sel + list.length - 1) % list.length; else if (k === 'a') { if (ok && !ok(list[sel])) return Snd.fx('bump'); Snd.fx('tap'); return o.done(sel); } else if (k === 'b' || k === 'menu') { if (cancel) { Snd.fx('back'); o.done(-1); } return; } else return; Snd.fx('move'); if (sel < top) top = sel; if (sel >= top + vis) top = sel - vis + 1; },
    tap(x, y) { const i = top + ((y - 18) / 25 | 0); if (y < 18) return o.key('b'); if (i < list.length) { sel = i; o.key('a'); } },
    draw() { R(0, 0, W, H, '#e8c88c'); R(0, 0, W, 16, '#7a4a2c'); T(title, 6, 3, '#fdf4dc'); if (cancel) T('B: back', 154, 3, '#e8c88c', 9, 'right'); for (let i = top; i < Math.min(list.length, top + vis); i++) { const a = list[i], y = 18 + (i - top) * 25, s = stats(a), no = ok && !ok(a); box(2, y, 156, 24, i === sel ? '#f8d88a' : no ? '#e4d4b4' : PAPER); cx.save(); cx.globalAlpha = no ? .5 : 1; const b = i === sel && clock % 500 < 250 ? 1 : 0; cx.drawImage(art(a, 1), 5, y - 6 - b, 28, 28); cx.restore(); T(cap(nameOf(a)), 36, y + 3, INK, 9); mark(a.g, 36 + wide(cap(nameOf(a)), 9) + 3, y + 3); T(X.lv(a.lv), 36, y + 12, '#6a5444', 9); bar(104, y + 6, 48, a.hp / s.hp); T(a.hp ? `${a.hp}/${s.hp}` : 'worn out', 152, y + 11, '#6a5444', 9, 'right'); } }
  }; return open(o);
}
const pickAnimal = (t, ok, must) => animalList(S.party, t, ok, !(must && B && B.me && B.me.hp <= 0));
function card(a) { let pg = 0; const o = { key(k) { if (k === 'a' || k === 'b' || k === 'menu') { Snd.fx('back'); o.done(); } }, tap() { o.key('a'); }, draw() { const s = stats(a), k = K[a.k]; R(0, 0, W, H, '#e8c88c'); R(0, 0, W, 16, '#7a4a2c'); T(cap(nameOf(a)), 6, 3, '#fdf4dc'); mark(a.g, 6 + wide(cap(nameOf(a))) + 4, 4, '#fdf4dc'); T(X.Level(a.lv), 154, 3, '#fdf4dc', 10, 'right'); box(3, 19, 64, 62, '#cfe8d8'); cx.drawImage(art(a), 7, 22, 56, 56); box(70, 19, 87, 62); [['Strength', `${a.hp}/${s.hp}`], ['Force', s.atk], ['Guard', s.def], ['Speed', s.spd]].forEach(([l, v], i) => { T(l, 75, 23 + i * 11, '#6a5444', 9); T(String(v), 152, 23 + i * 11, INK, 9, 'right'); }); R(75, 69, 6, 6, INK); R(76, 70, 4, 4, TONE[k.t]); T(k.t, 84, 67, INK, 9); T(X.next(xpFor(a.lv + 1) - a.xp), 152, 67, '#6a5444', 9, 'right'); box(3, 84, 154, 57); a.mv.forEach((m, i) => { const q = M[m.id]; R(9, 90 + i * 12, 6, 6, INK); R(10, 91 + i * 12, 4, 4, TONE[q.t]); T(q.n, 19, 88 + i * 12); T(q.p ? X.power(q.p) : 'trick', 108, 88 + i * 12, '#6a5444', 9, 'right'); T(`${m.u}/${q.pp}`, 151, 88 + i * 12, '#6a5444', 9, 'right'); }); } }; return open(o); }
async function partyMenu() { let i = 0; for (;;) { i = await animalList(S.party, 'Animals with you', null, true, Math.max(0, Math.min(i, S.party.length - 1))); if (i < 0) return; const a = S.party[i], c = await choose(['Look', 'Go first', 'Feed'], { x: 94, y: 90, w: 62 }); if (c === 0) await card(a); if (c === 1) { S.party.splice(i, 1); S.party.unshift(a); i = 0; } if (c === 2) { const ids = ['barley', 'balm'].filter(k => S.bag[k] > 0 && canUse(k, a)); if (!ids.length) await say(a.hp >= stats(a).hp ? 'It is not hungry.' : 'You have nothing that would help.'); else { const j = await choose(ids.map(k => ({ l: ITEMS[k].n, r: 'x' + S.bag[k] })), { x: 60, y: 90, w: 96 }); if (j >= 0) useItem(ids[j], a); } } } }
async function foldMenu(nm) { for (;;) { const c = await choose([{ l: 'Take one along', off: !S.fold.length }, { l: 'Leave one here', off: S.party.length < 2 }, 'Done'], { x: 50, y: 50, w: 106 }); if (c === 0) { const i = await animalList(S.fold, 'In the fold'); if (i < 0) continue; if (S.party.length < 6) S.party.push(S.fold.splice(i, 1)[0]); else { const j = await animalList(S.party, 'Swap with which one?', a => S.fold[i].hp > 0 || S.party.some(b => b !== a && b.hp > 0)); if (j < 0) continue; const a = S.fold[i]; S.fold[i] = S.party[j]; S.party[j] = a; } Snd.fx('join'); } else if (c === 1) { const j = await animalList(S.party, 'Leave which one?', a => S.party.some(b => b !== a && b.hp > 0)); if (j < 0) continue; S.fold.push(S.party.splice(j, 1)[0]); Snd.fx('join'); } else break; save(); } await say('Go in peace. They are safe with me.', { name: nm }); }

/* ---------- the register of kinds ---------- */
function register() {
  let sel = 0, top = 0, open1 = 0; const vis = 9, ids = KINDS.map(a => a[0]), o = {
    key(k) { if (open1) { if (k === 'a' || k === 'b' || k === 'menu') { open1 = 0; Snd.fx('back'); return; } } else if (k === 'b' || k === 'menu') { Snd.fx('back'); return o.done(); } if (k === 'down' || k === 'right') sel = (sel + 1) % 24; else if (k === 'up' || k === 'left') sel = (sel + 23) % 24; else if (k === 'a' && S.reg[ids[sel]]) open1 = 1; if (open1 && !S.reg[ids[sel]]) open1 = 0; Snd.fx('move'); if (sel < top) top = sel; if (sel >= top + vis) top = sel - vis + 1; },
    tap(x, y) { if (open1 || y < 16) return o.key('b'); const i = top + ((y - 20) / 13 | 0); if (i < 24 && x < 100) { if (sel === i) o.key('a'); else { sel = i; Snd.fx('move'); } } else o.key('a'); },
    draw() { const id = ids[sel], r = S.reg[id], k = K[id]; R(0, 0, W, H, '#e8c88c'); R(0, 0, W, 16, '#7a4a2c'); T('Two of every kind', 6, 3, '#fdf4dc'); T(X.of24(pairs()), 154, 3, '#fdf4dc', 10, 'right');
      if (open1) { box(3, 19, 64, 62, '#cfe8d8'); cx.drawImage(pic(id), 7, 22, 56, 56); box(70, 19, 87, 62); T(cap(kindName(id)), 75, 23); T(k.t, 75, 36, '#6a5444', 9); for (const [g, y] of [['m', 49], ['f', 62]]) { mark(g, 75, y); T(r[g] ? 'found' : 'not yet', 85, y - 1, r[g] ? '#3f7a34' : '#a8402f', 9); } box(3, 84, 154, 57); T(k.ref, 9, 88, '#7a3a2a', 9); wrap(k.note, 142, 8.5).forEach((l, i) => T(l, 9, 98 + i * 9.5, INK, 8.5)); return; }
      box(3, 19, 98, 122); for (let i = top; i < Math.min(24, top + vis); i++) { const q = S.reg[ids[i]], y = 23 + (i - top) * 13; if (i === sel) { R(6, y - 1, 92, 12, '#f2cf7a'); R(6, y - 1, 2, 12, '#a8402f'); } T(String(i + 1), 21, y, '#8a7864', 9, 'right'); T(q ? cap(kindName(ids[i])) : '. . . . .', 25, y, q ? INK : '#b8a888', 9); for (const [g, x] of [['m', 84], ['f', 92]]) q?.[g] ? mark(g, x, y + 1) : R(x + 1, y + 4, 3, 1, '#c8b898'); }
      box(104, 19, 53, 62, '#cfe8d8'); const s = pic(id); cx.drawImage(r ? s : shadow(s, '#6a8a80'), 108, 27, 46, 46); box(104, 84, 53, 57); if (r) { T(k.t, 109, 88, '#6a5444', 9); T('A: read', 109, 126, '#7a3a2a', 9); } else wrap('Not found yet', 44, 9).forEach((l, i) => T(l, 109, 88 + i * 10, '#6a5444', 9)); } }; return open(o);
}
function ring() { const o = { key() { Snd.fx('back'); o.done(); }, tap() { o.key(); }, draw() { R(0, 0, W, H, '#e8c88c'); R(0, 0, W, 16, '#7a4a2c'); T('The ring of home grounds', 6, 3, '#fdf4dc'); box(3, 19, 154, 122); const q = RING.map((_, i) => { const a = i / 6 * 6.283 - 1.57; return [80 + Math.cos(a) * 50, 71 + Math.sin(a) * 36]; }); q.forEach(([x, y], i) => { const [a, b] = q[(i + 1) % 6]; for (let t = .3; t < .72; t += .1) R(x + (a - x) * t | 0, y + (b - y) * t | 0, 2, 2, '#a8402f'); const t = .74; R(x + (a - x) * t - 1 | 0, y + (b - y) * t - 1 | 0, 4, 4, '#a8402f'); }); q.forEach(([x, y], i) => { const w = wide(RING[i], 9) + 8; R(x - w / 2 | 0, y - 7 | 0, w | 0, 13, INK); R((x - w / 2 | 0) + 1, (y - 7 | 0) + 1, (w | 0) - 2, 11, TONE[RING[i]]); T(RING[i], x, y - 5, '#fff', 9, 'center'); }); T('Each one is strong against', 80, 118, INK, 9, 'center'); T('the next, and weak against the last.', 80, 128, INK, 9, 'center'); } }; return open(o); }

/* ---------- main menu ---------- */
async function mainMenu() {
  let i = 0; for (;;) {
    i = await choose([{ l: 'Animals', off: !S.party.length }, 'Register', 'Bag', 'Ark', 'Help', 'Options', 'Save'], { x: 92, y: 2, w: 66, sel: Math.max(0, i), extra: () => { box(2, 116, 90, 26); T(X.Silver(S.silver), 8, 119, INK, 9); T(X.Pairs(pairs()), 86, 119, INK, 9, 'right'); const h = hour(); T(`${h | 0}:${String((h % 1) * 60 | 0).padStart(2, '0')} ${_(isNight() ? 'night' : h < 9 ? 'morning' : h < 17 ? 'day' : 'evening')}`, 8, 129, '#6a5444', 9); } });
    if (i < 0) return; if (i === 0) await partyMenu(); if (i === 1) await register();
    if (i === 2) { const ids = Object.keys(ITEMS).filter(k => S.bag[k] > 0); if (!ids.length) await say('Your bag is empty.'); else await choose(ids.map(k => ({ l: ITEMS[k].n, r: 'x' + S.bag[k] })), { x: 2, y: 2, w: 120, title: 'Bag', extra: s => { box(0, 100, W, 44); wrap(ITEMS[ids[s]].d, 140).forEach((l, j) => T(l, 9, 106 + j * 12)); } }); }
    if (i === 3) await choose(PARTS.map((p, j) => ({ l: p.n, r: j < S.parts ? 'yes' : '-' })), { x: 20, y: 12, w: 120, title: 'For the ark', extra: s => { box(0, 100, W, 44); wrap(s < S.parts ? PARTS[s].d : 'Still to find.', 140).forEach((l, j) => T(l, 9, 106 + j * 12)); T(PARTS[s].ref, 151, 130, '#7a3a2a', 9, 'right'); } });
    if (i === 4) { await ring(); await say('In tall grass you meet wild animals. Tire one out, then offer it figs or honeycomb.'); await say('You need a male and a female of each kind. The marks show which one you have met.'); await say('Wells and Noah\'s wife give your animals their strength back. Hold B to run.'); }
    if (i === 5) { let j = 0; for (;;) { j = await choose([{ l: 'Sound', r: Opt.mute ? 'off' : 'on' }, { l: 'Fast text', r: Opt.fast ? 'on' : 'off' }, { l: 'Language', r: 'English' }, 'About'], { x: 26, y: 40, w: 118, sel: Math.max(0, j) }); if (j < 0) break; if (j === 0) mute(!Opt.mute); if (j === 1) Opt.fast = +!Opt.fast; if (j === 2) setLang(lang === 'uk' ? 'en' : 'uk'); if (j === 3) { await say('Noah, his family and the ark come from Genesis 6 to 9. Zakar, the traders, the keepers and these six lands are made up for the game.'); await say('Noah also took seven pairs of every clean animal (Genesis 7:2). To keep it simple, one pair of each kind is enough here.'); await say('Bible verses in the story are from the Berean Standard Bible. In the register, the notes are in our own words.'); await say('Made with AI for Edison Wu: the game by Claude, the music by Gemini.'); } saveOpt(); } }
    if (i === 6) { const ok = save(); Snd.fx('save'); await say(ok ? 'Saved on this device. The game also saves by itself as you play.' : 'This browser will not let the game save. Your progress lasts until you close the page.'); return; }
  }
}
function mute(m) { Opt.mute = +m; Snd.setMute(!!m); el('mute').setAttribute('aria-pressed', !m); el('mute').firstChild.data = _(m ? 'Sound off' : 'Sound on'); saveOpt(); }
/* The language is one choice for the whole site, so it is kept where the other pages look for it. */
const plain = { menu: el('menu').textContent, all: el('all').textContent, keys: el('keys').textContent }, spoken = [...document.querySelectorAll('[aria-label]')].map(e => [e, e.getAttribute('aria-label')]);
function setLang(l, keep = 1) { lang = l; if (keep) try { localStorage.setItem('site-lang', l); } catch {} document.documentElement.lang = l; document.title = _('Two by Two'); for (const k in plain) el(k).textContent = _(plain[k]); for (const [e, t] of spoken) e.setAttribute('aria-label', _(t)); mute(Opt.mute); }
el('mute').onclick = () => { Snd.start(); mute(!Opt.mute); el('mute').blur(); };

/* ---------- story ---------- */
let Sc = null; /* the scene being shown: a function that draws it */
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches, moving = () => CALM ? 8000 : clock; /* the title, the stars and the small animals stand still for whoever asks for less motion */
const stars = n => { for (let i = 0; i < n; i++) if ((moving() / 900 + i) % 7 > .5) R(rnd(i, 1) * 160 | 0, rnd(i, 2) * 90 | 0, 1, 1, i % 5 ? '#cfd8f8' : '#fff6d0'); };
const grad = (a, b, h = H, n = 12) => { for (let i = 0; i < n; i++) R(0, Math.floor(i * h / n), W, Math.ceil(h / n) + 1, mix(a, b, i / (n - 1))); };
const verse = async (t, ref) => { await say(`${_(t)}\n${_(ref)}`, { dark: 1 }); };
const small = (k, x, y, s = 28, flip = 1) => cx.drawImage(pic(k, 0, 0, flip), Math.round(x), Math.round(y - s + 1 + Math.abs(Math.sin(moving() / 130 + x / 9)) * -1.5), s, s);
function drawTitle() {
  grad('#1c2150', '#e88a5a', 108); stars(40); cx.fillStyle = '#fbe6b0'; cx.beginPath(); cx.arc(20, 62, 8, 0, 7); cx.fill();
  for (let x = 0; x < W; x += 2) { const h = 26 + Math.sin(x / 30 + 1) * 9; R(x, 108 - h, 2, h, '#7a4a78'); } const a = objArt.t ||= OBJ.ark(5); cx.drawImage(a, 0, 0, 160, 92, 76, 58, 80, 46);
  for (let x = 0; x < W; x += 2) { const h = 8 + Math.sin(x / 24 + 4) * 3; R(x, 108 - h, 2, h + 40, '#33224a'); } R(0, 112, W, 32, '#33224a');
  const p = ['camel', 'lion', 'sheep', 'deer', 'ox', 'ostrich', 'bear', 'horse', 'fox', 'donkey', 'leopard', 'stork']; for (let i = 0; i < 12; i++) { const x = ((moving() / 60 + i * 46) % 552) - 60; if (x > -60 && x < 176) { small(p[i], x, 128 - Math.sin(x / 24 + 4) * 1.5); small(p[i], x + 15, 130 - Math.sin(x / 24 + 4) * 1.5); } }
  const w = ['Two by Two']; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 2]]) T(w[0], 80 + dx, 14 + dy, '#241a2e', 27, 'center'); T(w[0], 80, 14, '#fdf0c8', 27, 'center'); T('Bring the animals home to the ark', 80, 43, '#fbd8a8', 9, 'center');
}
async function title() { scene = 'title'; Snd.music('camp'); const old = loadSave(); const c = await choose([...old ? ['Continue'] : [], 'New game', 'Українською'], { x: 6, y: old ? 66 : 72, w: 70, cancel: false }), i = old ? c : c + 1;
  if (i === 2) { setLang(lang === 'uk' ? 'en' : 'uk'); return title(); }
  if (i === 0) { S = old; if (!alive().length) heal(); scene = 'world'; World.fade = 1; World.sign = 2600; Snd.music(song()); return run(() => fade(0, 500)); }
  if (old && !await ask('Start again from the beginning? Your old game will be lost.')) return title(); return run(intro); }
async function intro() {
  const names = ['Shem', 'Ham', 'Japheth', "Shem's wife", "Ham's wife", "Japheth's wife"]; scene = 'scene'; Sc = () => { grad('#0e0c22', '#2a2450'); stars(46); }; Snd.music('night');
  await say('Long before Abraham, before Israel, the world was full of people, and almost none of them cared about God.', { dark: 1 }); await verse(V.g65, 'Genesis 6:5'); await verse(V.g68, 'Genesis 6:8'); await say('God told Noah that a flood was coming. He also told him how his family would be kept alive.', { dark: 1 }); await verse(V.g614, 'Genesis 6:14'); await verse(V.g620, 'Genesis 6:20');
  await say('You are one of the eight people who will go into the ark.', { dark: 1 }); const i = await choose(names, { x: 60, y: 14, w: 96, cancel: false, title: 'Who are you?', extra: s => { box(8, 24, 44, 50, '#cfe8d8'); cx.drawImage(sprite(names[s]).down[(clock / 180 | 0) % 4], 14, 32, 32, 32); } });
  S = newGame(names[i]); World.fade = 1; scene = 'world'; Sc = null; Snd.music('camp'); await fade(0, 700); await say(X.call(), { name: 'Noah' }); await start();
}
async function start() {
  const N = { name: 'Noah' }; S.x = 13; S.y = 9; S.dir = 'up'; await say('We are building as fast as we can, but there is more work than hands. I need you out on the road.', N); await say('God said that the animals will come to us, two of every kind. Go out and meet them. Be gentle, and lead them home.', N); await say('You should not go alone. Three young ones came to the camp last night. Choose one.', N);
  const ks = ['sheep', 'lion', 'eagle'], words = ['The lamb. Field. Calm and steady.', 'The lion cub. Desert. Strong and bold.', 'The eaglet. Sky. Fast and sharp.'];
  for (;;) { const i = await choose(ks.map(k => ({ l: cap(kindName(k, 1)), c: TONE[K[k].t] })), { x: 4, y: 24, w: 74, cancel: false, extra: s => { box(82, 14, 74, 70, '#cfe8d8'); cx.drawImage(pic(ks[s], 1), 91, 12, 56, 56); box(0, 100, W, 44); wrap(words[s], 142).forEach((l, i) => T(l, 9, 106 + i * 12)); } });
    if (await ask(X.want({ k: ks[i], y: 1 }), 'Noah')) { S.flags.first = ks[i]; await join(make(ks[i], 5)); break; } }
  const a = S.party[0]; Snd.fx('join'); await say(X.first(a)); await say(HINT[0], N); await say(X.figs(), N); Snd.fx('coin'); await say('You receive six figs and three barley cakes.'); save();
}
async function ending() {
  save(); await fade(1, 700); scene = 'scene'; World.fade = 0; Snd.music('camp'); const mine = Object.keys(S.reg).filter(k => S.reg[k].m && S.reg[k].f && k !== 'behemoth'), all = [...new Set([...mine, ...KINDS.map(a => a[0])])]; let t0 = clock; const ark = OBJ.ark(5), shut = OBJ.ark(6);
  const land = (a, b) => { grad(a, b, 100); for (let x = 0; x < W; x += 2) { const h = 20 + Math.sin(x / 26) * 7; R(x, 96 - h, 2, h, '#4f8a5a'); } R(0, 92, W, 52, '#6fa84e'); };
  Sc = () => { land('#7a9ac8', '#f4dca8'); cx.drawImage(ark, 66, 8, 160 * .95, 92 * .95); for (let i = 0; i < all.length; i++) { const x = (clock - t0) / 42 - i * 44 - 30; if (x > -56 && x < 118) { cx.save(); cx.globalAlpha = Math.min(1, (118 - x) / 16); small(all[i], x, 99 - x * .05, 30); small(all[i], x + 16, 102 - x * .05, 30); cx.restore(); } } };
  await wait(5200); await say('They come from the meadow and the wood, from the river, the dunes and the heights. No one is driving them.', { dark: 1 }); await say('Noah stands at the door and calls down the hill, one more time, to anyone who will listen. Nobody comes.', { dark: 1 }); await say('Noah and his wife go in, and their three sons with their wives. Eight people. You are one of them.', { dark: 1 }); await verse(V.g716, 'Genesis 7:16');
  Snd.music(null); Sc = () => { grad('#2a3048', '#56607c', 100); R(0, 92, W, 52, '#44604a'); cx.drawImage(shut, 0, 6); for (let i = 0; i < 26; i++) { const x = (rnd(i, 1) * 180 + clock / 9) % 170, y = (rnd(i, 2) * 144 + clock / 3) % 150; R(170 - x, y, 1, 5, '#a8b8d8'); } }; await wait(1500); await say('The first drops fall.', { dark: 1 });
  const sea = (a, b, c1, c2, rain) => { grad(a, b, 92); const y = Math.sin(clock / 700) * 3; cx.drawImage(shut, 20, 28 + y, 120, 69); for (let j = 0; j < 9; j++) for (let x = 0; x < W; x += 4) { const h = Math.sin(x / 14 + clock / 500 + j) * 2; R(x, 84 + j * 7 + h, 4, 9, j % 2 ? c1 : c2); } if (rain) for (let i = 0; i < 60; i++) { const x = (rnd(i, 1) * 180 + clock / 8) % 170, z = (rnd(i, 2) * 144 + clock / 2.4) % 150; R(170 - x, z, 1, 6, '#a8b8d8'); } };
  Sc = () => sea('#1e2438', '#46506c', '#2c3f64', '#34497a', 1); await wait(1800); await verse(V.g712, 'Genesis 7:12'); await say('Everyone who had laughed, and everyone who had meant to think about it later, was outside.', { dark: 1 });
  Snd.music('end'); Sc = () => sea('#8ab4d8', '#f0e4c8', '#4a86b8', '#5a96c8'); await wait(1500); await verse(V.g81, 'Genesis 8:1'); let d0 = clock; Sc = () => { sea('#f0b888', '#fbe6b8', '#5a86a8', '#6a96b8'); const x = Math.min(76, (clock - d0) / 40); cx.drawImage(pic('dove', 0, 0, 1), x - 20, 14 + Math.sin(clock / 160) * 3, 34, 34); }; await wait(2600); await verse(V.g811, 'Genesis 8:11');
  Sc = () => { grad('#6ab4e8', '#e8f6f4', 100); ['#e0503f', '#f0983a', '#f6dc50', '#6cbf5a', '#4a9ad8', '#7a62b8'].forEach((c, i) => { cx.strokeStyle = c; cx.lineWidth = 4; cx.beginPath(); cx.arc(80, 104, 84 - i * 4, Math.PI, 0); cx.stroke(); }); for (let x = 0; x < W; x += 2) { const h = 22 + Math.sin(x / 40 + 2) * 9; R(x, 104 - h, 2, h + 44, '#6fae58'); } cx.drawImage(shut, 0, 0, 160, 92, 82, 54, 64, 37); all.slice(0, 6).forEach((k, i) => { small(k, 4 + i * 24, 100 + (i % 2) * 3, 24, i % 2); }); }; await wait(1500); await verse(V.g913, 'Genesis 9:13');
  Sc = () => { grad('#14183c', '#4a4a86'); stars(50); }; await verse(V.h117, 'Hebrews 11:7'); await say('Noah found favor with God. He believed what God said, and he went in by the one door.', { dark: 1 }); await say('Jesus said that His coming will be like the days of Noah: people did not expect the flood. He also said this about Himself:', { dark: 1 }); await verse(V.j109, 'John 10:9'); await say('Jesus died in the place of sinners and rose again. Nobody earns a way in: God gives it, by grace.', { dark: 1 }); await say('Whoever turns from sin and trusts Him is safe. Today the door is still open.', { dark: 1 });
  const n = pairs(); Sc = () => { grad('#14183c', '#e88a5a'); stars(40); T('Two by Two', 80, 22, '#fdf0c8', 24, 'center'); T(X.total(n), 80, 54, '#fdf4dc', 10, 'center'); const s = all.slice(0, Math.max(6, mine.length)); for (let i = 0; i < s.length; i++) { const x = ((clock / 50 + i * 46) % (s.length * 46)) - 50; if (x < 170) { small(s[i], x, 92, 28); small(s[i], x + 15, 94, 28); } } }; await wait(3200); await say(n < 24 ? 'You can go on looking for the other pairs. The game goes back to the evening before.' : 'All twenty-four pairs. Well done! The game goes back to the evening before.', { dark: 1 });
  S.flags.done = 1; Sc = null; scene = 'world'; World.fade = 1; Snd.music(song()); save(); await fade(0, 700);
}

/* ---------- the clockwork ---------- */
function step(d) {
  clock += d; for (let i = timers.length - 1; i >= 0; i--) if (timers[i][0] <= clock) timers.splice(i, 1)[0][1]();
  for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t = Math.min(1, w.t + d / w.ms); w.f(w.t); if (w.t >= 1) { tweens.splice(i, 1); w.r(); } }
  const top = ui[ui.length - 1]; for (const u of ui) u.tick && u.tick(d);
  if (top) for (const k of ['up', 'down', 'left', 'right']) if (held[k] && (rep[k] -= d) < 0) { rep[k] = 110; top.key && top.key(k); }
  if (scene === 'world' && S) { walk(d); if (World.sign > 0) World.sign -= d; if (!busy && !Snd.night0 !== !isNight()) { Snd.night0 = isNight(); if (Snd.want && Snd.want !== song()) Snd.music(song()); } }
}
function draw() { cx.setTransform(SC, 0, 0, SC, 0, 0); cx.imageSmoothingEnabled = false; if (scene === 'title') drawTitle(); else if (scene === 'world' && S) drawWorld(); else if (scene === 'battle' && B) drawBattle(); else if (scene === 'grow') drawGrow(); else if (Sc) Sc(); else R(0, 0, W, H, '#14101c'); for (const u of ui) u.draw(); }
let last = 0, still = 0; function frame(t) { const d = Math.min(50, t - last); last = t; if (!still) { step(d); draw(); } requestAnimationFrame(frame); }
fit(); setLang(lang, 0);
const begin = d => { if (d?.save) memory = d.save; const f = document.fonts ? Promise.all([document.fonts.load('600 13px "Jersey 10"'), document.fonts.load('600 13px Handjet', 'Aї')]) : Promise.resolve(); Promise.race([f, new Promise(r => setTimeout(r, 1500))]).catch(() => {}).then(() => { requestAnimationFrame(frame); title(); }); };
window.claude?.hot?.snapshot(() => { save(); return { save: memory }; });
window.claude?.hot?.ready ? window.claude.hot.ready(begin) : begin(window.claude?.hot?.data ?? {});
