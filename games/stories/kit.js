/* What the three story games share, on top of games/bible/engine.js and art.js. */
const LOOK = {
  ruth: { skin: '#b9794a', robe: '#a8483a', trim: '#e2b04a', scarf: '#e9dcc0', hair: '#2b1a10' },
  naomi: { skin: '#c08a5e', robe: '#4b4f63', scarf: '#8d8fa0', hair: '#8b8078', bent: true },
  boaz: { skin: '#b27a4c', robe: '#2f6b5a', trim: '#e2b04a', wrap: '#efe3c4', hair: '#4a3524', beard: true },
  jonah: { skin: '#bd8353', robe: '#7a5aa0', trim: '#d9c48f', hair: '#2f2018', beard: true },
  nehemiah: { skin: '#b57c4e', robe: '#2d4f86', trim: '#e2b04a', wrap: '#e8dcc0', hair: '#33241a', beard: true },
  man: { skin: '#b9794a', robe: '#8a6a3a', hair: '#2b1a10', beard: true },
  man2: { skin: '#a56c42', robe: '#5b7a4a', hair: '#1f140c', wrap: '#d8c9a4' },
  girl: { skin: '#c48b5c', robe: '#c08a3a', scarf: '#f0e2c2', hair: '#2b1a10' },
};
/* a quotation: q(English, Ukrainian, reference, reference) */
const Q = (en, uk, r0, r1) => ({ q: [en, uk], r: [r0, r1] });
const mix = (a, b, n) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], clamp(n, 0, 1))).toString(16).padStart(2, '0')).join(''); };
/* go to another place inside the same game: the picture darkens, build() makes the new level, the picture returns */
function* place(name, build, x = 80) {
  yield* fade(1, .7); const miss = L.miss; L = level({ place: name }); L.miss = miss; build(); Object.assign(P, { x, vx: 0, vy: 0, on: true, face: 1, walk: 0, hold: 0, pose: null });
  P.y = ground(x) ?? 320; L.safe = { x, y: P.y }; cam.x = clamp(x - W * .38, 0, Math.max(0, L.w - W)); metWas = padWas = ''; $('#meters').innerHTML = ''; goal(null); yield* fade(0, .7);
}
/* the water: rows of waves; y is its height, h the size of the waves */
function waves(c, x0, x1, y, h, col, speed = 1) { c.fillStyle = col; c.beginPath(); c.moveTo(x0, H + 90); const t = CALM ? 0 : T * speed; for (let x = x0; x <= x1 + 12; x += 12) c.lineTo(x, y + Math.sin(x * .021 + t * 1.6) * h + Math.sin(x * .047 - t * 1.1) * h * .4); c.lineTo(x1 + 12, H + 90); c.fill(); }
function sheaf(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#c4922f'; c.beginPath(); c.moveTo(-13, 0); c.lineTo(-6, -24); c.lineTo(-16, -46); c.lineTo(16, -46); c.lineTo(6, -24); c.lineTo(13, 0); c.fill(); c.fillStyle = '#f0c75a'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(i * 5.4, -52 + Math.abs(i) * 2, 3, 9, i * .13, 0, 7); c.fill(); } c.fillStyle = '#7a4d1c'; c.fillRect(-8, -27, 16, 5); c.restore(); }
/* a stalk of barley lying on the ground; n of them side by side */
function stalk(c, x, y, n = 1) { for (let i = 0; i < n; i++) { c.save(); c.translate(x + i * 7 - (n - 1) * 3.5, y - 2 - i % 2 * 3); c.rotate(-.12 + i * .1); c.strokeStyle = '#8f6a20'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-15, 0); c.lineTo(8, -2); c.stroke(); c.fillStyle = '#ffe08a'; c.strokeStyle = '#7a5614'; c.lineWidth = 1; for (let k = 0; k < 4; k++) for (const d of [-1, 1]) { c.beginPath(); c.ellipse(7 + k * 4.4, -2 + d * 2.6, 3.6, 2.2, d * .4, 0, 7); c.fill(); c.stroke(); } c.restore(); } }
Object.assign(LOOK, {
  esther: { skin: '#c48b5c', robe: '#7a3b78', trim: '#e2b04a', scarf: '#f0e2c2', hair: '#2b1a10' }, mordecai: { skin: '#b27a4c', robe: '#5a5f6b', hair: '#5b5048', beard: true, wrap: '#d8c9a4' },
  king: { skin: '#b27a4c', robe: '#a8432a', trim: '#f4c443', hair: '#1f140c', beard: true, hat: '#f4c443' }, haman: { skin: '#a56c42', robe: '#2f3a4f', trim: '#c9a24a', hair: '#1b120b', beard: true }, guard: { skin: '#a56c42', robe: '#3f6f6a', trim: '#c9a24a', hat: '#c9a24a', hair: '#1b120b' },
  daniel: { skin: '#b9794a', robe: '#e6dcc4', trim: '#2d4f86', hair: '#8b8078', beard: true }, joseph: { skin: '#b9794a', robe: '#c9553a', trim: '#f4c443', hair: '#2b1a10' }, josephBig: { skin: '#b9794a', robe: '#f3ead2', trim: '#2f8f8a', hair: '#1b120b', hat: '#2f6f8a' }, pharaoh: { skin: '#a56c42', robe: '#f3ead2', trim: '#f4c443', hat: '#e2b04a', hair: '#1b120b' },
  elijah: { skin: '#a56c42', robe: '#7a5a38', trim: '#4a3320', hair: '#4a3a2c', beard: true }, widow: { skin: '#b9794a', robe: '#4f6272', scarf: '#c9bfa8', hair: '#2b1a10' }, boy: { skin: '#b9794a', robe: '#b98a3a', hair: '#2b1a10', size: .68 },
});
/* a sky from morning (0) to night (1), with stars at night */
function heaven(c, cam, W, n, day = ['#79b7cf', '#f0e3b6', '#f6e2a4']) {
  c.fillStyle = Art.grad(c, [[0, mix(day[0], '#101b33', n)], [.7, mix(day[1], '#2c3f5e', n)], [1, mix(day[2], '#3a4c66', n)]]); c.fillRect(0, 0, W, H);
  if (n > .4) { for (let i = 0; i < 40; i++) { c.globalAlpha = (n - .4) * 1.6 * (.4 + hash(i) * .6); c.fillStyle = '#fff6df'; c.beginPath(); c.arc((hash(i * 3) * 1300 - cam * .02 + 1300) % 1300, hash(i * 7) * 170, .8 + hash(i + 1), 0, 7); c.fill(); } c.globalAlpha = 1; }
  if (n < .6) { c.globalAlpha = 1 - n / .6; Art.sun(c, W * .72, 62 + n * 160, 22, '#fff6cf', 'rgba(255,246,207,.35)'); c.globalAlpha = 1; } else { c.globalAlpha = (n - .6) / .4; c.fillStyle = '#f7efd3'; c.beginPath(); c.arc(W * .74, 66, 20, 0, 7); c.fill(); c.globalAlpha = 1; }
}
/* a room: wall, columns that slide by, a band of tiles */
function room(c, cam, W, wall, col, band, gap = 190) {
  c.fillStyle = wall; c.fillRect(0, 0, W, H); c.fillStyle = band; c.fillRect(0, 34, W, 26); c.fillStyle = Art.dark(band, .8); for (let i = Math.floor(cam * .5 / 30) - 1; i * 30 - cam * .5 < W + 30; i++) { const x = i * 30 - cam * .5; c.beginPath(); c.moveTo(x, 58); c.lineTo(x + 15, 38); c.lineTo(x + 30, 58); c.fill(); }
  for (let i = Math.floor(cam * .5 / gap) - 1; i * gap - cam * .5 < W + gap; i++) { const x = i * gap - cam * .5 + 40; c.fillStyle = col; c.fillRect(x, 74, 30, 270); c.fillStyle = Art.dark(col, .82); c.fillRect(x + 20, 74, 10, 270); c.fillStyle = Art.dark(col, 1.1); c.beginPath(); c.roundRect(x - 10, 62, 50, 16, 4); c.fill(); }
}
function lampStand(c, on) { c.fillStyle = '#8a6a34'; c.fillRect(-3, -62, 6, 64); c.fillRect(-14, -2, 28, 5); c.beginPath(); c.ellipse(0, -64, 15, 6, 0, 0, 7); c.fill(); if (on) { c.fillStyle = 'rgba(244,196,67,.22)'; c.beginPath(); c.arc(0, -76, 34, 0, 7); c.fill(); c.fillStyle = '#f4c443'; c.beginPath(); c.moveTo(0, -92); c.quadraticCurveTo(9, -76, 0, -68); c.quadraticCurveTo(-9, -76, 0, -92); c.fill(); } }
function lion(c, x, y, f = 1, lie) { c.save(); c.translate(x, y); c.scale(f, 1); const k = '#c08a45'; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 1, 44, 5, 0, 0, 7); c.fill(); const b = lie ? -14 : -34; c.fillStyle = Art.dark(k, .8); if (lie) { c.beginPath(); c.roundRect(-34, -10, 74, 10, 5); c.fill(); } else for (const d of [-26, -14, 14, 26]) c.fillRect(d - 4, -24, 8, 24); c.fillStyle = k; c.beginPath(); c.ellipse(0, b, 38, 15, 0, 0, 7); c.fill(); c.strokeStyle = k; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-34, b); c.quadraticCurveTo(-58, b - 4, -56, b - 22); c.stroke(); c.fillStyle = '#7a4a22'; c.beginPath(); c.arc(-56, b - 24, 5, 0, 7); c.fill(); c.beginPath(); c.arc(36, b - 14, 22, 0, 7); c.fill(); c.fillStyle = k; c.beginPath(); c.arc(41, b - 13, 14, 0, 7); c.fill(); c.beginPath(); c.arc(30, b - 28, 5, 0, 7); c.fill(); c.fillStyle = '#e2b678'; c.beginPath(); c.ellipse(50, b - 8, 8, 6, 0, 0, 7); c.fill(); c.fillStyle = '#23170f'; c.beginPath(); c.arc(56, b - 11, 2.4, 0, 7); c.fill(); if (lie) c.fillRect(42, b - 17, 6, 1.6); else { c.beginPath(); c.arc(45, b - 17, 1.8, 0, 7); c.fill(); } c.strokeStyle = '#7a4a22'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(48, b - 4); c.lineTo(56, b - 5); c.stroke(); c.restore(); }
function sack(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#b89a66'; c.beginPath(); c.ellipse(0, -14, 15, 15, 0, 0, 7); c.fill(); c.fillStyle = '#7a5a34'; c.fillRect(-7, -32, 14, 5); c.restore(); }
