/* Makes the torches, smoke and dust of games/holy-war with PixelFX (github.com/patch-gg/pixelfx, MIT).
   Run: node tools/holy_war_fx.mjs <pixelfx folder> games/holy-war/fx-sheet.js <preview.png> */
import { pathToFileURL } from 'node:url'; import { writeFileSync } from 'node:fs';
const [, , LIB, OUT, PREV] = process.argv, at = p => import(pathToFileURL(LIB + '/' + p));
const { createFrame, clearFrame, painterFor, composite, Particles, P, PF, Rng, fit, hex, mix, TAU, rand } = await at('src/core/index.js');
const { burn, noiseFor, hotFirst, looped, drift, smokePuff } = await at('src/fx/fire/_lib.js'), { drawDirt } = await at('src/fx/explosions/_lib.js'), { encodePNG } = await at('tools/lib/png.mjs');
const FIRE = ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#fff3a6"]; /* no pure white heart */
const EARTH = ["#1c1610", "#33281c", "#4f3f2c", "#6e5a40", "#927a58", "#b89f78", "#dcc8a2"].map(hex);
const rows = [];
function row(name, w, h, ox, oy, n, fps, loop, paint) { const fs = []; for (let i = 0; i < n; i++) { const f = createFrame(w, h, -ox, -oy), p = painterFor(f); p.place(0, 0, false, 0); p.fade = 1; p.lightK = 0; /* light is drawn by the game, always at one strength */ p.layer = 'front'; paint(p, i / fps, i); fs.push(composite(f, new Uint8ClampedArray(w * h * 4), null)); } rows.push({ name, w, h, ox, oy, n, fps, loop, fs }); }
function torch(name, w, h, oy, height, stick, s) {
  const D = 2, NL = noiseFor(D), H = hotFirst(fit(FIRE, 9)), top = -stick;
  row(name, w, h, w >> 1, oy, 24, 12, 1, (p, t) => {
    for (let y = top; y < 1; y++) { p.px(-1, y, hex('#24130f')); p.px(0, y, hex(y % 3 ? '#8a5a34' : '#5a3520')); p.px(1, y, hex('#24130f')); }
    const b = -(stick * .35 | 0); for (const y of [b, b + 1]) for (let x = -2; x < 3; x++) p.px(x, y, hex(y === b ? '#5b5566' : '#1e1b26'));
    burn(p, t, [[-1.6 * s, 0, .6, 1.3 * s, 1], [1.7 * s, 0, .55, 1.3 * s, 1], [0, 0, 1, 2.1 * s, 0]], { H, D, NL, S: 4, x: 0, y: top, height, lean: .1, spread: 2.5, puffs: 4, licks: 2, smoke: 3, smokeSize: 1.2 * s, smokeLife: [.7, 1.1], embers: 2, glow: 0, glowR: 2, wind: 2, mid() { for (let x = -2; x < 3; x++) { p.px(x, top, hex('#3b2216')); p.px(x, top + 1, hex(x < 0 ? '#5a3520' : '#24130f')); } } });
  });
}
torch('torch', 26, 48, 44, 11, 11, 1); torch('small', 18, 32, 29, 7, 7, .72);
{ const D = 3.6, n = 22; row('smoke', 44, 72, 18, 68, 36, 10, 1, (p, t) => { for (let i = 0; i < n; i++) { const r = new Rng(21 + i * 7), life = r.range(2, 2.8), x0 = r.range(-5, 5), vy = -r.range(20, 27), vx = r.range(-3, 3), s = r.range(2.2, 3.8), c = hex(i % 2 ? '#6a605e' : '#4c4448'); /* one puff after another, evenly, so that the smoke never comes in bursts */
  for (let age = ((t - i * D / n) % D + D) % D; age < life; age += D) { const [x, y] = drift(x0, 0, vx, vy, age, 7, -13, 1.6, .9); smokePuff(p, x, y, 1 - age / life, s, c, false, .8); } } }); }
function dust(name, w, h, ox, oy, n, fps, seed, amt) { /* the dirt recipe without its flash of light */
  const R = new Rng(seed), ps = new Particles({ rng: R, ground: () => 0, sparks: [EARTH[6], EARTH[5], EARTH[4], EARTH[3]] }), DUST = mix(EARTH[4], hex('#969096'), .2);
  for (let i = 0; i < 26 * amt; i++) { const a = -Math.PI / 2 + R.sign() * R.range(.1, 1.1), sp = R.range(60, 165) * Math.sqrt(amt); ps.spawn(P.GRIT, R.range(-6, 6) * amt, -1, Math.cos(a) * sp, Math.sin(a) * sp, R.range(.5, .95) * (amt > 1 ? 1.5 : 1), R.pick([EARTH[2], EARTH[3], EARTH[4], EARTH[5]]), R.chance(.35) ? 2 : 1, 0); }
  for (let i = 0; i < 12 * amt; i++) { const s = R.sign(); ps.spawn(P.DUST, s * R.range(0, 7) * amt, -R.range(0, 5), s * R.range(3, 70) * Math.sqrt(amt), -R.range(6, 38), R.range(.4, .8) * (amt > 1 ? 1.5 : 1), DUST, R.range(1.8, 3.4) * (amt > 1 ? 1.5 : 1)); }
  row(name, w, h, ox, oy, n, fps, 0, p => { ps.update(1 / 120); drawDirt(p, ps, 'back'); drawDirt(p, ps, 'front'); for (let k = 1; k < 120 / fps; k++) ps.update(1 / 120); });
}
dust('dust', 72, 44, 36, 40, 14, 16, 3, 1); dust('dust2', 72, 44, 36, 40, 14, 16, 11, 1); dust('fall', 120, 90, 60, 82, 24, 16, 5, 2.4);
const SW = 1008; let y = 0; for (const r of rows) { r.per = Math.floor(SW / r.w); r.y = y; y += r.h * Math.ceil(r.n / r.per); }
const px = new Uint8ClampedArray(SW * y * 4); for (const r of rows) r.fs.forEach((f, i) => { const X = i % r.per * r.w, Y = r.y + (i / r.per | 0) * r.h; for (let j = 0; j < r.h; j++) px.set(f.subarray(j * r.w * 4, (j + 1) * r.w * 4), ((Y + j) * SW + X) * 4); });
const png = Buffer.from(encodePNG(SW, y, px)); writeFileSync(PREV, png);
const map = Object.fromEntries(rows.map(({ name, w, h, ox, oy, n, fps, loop, per, y }) => [name, { w, h, ox, oy, n, fps, loop, per, y }]));
writeFileSync(OUT, `/* Torches, smoke and dust: pictures made with the PixelFX library (github.com/patch-gg/pixelfx), MIT License.\n   Copyright (c) 2026 Patch, Copyright (c) 2026 Hugo Duprez. The full license is in fx-license.txt. */\nconst FXS = ${JSON.stringify(map)};\nconst FXI = new Image(); FXI.src = 'data:image/png;base64,${png.toString('base64')}';\n`);
console.log(SW, y, png.length, 'bytes');
