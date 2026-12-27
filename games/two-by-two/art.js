'use strict';
/* All the drawings of Two by Two. Every animal is painted in code on a 56 x 56 grid, then shaded and outlined. */
const INK = '#241a2e';
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const rgb = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const dark = (c, f = .74) => { const [r, g, b] = hex(c); return rgb([r * f * .96, g * f * .95, b * f * 1.08 + 4]); };
const lite = (c, f = .3) => rgb(hex(c).map(v => v + (255 - v) * f));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* A rare coat: the hue turns, the light stays. */
const rare = c => { const [r, g, b] = hex(c); return rgb([g * .55 + b * .5, r * .75 + g * .2, r * .45 + b * .7]); };

function Paint(w = 56, h = 56) {
  const col = Array(w * h).fill(null), part = new Int16Array(w * h); let n = 0;
  const put = (x, y, c, p) => { if (x >= 0 && y >= 0 && x < w && y < h) { col[y * w + x] = c; part[y * w + x] = p; } };
  const g = {
    ell(cx, cy, rx, ry, c, a = 0) { n++; const s = Math.sin(a), k = Math.cos(a), m = Math.max(rx, ry) + 1; for (let y = cy - m | 0; y <= cy + m; y++) for (let x = cx - m | 0; x <= cx + m; x++) { const dx = x + .5 - cx, dy = y + .5 - cy, u = dx * k + dy * s, v = dy * k - dx * s; if ((u / rx) ** 2 + (v / ry) ** 2 <= 1) put(x, y, c, n); } return g; },
    cap(x0, y0, x1, y1, r0, r1, c) { n++; const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1; for (let y = Math.min(y0, y1) - m | 0; y <= Math.max(y0, y1) + m; y++) for (let x = Math.min(x0, x1) - m | 0; x <= Math.max(x0, x1) + m; x++) { const px = x + .5, py = y + .5, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L)); if (Math.hypot(px - x0 - dx * t, py - y0 - dy * t) <= r0 + (r1 - r0) * t) put(x, y, c, n); } return g; },
    poly(p, c) { n++; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let i = false; for (let a = 0, b = p.length - 1; a < p.length; b = a++) { const [xa, ya] = p[a], [xb, yb] = p[b]; if (ya > y + .5 !== yb > y + .5 && x + .5 < (xb - xa) * (y + .5 - ya) / (yb - ya) + xa) i = !i; } if (i) put(x, y, c, n); } return g; },
    dot(x, y, c, s = 1, t = s > 3 ? 1 : s) { for (let j = 0; j < t; j++) for (let i = 0; i < s; i++) put((x | 0) + i, (y | 0) + j, c, -1); return g; },
    /* change the colour of what the last part covers */
    tint(f, c, p = n) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (part[y * w + x] === p && f(x, y)) col[y * w + x] = c; return g; },
    get last() { return n; },
    done(turn) {
      const cv = canvas(w, h), x2 = cv.getContext('2d'), P = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !col[y * w + x] ? 0 : part[y * w + x];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let c = col[y * w + x];
        if (c) {
          const p = P(x, y); if (turn && p !== -1) c = turn(c);
          if (p !== -1) { const same = (a, b) => { const q = P(x + a, y + b); return q === p || q === -1; };
            if (!same(1, 2) || !same(2, 1)) c = dark(c); else if (!same(-1, -2) && !same(-2, -1)) c = lite(c); }
        } else if (P(x - 1, y) || P(x + 1, y) || P(x, y - 1) || P(x, y + 1)) c = INK;
        if (c) { x2.fillStyle = c; x2.fillRect(x, y, 1, 1); }
      }
      return cv;
    }
  };
  return g;
}
const eye = (g, x, y, big) => big ? g.dot(x - 1, y - 1, INK, 3).dot(x - 1, y - 1, '#ffffff') : g.dot(x, y, INK, 2, 3).dot(x, y, '#ffffff');

/* Four legs, facing left. young: smaller body, shorter legs, bigger head. */
function quad(o, young) {
  let { c, c2 = lite(c, .35), leg = c, hoof = INK, rx = 14, ry = 8, ll = 13, lw = 2.3, hdx = 2, hdy = 11, hr = 6, sn = 5, sr = 3, nr = 4, far = dark(leg, .7) } = o;
  if (young) { rx *= .72; ry *= .82; ll *= .74; hdy *= .74; hdx *= .7; hr = Math.min(8, hr * 1.12); sn *= .7; nr *= .8; lw *= .9; }
  const g = Paint(), gy = 53, by = gy - ll - ry + 3, bx = 31 - (hdx - 2) * .1, L = bx - rx, R = bx + rx, hx = Math.max(hr + sn + 2, L - hdx + 2), hy = Math.max(hr + 5, by - hdy);
  const k = { g, bx, by, rx, ry, L, R, hx, hy, hr, gy, young, c, c2 };
  g.cap(L + 6.5, by + 2, L + 7.5, gy - 1.5, lw + .4, lw - .3, far).cap(R - 3.5, by + 2, R - 1.5, gy - 1.5, lw + .8, lw - .3, far);
  o.tail && o.tail(k);
  g.ell(bx, by, rx, ry, c); k.body = g.last; if (o.belly) g.tint((x, y) => y > by + ry * .35, o.belly);
  o.coat && o.coat(k);
  g.cap(L + 3.5, by + 2, L + 2.5, gy - 1, lw + 1, lw - .2, leg).dot(L + 1, gy - 1, hoof, 4, 2);
  g.cap(R - 7, by + 1, R - 6.5, gy - 1, lw + 1.8, lw - .2, leg).dot(R - 8, gy - 1, hoof, 4, 2);
  g.cap(L + 5, by - 1, hx + 2, hy + 1, nr + 1, nr - .5, c); k.neck = g.last;
  o.mane && o.mane(k);
  g.ell(hx, hy, hr, hr * .88, c); k.head = g.last;
  g.cap(hx - 1, hy + 1.5, hx - hr - sn + 3, hy + 2.5, sr + .6, sr, o.snout || c2);
  g.dot(hx - hr - sn + 1, hy + 1, INK, 2); eye(g, hx - 2, hy - 2);
  o.top && o.top(k);
  return g;
}
const ears = {
  round: (k, c = k.c, r = 2.4) => k.g.ell(k.hx + 3, k.hy - k.hr + .5, r, r, c),
  point: (k, c = k.c, t = 6) => k.g.poly([[k.hx - 1, k.hy - k.hr + 2], [k.hx + 2, k.hy - k.hr - t], [k.hx + 5, k.hy - k.hr + 4]], c),
  long: (k, c = k.c, l = 9) => k.g.cap(k.hx + 2, k.hy - k.hr + 2, k.hx + 5, k.hy - k.hr - l + 3, 1.8, 1, c),
  flop: (k, c = k.c) => k.g.cap(k.hx + 3, k.hy - k.hr + 3, k.hx + 8, k.hy - 1, 1.6, 2, c)
};
const tail = (dx, dy, r0, r1, c, tip) => k => { const x = k.R + dx, y = k.by + dy; k.g.cap(k.R - 2, k.by - 2, x, y, r0, r1, c || k.c); if (tip) k.g.ell(x, y, tip[1], tip[1] * 1.2, tip[0]); };
const spots = (c, m = 5, s = 2) => k => { for (let y = 0; y < 56; y += m) for (let x = (y / m % 2) * (m >> 1); x < 56; x += m) { const p = k.body || k.g.last; k.g.tint((a, b) => a >= x && a < x + s && b >= y && b < y + s, c, p); } };

