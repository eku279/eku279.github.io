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