/* Birds, facing left. */
function bird(o, young) {
  let { c, c2 = lite(c, .5), wing = dark(c, .85), beak = '#e8a33a', leg = '#d98a3a', rx = 11, ry = 8, ll = 7, neck = 5, nr = 4, hr = 5, bl = 5, bw = 2, tl = 9, tilt = -.35, hdx = 5 } = o;
  if (young) { rx *= .74; ry *= .88; ll *= .7; neck *= .5; tl *= .45; bl *= .8; hr *= 1.08; }
  const g = Paint(), gy = 53, by = gy - ll - ry + 1, bx = 30, hx = bx - rx + 5 - hdx, hy = Math.max(hr + 2, by - ry * .5 - neck), k = { g, bx, by, rx, ry, hx, hy, hr, gy, c, c2, L: bx - rx, R: bx + rx, young };
  g.cap(bx + 3, by + ry - 3, bx + 4, gy - 1, 1.1, .9, dark(leg)).dot(bx + 1, gy - 1, dark(leg), 5);
  g.poly([[bx + rx - 6, by - 2], [bx + rx + tl, by + (o.tdrop ?? 5) - 2], [bx + rx + tl - 2, by + (o.tdrop ?? 5) + 3], [bx + rx - 8, by + 5]], o.tailc || wing);
  g.ell(bx, by, rx, ry, c, -tilt); if (c2) g.tint((x, y) => y > by + 1 && x < bx + 2, c2); o.coat && o.coat(k);
  g.cap(bx - 2, by + ry - 3, bx - 2, gy - 1, 1.2, 1, leg).dot(bx - 5, gy - 1, leg, 6);
  g.cap(bx - rx + 6, by - 1, hx + .5, hy + 1, nr + .5, nr - .6, o.neckc || c); o.ruff && o.ruff(k);
  g.ell(bx + 3, by - .5, rx * .72, ry * .56, wing, -tilt + .1); const wp = g.last; g.tint((x, y) => x > bx + 4 && (x + y) % 4 === 0, dark(wing), wp);
  g.ell(hx, hy, hr, hr * .92, o.headc || c);
  o.hook ? g.poly([[hx - hr + 1, hy - 2], [hx - hr - bl, hy], [hx - hr - bl + 1, hy + 4], [hx - hr + 2, hy + 2]], beak) : g.poly([[hx - hr + 1.5, hy - bw], [hx - hr - bl, hy + 1], [hx - hr + 1.5, hy + bw]], beak);
  eye(g, hx - 2, hy - 2); o.top && o.top(k);
  return g;
}

const DRAW = {
  sheep: y => quad({ c: '#f3ead9', c2: '#e2cfb6', leg: '#7a6152', snout: '#7a6152', rx: 14, ry: 10, ll: 11, hdy: 8, sn: 4,
    coat: k => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; k.g.ell(k.bx + Math.cos(a) * k.rx * .72, k.by + Math.sin(a) * k.ry * .62, 4.6, 4.2, '#f3ead9'); } },
    top: k => { k.g.ell(k.hx + 1, k.hy - k.hr + 1, 5, 3.4, '#f3ead9'); ears.flop(k, '#7a6152'); if (!k.young) k.g.cap(k.hx + 3, k.hy - 3, k.hx + 7, k.hy + 1, 2.2, 1.6, '#c9a25f').cap(k.hx + 7, k.hy + 1, k.hx + 2, k.hy + 3, 1.6, 1, '#c9a25f'); } }, y),
  dove: () => bird({ c: '#eef0f4', c2: '#ffffff', wing: '#c9d2e0', beak: '#d98a8a', leg: '#d98a8a', rx: 11, ry: 7.5, top: k => k.g.cap(k.hx - 9, k.hy + 5, k.hx - 3, k.hy + 3, .8, .8, '#7a5a34').ell(k.hx - 10, k.hy + 3, 2.4, 1.3, '#6fa23a', .5).ell(k.hx - 6, k.hy + 7, 2.4, 1.3, '#6fa23a', -.6) }),
  sparrow: () => bird({ c: '#b98a5c', c2: '#eddcc0', wing: '#7d5637', beak: '#5a4a44', rx: 9, ry: 7.5, neck: 2, hr: 5.5, bl: 3, tl: 8, tdrop: -2, headc: '#8d5c38', top: k => k.g.dot(k.hx - 3, k.hy + 2, '#3a2a2a', 3, 3).dot(k.hx + 1, k.hy + 1, '#eddcc0', 3, 2) }),
  donkey: y => quad({ c: '#9a9098', c2: '#e6ddd6', leg: '#8b8088', rx: 14, ry: 8, ll: 14, hdy: 12, sn: 7, sr: 3.6, tail: tail(4, 9, 1.4, 1, 0, ['#4a4048', 2.4]), mane: k => k.g.cap(k.L + 7, k.by - 7, k.hx + 5, k.hy - 2, 1.8, 1.8, '#4a4048'), coat: k => k.g.tint((x, z) => (x > k.L + 6 && x < k.L + 9) || z < k.by - k.ry + 3, '#5d525c', k.body), top: k => { ears.long(k, '#9a9098', 11); k.g.cap(k.hx - 1, k.hy - k.hr + 2, k.hx - 1, k.hy - k.hr - 7, 1.8, 1, '#857a84'); } }, y),
  ox: y => quad({ c: '#a8623a', c2: '#ecd3b0', leg: '#94532f', rx: 16, ry: 10, ll: 11, lw: 3, hdy: 6, hdx: 4, hr: 7, sn: 5, sr: 4.4, nr: 6, tail: tail(3, 12, 1.2, 1, 0, ['#4d2a1c', 2.4]), belly: '#c98a5c', top: k => { ears.flop(k); if (!k.young) k.g.cap(k.hx + 1, k.hy - 6, k.hx + 6, k.hy - 11, 2, 1.4, '#f0e2c4').cap(k.hx + 6, k.hy - 11, k.hx + 3, k.hy - 15, 1.4, .7, '#f0e2c4').cap(k.hx - 2, k.hy - 6, k.hx - 6, k.hy - 13, 1.8, .7, '#f0e2c4'); else k.g.ell(k.hx, k.hy - 6, 1.6, 2, '#f0e2c4'); } }, y),
  raven: () => bird({ c: '#3a3850', c2: null, wing: '#2a2840', beak: '#5a5870', leg: '#5a5870', rx: 12, ry: 8, bl: 7, bw: 2.6, hr: 5.6, tl: 10, tdrop: 6, neck: 6 }),
  quail: () => bird({ c: '#c49a62', c2: '#f0dcb4', wing: '#94693c', beak: '#5a4a44', rx: 11, ry: 9.5, ll: 5, neck: 3, hr: 5, bl: 3, tl: 3, headc: '#94693c', coat: k => k.g.tint((x, y) => x % 4 === 0 && y % 3 === 0, '#7a5230'), top: k => k.g.cap(k.hx, k.hy - 5, k.hx - 5, k.hy - 9, 1, 1.8, '#4a3428').dot(k.hx - 2, k.hy + 2, '#f0dcb4', 5) }),
  horse: y => quad({ c: '#b5713c', c2: '#d59a62', leg: '#a2622f', rx: 15, ry: 8.5, ll: 17, hdy: 14, hdx: 5, sn: 7, sr: 3.4, nr: 5, tail: k => k.g.cap(k.R - 1, k.by - 3, k.R + 6, k.by + 4, 2, 3, '#4d2c22').cap(k.R + 6, k.by + 4, k.R + 5, k.by + 14, 3, 1.4, '#4d2c22'), mane: k => k.g.cap(k.L + 9, k.by - 6, k.hx + 6, k.hy - 4, 3, 3, '#4d2c22'), top: k => { ears.point(k, '#b5713c', 4); k.g.dot(k.hx - 7, k.hy - 2, '#f6ead6', 3, 4); } }, y),
  deer: y => quad({ c: '#c98c50', c2: '#f3e2c4', leg: '#b0743c', rx: 13, ry: 7.5, ll: 17, lw: 1.9, hdy: 15, hdx: 3, hr: 5.4, sn: 5, sr: 2.6, nr: 3.6, belly: '#f3e2c4', tail: tail(3, -3, 2, 2.4, '#f3e2c4'), coat: k => { if (k.young) for (const [x, z] of [[-6, -3], [-1, -4], [4, -3], [-3, 0], [2, 0]]) k.g.dot(k.bx + x, k.by + z, '#fff3dc', 2); }, top: k => { ears.flop(k); if (!k.young) { const a = '#8a6844'; k.g.cap(k.hx + 1, k.hy - 4, k.hx + 6, k.hy - 12, 1.3, 1, a).cap(k.hx + 5, k.hy - 10, k.hx + 1, k.hy - 14, 1, .7, a).cap(k.hx + 6, k.hy - 12, k.hx + 11, k.hy - 15, 1, .7, a).cap(k.hx - 2, k.hy - 4, k.hx - 5, k.hy - 11, 1.2, .7, a).cap(k.hx - 4, k.hy - 8, k.hx - 9, k.hy - 10, .9, .7, a); } } }, y),
  fox: () => quad({ c: '#e07a35', c2: '#fff1dc', leg: '#5a3430', hoof: '#3a2424', rx: 11, ry: 6.5, ll: 9, lw: 2, hdy: 7, hdx: 3, hr: 6.2, sn: 6, sr: 2.2, belly: '#fff1dc', tail: k => k.g.cap(k.R - 1, k.by - 1, k.R + 8, k.by - 6, 3, 5, '#e07a35').cap(k.R + 9, k.by - 8, k.R + 11, k.by - 13, 4.4, 1.6, '#fff1dc'), top: k => { ears.point(k, '#e07a35', 6); k.g.poly([[k.hx - 5, k.hy - 4], [k.hx - 4, k.hy - 12], [k.hx, k.hy - 5]], '#5a3430'); } }),
  bear: y => quad({ c: '#7d5236', c2: '#c79a6c', leg: '#6b442c', hoof: '#e8dcc8', rx: 17, ry: 12, ll: 10, lw: 4.2, hdy: 7, hdx: 3, hr: 8.5, sn: 4, sr: 3.8, nr: 8, top: k => { ears.round(k, '#7d5236', 3.2); k.g.ell(k.hx - 5, k.hy - k.hr, 2.8, 2.8, '#6b442c'); } }, y),
  owl: () => { const g = Paint(), c = '#a67c52'; g.poly([[33, 40], [40, 53], [30, 50]], '#7a5636').ell(28, 34, 12, 17, c).tint((x, y) => y > 26 && Math.abs(x - 26) < 8, '#ead4ac').tint((x, y) => y > 30 && Math.abs(x - 26) < 8 && (x + (y >> 2) * 2) % 4 === 0 && y % 4 < 2, '#a67c52'); g.ell(38, 35, 5, 13, '#7a5636', -.12).cap(23, 50, 22, 52, 1.4, 1.4, '#e8a33a').cap(30, 50, 30, 52, 1.4, 1.4, '#e8a33a'); g.poly([[17, 20], [15, 6], [26, 14]], c).poly([[39, 20], [41, 6], [30, 14]], c).ell(28, 19, 13, 9.5, c).ell(22, 19, 6, 6, '#f6e6c4').ell(34, 19, 6, 6, '#f6e6c4'); for (const x of [22, 34]) g.ell(x, 19, 3.6, 3.6, '#f2b632').dot(x - 1.5, 17.5, INK, 3, 3).dot(x - 1.5, 17.5, '#ffffff'); return g.poly([[26, 20], [30, 20], [28, 26]], '#5a4a44'); },
  frog: () => { const g = Paint(), c = '#5fae48', d = '#46903a'; g.cap(40, 42, 47, 49, 4.6, 2.4, d).cap(47, 50, 40, 51.5, 2, 1.6, d).ell(30, 42, 14, 9.5, c, .22).tint((x, y) => y > 44, '#eae6a4').cap(20, 45, 17, 51, 2.6, 1.6, c).dot(12, 51, c, 7, 2).cap(39, 44, 44, 38, 5, 3, c).cap(44, 39, 40, 51, 2.6, 1.6, c).ell(20, 35, 10, 7.5, c); g.tint((x, y) => y > 38, '#eae6a4').ell(24, 28, 4, 4, c).ell(15, 28, 3.6, 3.6, c); g.dot(23, 27, INK, 3, 3).dot(23, 27, '#ffffff').dot(13, 27, INK, 3, 3).dot(13, 27, '#ffffff').dot(12, 37, dark(c, .55), 14); for (const [x, y] of [[32, 35], [37, 37], [29, 38]]) g.dot(x, y, d, 3, 2); return g; },
  stork: () => bird({ c: '#f4f2ee', c2: '#ffffff', wing: '#2d2b3c', beak: '#e0533a', leg: '#e0533a', rx: 11, ry: 6.5, ll: 17, neck: 12, nr: 2.6, hr: 4, bl: 11, bw: 1.8, tl: 6, tilt: -.25 }),
  camel: y => quad({ c: '#d9a560', c2: '#ecc88e', leg: '#c48f4c', rx: 14, ry: 8, ll: 18, lw: 2.2, hdy: 14, hdx: 8, hr: 5, sn: 6, sr: 3, nr: 3.4, tail: tail(2, 8, 1.1, 1, 0, ['#8d6030', 1.8]), coat: k => k.g.ell(k.bx + 1, k.by - k.ry + 1, k.rx * .5, k.young ? 5 : 8, '#c48f4c'), mane: k => k.g.cap(k.L + 3, k.by + 3, k.L - 4, k.by - 1, 3.4, 3, '#d9a560'), top: k => ears.round(k, '#c48f4c', 1.9) }, y),
  ostrich: () => bird({ c: '#3c3444', c2: null, wing: '#544a5e', beak: '#e0a090', leg: '#d8a08c', neckc: '#d8a08c', headc: '#d8a08c', rx: 12, ry: 9, ll: 18, neck: 13, nr: 2.3, hr: 3.8, bl: 4, tl: 5, tdrop: -4, tailc: '#f4f2ee', tilt: 0, ruff: k => k.g.ell(k.bx + k.rx - 2, k.by - 3, 4, 5, '#f4f2ee') }),
  lion: y => quad({ c: '#e0a84e', c2: '#f6dfae', leg: '#d0963e', hoof: '#f6dfae', rx: 14, ry: 8, ll: 12, lw: 3, hdy: 9, hdx: 2, hr: 7, sn: 3.5, sr: 3.6, nr: 6, tail: tail(8, -6, 1.5, 1.2, 0, ['#8a4a24', 2.8]), mane: k => { if (!k.young) { const n = 11; for (let i = 0; i < n; i++) { const a = i / n * 6.28; k.g.ell(k.hx + 2 + Math.cos(a) * 8, k.hy + 1 + Math.sin(a) * 8.4, 4.4, 4.4, i % 2 ? '#9a5428' : '#ad6230'); } k.g.ell(k.hx + 3, k.hy + 2, 9, 9, '#ad6230'); } }, top: k => ears.round(k, '#e0a84e', 2.6) }, y),
  lizard: () => { const g = Paint(), c = '#6fae8a', d = '#4c8a6c'; g.cap(38, 46, 50, 44, 4, 2.6, c).cap(50, 44, 52, 34, 2.4, 1.4, c).cap(52, 34, 46, 30, 1.4, .8, c); g.cap(24, 47, 20, 52, 2, 1.2, d).cap(38, 47, 42, 52, 2, 1.2, d).ell(29, 45, 13, 5.5, c, .08).tint((x, y) => y > 47, '#e8e0a8').tint((x, y) => y < 45 && x % 5 < 2, d).cap(22, 48, 25, 52, 2.2, 1.4, c).cap(36, 48, 34, 52, 2.2, 1.4, c).dot(23, 52, c, 6).dot(31, 52, c, 6).cap(18, 43, 9, 41, 5, 3.4, c); g.dot(12, 38, INK, 3, 3).dot(12, 38, '#ffffff').dot(5, 43, dark(c, .55), 8); return g; },
  goat: y => quad({ c: '#a8805a', c2: '#e2cdae', leg: '#5c4636', rx: 13, ry: 8, ll: 13, hdy: 11, hr: 5.4, sn: 5, sr: 2.8, nr: 4.2, belly: '#e2cdae', tail: tail(2, -4, 1.8, 1.4), top: k => { ears.flop(k); const h = '#6b5a4c'; if (!k.young) { k.g.cap(k.hx + 1, k.hy - 4, k.hx + 6, k.hy - 12, 2.4, 2, h).cap(k.hx + 6, k.hy - 12, k.hx + 14, k.hy - 13, 2, 1.6, h).cap(k.hx + 14, k.hy - 13, k.hx + 18, k.hy - 7, 1.6, .8, h); k.g.poly([[k.hx - 6, k.hy + 4], [k.hx - 1, k.hy + 4], [k.hx - 5, k.hy + 11]], '#5c4636'); } else k.g.cap(k.hx + 1, k.hy - 4, k.hx + 3, k.hy - 8, 1.6, .8, h); } }, y),
  leopard: () => quad({ c: '#ecb95c', c2: '#fbeac6', leg: '#ecb95c', hoof: '#fbeac6', rx: 14, ry: 7, ll: 11, lw: 2.8, hdy: 7, hdx: 3, hr: 6.4, sn: 3, sr: 3, nr: 5, belly: '#fbeac6', tail: k => k.g.cap(k.R - 2, k.by - 2, k.R + 6, k.by - 8, 1.8, 1.7, '#ecb95c').cap(k.R + 6, k.by - 8, k.R + 6, k.by - 16, 1.7, 1.6, '#ecb95c').ell(k.R + 6, k.by - 17, 2, 2.6, '#4a2e24'), coat: spots('#6b3e26', 5, 2), top: k => { ears.round(k, '#ecb95c', 2.4); for (const [x, y] of [[1, -4], [4, -1], [3, 2]]) k.g.dot(k.hx + x, k.hy + y, '#6b3e26', 2); } }),
  badger: () => quad({ c: '#8f7358', c2: '#c9b08c', leg: '#7a604a', rx: 14, ry: 9.5, ll: 6, lw: 2.6, hdy: 4, hdx: 1, hr: 7, sn: 4, sr: 3.2, nr: 7, top: k => { ears.round(k, '#7a604a', 2.2); k.g.dot(k.hx - 4, k.hy - 5, '#e8d6b4', 5).dot(k.bx - 1, k.by - k.ry + 2, '#e8c88c', 5, 2); } }),
  wolf: y => quad({ c: '#8a92a4', c2: '#e6e8ee', leg: '#747c90', hoof: '#4a5064', rx: 13, ry: 7.5, ll: 13, lw: 2.4, hdy: 9, hdx: 3, hr: 6.2, sn: 6.5, sr: 2.6, nr: 5.4, belly: '#e6e8ee', tail: k => k.g.cap(k.R - 1, k.by - 2, k.R + 7, k.by + 5, 2.6, 3.4, '#747c90').cap(k.R + 7, k.by + 5, k.R + 9, k.by + 10, 3, 1, '#4a5064'), mane: k => k.g.poly([[k.L + 4, k.by - 8], [k.L + 12, k.by - 9], [k.L + 5, k.by + 7], [k.L - 1, k.by + 2]], '#747c90'), top: k => { ears.point(k, '#8a92a4', 5); k.g.poly([[k.hx - 5, k.hy - 4], [k.hx - 4, k.hy - 11], [k.hx, k.hy - 5]], '#4a5064'); } }, y),
  eagle: y => bird({ c: '#7a4e2c', c2: null, wing: '#5a3620', beak: '#f0b43a', leg: '#f0b43a', headc: y ? '#d9c8b0' : '#e8c47a', neckc: y ? '#c9b69c' : '#c99a54', rx: 12, ry: 10, ll: 7, hook: 1, bl: 4, hr: 6, tl: 8, tdrop: 8, tilt: -.7, neck: 7, nr: 5, coat: k => { if (k.young) k.g.tint((x, z) => x < k.bx + 4, '#d9c8b0'); } }, y),
  behemoth: () => { const g = Paint(), c = '#7f7a8c', d = '#66617a', b = '#c9bfc0'; g.cap(42, 26, 51, 20, 5.5, 4, d).cap(51, 20, 53, 6, 4, 2, d).cap(22, 36, 23, 51, 4.6, 4.2, dark(d)).cap(41, 36, 43, 51, 5, 4.2, dark(d)).ell(32, 30, 18, 14, c).tint((x, y) => y > 37, b).cap(16, 38, 16, 51, 5.4, 4.8, c).cap(36, 37, 36, 51, 6, 4.8, c); for (const x of [12, 16, 32, 36]) g.dot(x, 51, '#e8dcc8', 3, 2); g.ell(14, 26, 10, 9, c).ell(9, 32, 8, 6.4, b).dot(4, 29, INK, 2).dot(10, 29, INK, 2).dot(3, 34, dark(b, .6), 11).cap(20, 18, 23, 15, 2.2, 1.8, d).cap(10, 18, 10, 15, 2, 1.7, d).ell(12, 21, 2.6, 2.4, lite(c)); g.dot(11, 20, INK, 3, 3).dot(11, 20, '#ffffff'); for (const [x, y] of [[28, 20], [34, 19], [40, 23], [33, 26]]) g.dot(x, y, d, 4, 2); return g; }
};
const cache = {};
/* a picture of an animal: kind, young or grown, rare coat, facing right */
function pic(kind, young, rareCoat, flip) {
  const id = kind + +!!young + +!!rareCoat + +!!flip; if (cache[id]) return cache[id];
  if (!flip) return cache[id] = DRAW[kind](young).done(rareCoat ? rare : null);
  const s = pic(kind, young, rareCoat), c = canvas(s.width, s.height), x = c.getContext('2d'); x.translate(s.width, 0); x.scale(-1, 1); x.drawImage(s, 0, 0); return cache[id] = c;
}
function shadow(src, colour) { const c = canvas(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = colour; x.fillRect(0, 0, c.width, c.height); return c; }

/* People, 16 x 16 */
const FRONT = ['....oooooooo....', '...ohhhhhhhho...', '..ohhhhhhhhhho..', '..ohhsssssshho..', '..ohssssssssho..', '..ohsessssesho..', '..ohssssssssho..', '...ohwsssswho...', '...orrwwwwrro...', '..orrrrrrrrrro..', '..osrbbbbbbrso..', '..osrrrrrrrrso..', '...orrrrrrrro...', '...orrddddrro...', '...ooffooffoo...'];
const BACK = ['....oooooooo....', '...ohhhhhhhho...', '..ohhhhhhhhhho..', '..ohhhhhhhhhho..', '..ohhhhhhhhhho..', '..ohhhhhhhhhho..', '..ohhhhhhhhhho..', '...ohhhhhhhho...', '...orhhhhhhro...', '..orrrhhhhrrro..', '..osrbbbbbbrso..', '..osrrrrrrrrso..', '...orrrrrrrro...', '...orrddddrro...', '...ooffooffoo...'];
const SIDE = ['....oooooooo....', '...ohhhhhhhho...', '..ohhhhhhhhhho..', '..osshhhhhhhho..', '..ossshhhhhhho..', '..osesshhhhhho..', '..ossssshhhhho..', '...owwssohhoo...', '....owwrrrro....', '....orrrrrro....', '....orssbrro....', '....orrrrrro....', '....orrrrrro....', '....orddddro....', '....offoffoo....'];
const walkA = { f: '...ooffoooo.....', s: '...offoorffo....' }, walkB = { f: '.....ooooffoo...', s: '.....offoo......' };
function person(look) {
  const { h = '#c4553a', s = '#d9a27a', r = '#3f7fb5', b = '#e8d08a', w, f = '#5a3a2a' } = look, P = { o: INK, h, s, r, b, d: dark(r), e: INK, f, w: w || null }, out = {};
  const mk = (rows, flip, last) => { const c = canvas(16, 16), x = c.getContext('2d'); rows.forEach((row, y) => { if (y === 14 && last) row = last; [...row].forEach((ch, i) => { if (ch === '.') return; let k = P[ch]; if (ch === 'w' && !w) k = y > 7 ? r : s; x.fillStyle = k; x.fillRect(flip ? 15 - i : i, y + 1, 1, 1); }); }); return c; };
  out.down = [mk(FRONT), mk(FRONT, 0, walkA.f), mk(FRONT), mk(FRONT, 0, walkB.f)];
  out.up = [mk(BACK), mk(BACK, 0, walkA.f), mk(BACK), mk(BACK, 0, walkB.f)];
  out.left = [mk(SIDE), mk(SIDE, 0, walkA.s), mk(SIDE), mk(SIDE, 0, walkB.s)];
  out.right = [mk(SIDE, 1), mk(SIDE, 1, walkA.s), mk(SIDE, 1), mk(SIDE, 1, walkB.s)];
  return out;
}

/* Tiles, 16 x 16. Each land has its own ground colours. */
const LAND = {
  camp: { g: '#8ccb5e', g2: '#74b84c', p: '#e6c98c', p2: '#d2ae6c', leaf: '#3f8f4a', trunk: '#7a5232', sky: ['#8fd0f0', '#d8f0e0'], hill: '#6fb04e' },
  meadow: { g: '#9ad860', g2: '#7cc24a', p: '#ecd294', p2: '#d8b872', leaf: '#46984a', trunk: '#7a5232', sky: ['#8fd4f4', '#e4f6dc'], hill: '#72b84c' },
  wood: { g: '#6aa852', g2: '#558f44', p: '#c9a870', p2: '#b08e58', leaf: '#23633f', trunk: '#5c3c28', sky: ['#3f7f66', '#a8d098'], hill: '#3f7f46' },
  river: { g: '#84c878', g2: '#69b062', p: '#e2cc94', p2: '#c9ae70', leaf: '#3c8a5c', trunk: '#70502f', sky: ['#7cc4e8', '#d4eef0'], hill: '#5ca878' },
  dunes: { g: '#f0d490', g2: '#dfbc72', p: '#f8e6b4', p2: '#e4c888', leaf: '#5c9a4c', trunk: '#9a6c40', sky: ['#f4b26a', '#fbe8b8'], hill: '#dcae64' },
  heights: { g: '#c4b8a0', g2: '#ab9e88', p: '#ddd2ba', p2: '#c2b69c', leaf: '#5d8f5a', trunk: '#6b5140', sky: ['#86b0dc', '#eef0f4'], hill: '#93879a' }
};
const rnd = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const tcache = {};
function tile(land, ch, v = 0, fr = 0) {
  const id = land + ch + v + '_' + fr; if (tcache[id]) return tcache[id];
  const L = LAND[land], tall = 'TCP'.includes(ch), c = canvas(16, tall ? 24 : 16), x = c.getContext('2d'), R = (a, b, w, h, k) => { x.fillStyle = k; x.fillRect(a, b, w, h); }, o = tall ? 8 : 0;
  const base = () => { R(0, o, 16, 16, L.g); for (let i = 0; i < 5; i++) { const a = rnd(i, v, 1) * 14 | 0, b = rnd(i, v, 2) * 14 | 0; if (land === 'dunes') R(a, o + b, 5, 1, L.g2); else if (land === 'heights') { R(a, o + b, 2, 2, L.g2); R(a, o + b, 1, 1, lite(L.g, .4)); } else { R(a, o + b, 1, 2, L.g2); R(a + 2, o + b, 1, 2, L.g2); } } };
  const blob = (cx, cy, r, k) => { x.fillStyle = k; for (let j = -r; j <= r; j++) { const w = Math.sqrt(r * r - j * j) | 0; x.fillRect(cx - w, cy + j, w * 2 + 1, 1); } };
  if (!'~#g'.includes(ch)) base();
  switch (ch) {
    case ',': if (land === 'dunes') { R(5, 9, 4, 1, L.g2); R(9, 6, 3, 3, '#fff4d8'); } else if (land === 'heights') { R(4, 7, 6, 4, dark(L.g)); R(4, 6, 5, 3, lite(L.g, .3)); } else { const k = ['#f6f0f0', '#f6d84a', '#e87a8a'][v % 3]; for (const [a, b] of [[3, 4], [10, 9]]) { R(a, b + 1, 3, 1, k); R(a + 1, b, 1, 3, k); R(a + 1, b + 1, 1, 1, '#f0a030'); } } break;
    case ':': R(0, 0, 16, 16, L.p); for (let i = 0; i < 5; i++) R(rnd(i, v, 5) * 14, rnd(i, v, 6) * 15, 2, 1, L.p2); break;
    case '"': case 'g': { const k = land === 'dunes' ? '#a8a04c' : land === 'heights' ? '#7f9a5c' : dark(L.g2, .8), d = dark(k, .75), l = lite(k, .25); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const a = i * 5 + (j ? 2 : 0) - 0, b = j * 8; R(a, b + 3, 1, 5, k); R(a + 1, b + 1, 1, 7, l); R(a + 2, b + 2, 1, 6, k); R(a + 3, b + 4, 1, 4, d); R(a, b + 7, 4, 1, d); } if (land === 'dunes' || land === 'heights') R(5, 3, 2, 2, land === 'dunes' ? '#f2e6a0' : '#c890c8'); if (land === 'river') { R(4, 0, 2, 4, '#9a6a3c'); R(12, 7, 2, 4, '#9a6a3c'); } break; }
    case 'T': { R(6, 17, 4, 6, L.trunk); R(6, 17, 1, 6, dark(L.trunk)); R(3, 22, 10, 1, dark(L.g2)); blob(8, 10, 8, INK); blob(8, 10, 7, dark(L.leaf)); blob(7, 9, 6, L.leaf); blob(5, 6, 2, lite(L.leaf, .3)); R(9, 9, 2, 1, dark(L.leaf)); R(5, 12, 2, 1, dark(L.leaf)); R(10, 13, 2, 1, dark(L.leaf)); break; }
    case 'C': { R(7, 19, 3, 4, L.trunk); R(3, 22, 11, 1, dark(L.g2)); for (const [y, w] of [[13, 8], [7, 6], [1, 4]]) for (let j = 0; j < 8; j++) { const k = Math.min(w, 1 + j * w / 7 | 0); R(8 - k - 1, y + j, k * 2 + 2, 1, INK); R(8 - k, y + j, k * 2, 1, j > 5 ? dark(L.leaf) : L.leaf); R(8 - k, y + j, Math.max(1, k >> 1), 1, lite(L.leaf, .18)); } break; }
    case 'P': { for (let j = 0; j < 14; j++) R(7 + (j < 6 ? 1 : 0), 9 + j, 3, 1, j % 3 ? L.trunk : dark(L.trunk)); R(4, 22, 9, 1, dark(L.g2)); const fr = (a, b, w, k) => { for (let i = 0; i < w; i++) { const y = b + (i * i / 9 | 0); R(8 + a * i, y, 1, 4, INK); } for (let i = 0; i < w; i++) { const y = b + (i * i / 9 | 0); R(8 + a * i, y + 1, 1, 2, k); } }; fr(1, 5, 7, dark(L.leaf)); fr(-1, 5, 8, dark(L.leaf)); fr(1, 1, 7, L.leaf); fr(-1, 1, 8, L.leaf); R(6, 0, 5, 1, INK); R(5, 1, 7, 1, lite(L.leaf, .3)); R(6, 8, 2, 2, '#c06a2a'); R(10, 8, 2, 2, '#c06a2a'); break; }
    case '~': R(0, 0, 16, 16, '#4a9ad4'); R(0, 0, 16, 16, land === 'dunes' ? '#4ab4c4' : '#4a96d4'); for (let i = 0; i < 3; i++) { const a = (rnd(i, v, 7) * 16 + fr * 4 | 0) % 14, b = 2 + i * 5; R(a, b, 5, 1, '#a8dcf4'); R(a + 1, b + 1, 3, 1, '#7cc0ea'); } break;
    case '=': R(0, 0, 16, 16, '#b07c48'); for (let i = 0; i < 4; i++) { R(i * 4, 0, 1, 16, '#6b4428'); R(i * 4 + 1, 0, 1, 16, '#cf9a60'); } R(0, 0, 16, 2, '#6b4428'); R(0, 14, 16, 2, '#6b4428'); break;
    case '#': { const k = land === 'dunes' ? '#c98f56' : land === 'heights' ? '#8f8496' : '#9a8a78'; R(0, 0, 16, 16, dark(k, .8)); R(0, 0, 16, 5, lite(k, .35)); R(0, 5, 16, 1, k); for (let i = 0; i < 4; i++) { R(i * 4 + (v % 2), 6, 3, 6 + (i + v) % 4, k); R(i * 4 + (v % 2), 6, 1, 5, lite(k, .2)); } R(0, 15, 16, 1, INK); break; }
    case 's': R(0, 0, 16, 16, L.p2); for (let i = 0; i < 4; i++) { R(0, i * 4, 16, 2, lite(L.p, .3)); R(0, i * 4 + 3, 16, 1, dark(L.p2, .7)); } break;
    case 'O': blob(8, 9, 7, INK); blob(8, 9, 6, dark(L.g2, .8)); blob(7, 8, 5, L.g2); blob(5, 6, 2, lite(L.g2, .4)); break;
    case 'f': R(1, 3, 3, 12, INK); R(2, 3, 1, 11, '#c99a62'); R(11, 3, 3, 12, INK); R(12, 3, 1, 11, '#c99a62'); R(0, 6, 16, 2, '#a8743e'); R(0, 10, 16, 2, '#8d5c30'); break;
    case 'w': blob(8, 9, 7, INK); blob(8, 9, 6, '#b8b0b4'); blob(8, 9, 4, '#4a96d4'); R(5, 8, 3, 1, '#a8dcf4'); for (const [a, b] of [[4, 4], [11, 4], [3, 10], [12, 11]]) R(a, b, 1, 2, '#8a8290'); break;
    case 'F': case 'E': blob(8, 7, 7, INK); blob(8, 7, 6, '#3f7f3f'); blob(6, 5, 3, '#62a64e'); R(7, 13, 3, 3, L.trunk); if (ch === 'F') for (const [a, b] of [[4, 7], [9, 4], [10, 9], [6, 10]]) { R(a, b, 3, 3, INK); R(a, b, 2, 2, '#a04a8c'); R(a, b, 1, 1, '#e08ac8'); } break;
  }
  return tcache[id] = c;
}

/* Bigger things: tents, the ark in five steps */
const OBJ = {
  tent(c1, c2) { const c = canvas(48, 40), x = c.getContext('2d'), P = (p, k) => { x.fillStyle = k; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.fill(); };
    P([[0, 38], [10, 8], [38, 8], [48, 38]], INK); P([[2, 37], [11, 10], [37, 10], [46, 37]], c1); for (let i = 0; i < 4; i++) P([[6 + i * 11, 37], [12 + i * 7, 10], [15 + i * 7, 10], [11 + i * 11, 37]], c2); P([[10, 10], [24, 3], [38, 10]], INK); P([[13, 10], [24, 5], [35, 10]], lite(c1, .3)); P([[17, 38], [21, 18], [27, 18], [31, 38]], INK); P([[27, 18], [31, 38], [35, 38], [29, 18]], lite(c1, .4)); x.fillStyle = '#7a5232'; x.fillRect(23, 0, 2, 5); return pixel(c); },
  ark(n) {
    const c = canvas(160, 92), x = c.getContext('2d'), wood = n >= 3 ? '#6e4a34' : '#c08a50', wd = dark(wood), R = (a, b, w, h, k) => { x.fillStyle = k; x.fillRect(a, b, w, h); };
    const hull = y => { const t = (y - 44) / 40; return 6 + Math.max(0, t) ** 2.2 * 26; };
    R(8, 87, 144, 3, 'rgba(36,26,46,.35)');
    for (let i = 0; i < 5; i++) { R(24 + i * 26, 82, 6, 8, INK); R(25 + i * 26, 82, 4, 7, '#8d5c30'); }
    if (n < 2) { for (let y = 44; y < 84; y++) { const h = hull(y); for (let i = 0; i < 13; i++) { const a = h + (160 - 2 * h) * i / 12 - 1; R(a - 1, y, 4, 1, INK); R(a, y, 2, 1, '#c99a62'); } } R(6, 44, 148, 3, INK); R(7, 45, 146, 1, '#c99a62'); R(34, 80, 92, 5, INK); R(35, 81, 90, 3, '#a8743e'); }
    else { for (let y = 40; y < 85; y++) { const h = hull(y); R(h - 1, y, 162 - 2 * h, 1, INK); if (y < 84 && y > 40) { const s = (y - 40) % 6; R(h, y, 160 - 2 * h, 1, s === 5 ? wd : s === 0 ? lite(wood, .15) : wood); if (s && s < 5) for (let i = 0; i < 6; i++) R((i * 29 + ((y - 40) / 6 | 0) * 13) % 144 + 8, y, 1, 1, wd); } } R(4, 38, 152, 4, INK); R(5, 39, 150, 2, lite(wood, .3)); }
    if (n >= 2) { for (let y = 20; y < 40; y++) { R(17, y, 126, 1, INK); R(18, y, 124, 1, (y - 20) % 6 === 5 ? wd : lite(wood, .1)); } for (let i = 0; i < 9; i++) { R(24 + i * 13, 24, 7, 6, INK); R(25 + i * 13, 25, 5, 4, n >= 3 ? '#f2c95c' : '#4a3a34'); } }
    if (n === 6) { R(66, 48, 28, 36, INK); R(67, 49, 26, 34, '#4a2e22'); for (let i = 0; i < 5; i++) R(67, 54 + i * 6, 26, 1, INK); R(79, 49, 1, 34, INK); }
    else if (n >= 4) { R(66, 48, 28, 36, INK); R(68, 50, 24, 34, '#2a1a1a'); for (let j = 0; j < 9; j++) R(58 - j, 84 + (j >> 2), 44 + j * 2, 1, INK); R(70, 52, 20, 30, '#4a2e22'); R(72, 54, 16, 28, '#f2c95c'); R(74, 56, 12, 26, '#ffe6a0'); x.fillStyle = '#a8743e'; x.beginPath(); x.moveTo(66, 82); x.lineTo(94, 82); x.lineTo(104, 91); x.lineTo(56, 91); x.fill(); }
    if (n >= 5) { for (let j = 0; j < 12; j++) { R(20 - j, 9 + j, 120 + j * 2, 1, INK); R(21 - j, 9 + j, 118 + j * 2, 1, j % 4 === 3 ? '#7a4426' : '#a8623a'); } R(20, 8, 120, 1, INK); R(70, 2, 20, 8, INK); R(72, 4, 16, 5, '#f2c95c'); }
    else if (n >= 2) for (let i = 0; i < 7; i++) { R(20 + i * 20, 8, 2, 14, INK); R(20 + i * 20, 8, 1, 13, '#c99a62'); }
    if (n >= 1 && n < 6) for (let i = 0; i < 4; i++) { const a = 116 + i * 10, b = i % 2 ? 80 : 78; R(a, b, 11, 12, INK); R(a + 1, b + 2, 9, 9, '#e0c084'); R(a + 3, b + 1, 5, 2, '#a8743e'); R(a + 2, b + 5, 3, 3, '#f4dca8'); }
    return c;
  }
};
/* hard edges for anything drawn with canvas paths */
function pixel(c) { const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 120 ? 255 : 0; x.putImageData(d, 0, 0); return c; }
