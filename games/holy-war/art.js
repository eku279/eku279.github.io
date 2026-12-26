/* Pixel art. Everything is drawn with rectangles on a 240 x 384 canvas; no picture files. Emmanuel and Shaddai are never drawn: only banners, a trumpet and other people's faces. */
const W = 240, H = 384, COL = 48, ROW = 30, TOP = 54, ROWS = 8, WALL = TOP + ROWS * ROW, STREET = 347;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const shadeCache = {};
function sh(hex, f) { const k = hex + f; if (shadeCache[k]) return shadeCache[k]; const n = parseInt(hex.slice(1), 16), q = v => clamp(Math.round(v * f), 0, 255); return shadeCache[k] = `rgb(${q(n >> 16)},${q(n >> 8 & 255)},${q(n & 255)})`; }

/* small emblems, 7 x 7 */
const EMB = {
  sling: ['.....#.', '....##.', '...#.#.', '..#..#.', '.#..#..', '###....', '###....'], shield: ['#######', '#######', '#######', '#######', '.#####.', '..###..', '...#...'], arrows: ['#.....#', '.##.##.', '#######', '.#####.', '..###..', '.#.#.#.', '#.....#'],
  anchor: ['...#...', '..#.#..', '...#...', '.#####.', '#..#..#', '##.#.##', '.#####.'], heart: ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'], bolt: ['...###.', '..###..', '.###...', '.#####.', '...###.', '..##...', '.#.....'],
  book: ['.......', '###.###', '#.###.#', '#..#..#', '#..#..#', '###.###', '...#...'], fire: ['...#...', '..##...', '..###..', '.####.#', '#######', '#######', '.#####.'], axe: ['.###...', '####...', '####...', '.##.#..', '....#..', '.....#.', '.....#.'],
  wood: ['#.#.#.#', '#.#.#.#', '#######', '#.#.#.#', '#.#.#.#', '#######', '#.#.#.#'], yoke: ['#.....#', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '#.....#'],
  loaf: ['.......', '..###..', '.#.#.#.', '#.#.#.#', '#######', '.#####.', '.......'],
  /* the five gates */
  nose: ['...#...', '...#...', '..##...', '..##...', '.###...', '#####..', '.#.#...'], eye: ['.......', '..###..', '.#...#.', '#..#..#', '.#...#.', '..###..', '.......'], ear: ['..###..', '.#...#.', '.#.#.#.', '.#..#..', '.#.#...', '..#....', '.......'], mouth: ['.......', '.##.##.', '#######', '##...##', '.#####.', '..###..', '.......'], hand: ['..#.#..', '#.#.#..', '#.#.#.#', '#######', '.#####.', '.#####.', '..###..'],
};
const GATEEMB = ['nose', 'eye', 'ear', 'mouth', 'hand'];
function emb(c, x, y, k, col, s = 1) { const e = EMB[k]; c.fillStyle = col; for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if (e[j][i] === '#') c.fillRect(x + i * s, y + j * s, s, s); }

/* ---- people. Seen from the front (coming at us) or from the back (our own side). Cached with a dark outline. ---- */
const cache = new Map();
function sprite(key, w, h, draw) {
  let s = cache.get(key); if (s) return s;
  const a = mkc(w, h), g = a.getContext('2d'); draw((X, Y, ww, hh, col) => { g.fillStyle = col; g.fillRect((w >> 1) + X, h - 4 + Y, ww, hh); }, g);
  const sil = mkc(w, h), sg = sil.getContext('2d'); sg.drawImage(a, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#0b070c'; sg.fillRect(0, 0, w, h);
  s = mkc(w, h); const o = s.getContext('2d'); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) o.drawImage(sil, dx, dy); o.drawImage(a, 0, 0); cache.set(key, s); return s;
}
const LOOK = {
  resi: { coat: '#7d8790', helm: '#b4bcc4', plume: '#b8412f', arm: '#939da6', wpn: 'sword', shield: '#8a2f27' },
  sling: { coat: '#b39a66', hood: '#7a5a34', wpn: 'sling' },
  conv: { coat: '#b9b096', helm: '#cfc8b2', arm: '#a39a80', wpn: 'book', flag: ['#cfc6a8', 'book', '#6b2a1f'] },
  boan: { coat: '#2f2a36', helm: '#4b4656', plume: '#e3a93f', arm: '#3c3646', wpn: 'horn', flag: ['#1f1a26', 'bolt', '#e3a93f'] },
  judg: { coat: '#9c2f25', helm: '#8d5a4a', arm: '#7a241c', wpn: 'torch', flag: ['#a5332a', 'fire', '#f0b04a'] },
  exec: { coat: '#7d2720', helm: '#5b5560', arm: '#6b5a58', wpn: 'axe', flag: ['#8a2a22', 'axe', '#e6dcc0'], big: 1 },
  cred: { coat: '#b5372b', helm: '#d9b25a', plume: '#e6dcc0', arm: '#c99a3e', wpn: 'sword', shield: '#e3b54a', flag: ['#b5372b', 'shield', '#f0c55a'] },
  pati: { coat: '#26222c', helm: '#6e6a78', arm: '#4c4856', shield: '#3b3744', bigshield: 1, flag: ['#1f1b25', 'arrows', '#e3b54a'] },
  hope: { coat: '#2f568c', helm: '#9fb4c8', arm: '#46719f', wpn: 'anchor', flag: ['#2f568c', 'anchor', '#efe6c8'] },
  char: { coat: '#3d7447', hood: '#2f5c38', wpn: 'bowl', flag: ['#3d7447', 'heart', '#f0d9a0'] },
  self: { coat: '#6d5a78', hair: '#5a3a22', arm: '#8d96a0', wpn: 'sword2', flag: ['#6d5a78', 'yoke', '#e6dcc0'] },
  soldier: { coat: '#e3dcc6', helm: '#d9b25a', arm: '#cfc6a8', wpn: 'spear' },
  /* the other side */
  foot: { coat: '#4a2b35', hood: '#331c26', eye: '#f08a3c', wpn: 'spear', skin: '#8f7f78' },
  run: { coat: '#5f4a2c', hood: '#3f301c', eye: '#f0b04a', wpn: 'knife', skin: '#94846c', thin: 1 },
  brute: { coat: '#3d3a2f', helm: '#55513f', eye: '#f06a3c', wpn: 'club', skin: '#7d7a5e', big: 1 },
  fire: { coat: '#5c2418', hood: '#3c160f', eye: '#ffcf6a', wpn: 'torch', skin: '#9a7a66' },
  drum: { coat: '#33304a', hood: '#211f33', eye: '#c98af0', wpn: 'drum', skin: '#857d92' },
  doubt: { coat: '#6a7384', hood: '#4d5566', eye: '#d6e4ff', skin: '#59606f', robe: 1 },
  blood: { coat: '#7a1f1c', helm: '#3a1012', eye: '#ffd08a', wpn: 'axe', skin: '#a3705c' },
  cap: { coat: '#2a1a26', helm: '#7a3b2c', plume: '#c9542f', eye: '#ff9a4a', arm: '#5b3a34', wpn: 'club', skin: '#7d6660', big: 1, flag: ['#2c2440', 'fire', '#a8c468'] },
  diab: { coat: '#1d1420', helm: '#3a2230', crown: 1, eye: '#ff7a32', arm: '#3a2636', wpn: 'club', skin: '#5e4650', big: 1, cloak: '#3c1420' },
  /* townspeople */
  town1: { coat: '#6d7a58', hair: '#5a3a22' }, town2: { coat: '#8a5a4a', scarf: '#c9b48a' }, ill: { coat: '#3f5246', hat: '#1f2a24', beard: 1 }, des: { coat: '#7d6a4a', hair: '#8a8478' }, wet: { coat: '#5c6b78', hair: '#3a2a22', tears: 1 }, carn: { coat: '#a5702f', hat: '#7a2f3a', fat: 1 }, fear: { coat: '#4b4a58', hair: '#d6cfbe', beard: 1 }, pry: { coat: '#5a4a34', hat: '#2f271c', wpn: 'lantern' },
  herald: { coat: '#e3dcc6', hat: '#b5372b', wpn: 'trumpet', skin: '#d2a583' }, pris: { coat: '#4a4648', hair: '#5f564c', rope: 1 }, slinger: { coat: '#b39a66', hood: '#7a5a34', wpn: 'sling' },
};
function person(kind, o = {}) {
  const f = o.frame | 0, back = !!o.back, hit = o.hit ? 1 : 0, kneel = o.kneel ? 1 : 0, L = LOOK[kind];
  return sprite([kind, f, back, hit, kneel].join(), 40, 44, R => {
    const big = L.big ? 1 : 0, th = L.thin ? 1 : 0, fat = L.fat ? 2 : 0, skin = L.skin || '#d2a583', cl = L.coat, dk = sh(cl, .66), lt = sh(cl, 1.28), up = f === 1 || f === 3 ? -1 : 0, k = kneel ? 4 : 0, w = 4 + big - th + fat;
    if (L.cloak) { R(-w - 3, -20 - big, 2 * w + 6, 19 + big, L.cloak); R(-w - 3, -20, 1, 18, sh(L.cloak, .6)); }
    if (!L.robe && !k) { const a = f === 1 ? -2 : 0, b = f === 3 ? -2 : 0; R(-3 - big, -6, 3, 6 + a, '#241a20'); R(1, -6, 3 + big, 6 + b, '#1b1318'); R(-3 - big, -1 + a, 3, 1, '#0e0a0c'); R(1, -1 + b, 3 + big, 1, '#0e0a0c'); }
    const T = -16 - big + up + k;
    R(-w, T, 2 * w, 7 + big, cl); R(-w, T + 7 + big, 2 * w, L.robe ? 9 - up : 4, cl); R(-w, T, 1, 11 + big, dk); R(w - 1, T, 1, 11 + big, lt); R(-w, T + 7 + big, 2 * w, 1, dk);
    if (L.robe) { R(-w - 1, T + 12, 2 * w + 2, 4 - up, cl); R(-w - 1, T + 15 - up, 2 * w + 2, 1, dk); R(-1, T + 8, 1, 8, dk); }
    if (L.arm) { R(-w, T, 2 * w, 5, L.arm); R(-1, T, 2, 5, sh(L.arm, 1.25)); R(-w, T + 5, 2 * w, 1, sh(L.arm, .6)); }
    if (L.scarf) R(-w, T - 1, 2 * w, 2, L.scarf);
    if (L.rope) { R(-3, T - 1, 6, 1, '#c9a56a'); R(1, T, 1, 6, '#c9a56a'); }
    const ac = L.arm || dk; R(-w - 2, T + 1, 2, 6, ac); R(w, T + 1, 2, 6, ac); R(-w - 2, T + 7, 2, 1, skin); R(w, T + 7, 2, 1, skin);
    const h = T - 7; /* head */
    R(-3, h, 6, 7, back ? (L.hair || L.hood || L.helm || '#4a3322') : skin);
    if (!back) { R(-3, h, 1, 7, sh(skin, .72)); const e = L.eye || '#1a1014'; R(-2, h + 3, 1, 1, e); R(1, h + 3, 1, 1, e); if (L.beard) R(-2, h + 5, 5, 3, '#cfc6b4'); if (L.tears) { R(-2, h + 4, 1, 2, '#a9d0ea'); R(1, h + 4, 1, 2, '#a9d0ea'); } }
    if (L.hair) { R(-3, h - 1, 6, 2, L.hair); R(-4, h, 1, 4, L.hair); }
    if (L.hood) { R(-4, h - 2, 8, 3, L.hood); R(-4, h, 1, 7, L.hood); R(3, h, 1, 7, L.hood); if (back) R(-4, h, 8, 7, L.hood); }
    if (L.helm) { R(-3, h - 2, 6, 4, L.helm); R(-1, h - 2, 2, 1, sh(L.helm, 1.3)); R(-4, h + 1, 1, 4, sh(L.helm, .75)); R(3, h + 1, 1, 4, sh(L.helm, .75)); if (back) R(-3, h, 6, 6, sh(L.helm, .85)); }
    if (L.plume) { R(-1, h - 5, 2, 3, L.plume); R(0, h - 6, 2, 2, L.plume); }
    if (L.crown) { R(-4, h - 3, 8, 2, '#c98a2f'); for (const i of [-4, -1, 2]) R(i, h - 6, 2, 3, '#c98a2f'); }
    if (L.hat) { R(-5, h - 1, 10, 1, L.hat); R(-3, h - 4, 6, 3, L.hat); }
    const q = T + 6, x = w + 1; /* what he carries, in his outer hand */
    switch (kneel ? '' : L.wpn) {
      case 'sword': case 'sword2': R(x, q - 10, 1, 9, '#e3e8ec'); R(x + 1, q - 9, 1, 8, '#9aa3ab'); R(x - 1, q - 1, 4, 1, '#d9b25a'); if (L.wpn === 'sword2') { R(-x - 1, q - 9, 1, 8, '#e3e8ec'); R(-x - 2, q - 1, 3, 1, '#d9b25a'); } break;
      case 'spear': R(x, q - 14, 1, 21, '#5a4028'); R(x - 1, q - 16, 3, 3, '#aeb6bd'); break;
      case 'knife': R(x, q, 1, 5, '#cfd6dc'); break;
      case 'club': R(x, q - 5, 2, 9, '#3a2a1c'); R(x - 1, q - 12, 4, 8, '#2a1d12'); R(x - 2, q - 10, 1, 1, '#a9a9b0'); R(x + 3, q - 8, 1, 1, '#a9a9b0'); break;
      case 'axe': R(x, q - 11, 1, 16, '#5a4028'); R(x + 1, q - 11, 4, 5, '#b8c0c7'); R(x + 4, q - 12, 1, 7, '#e3e8ec'); break;
      case 'torch': R(x, q - 5, 1, 8, '#5a4028'); R(x - 1, q - 9, 3, 4, '#f08a3c'); R(x, q - 10, 1, 3, '#ffe08a'); break;
      case 'drum': R(-4, T + 5, 8, 6, '#7a2f22'); R(-4, T + 4, 8, 1, '#d9c9a0'); R(-4, T + 11, 8, 1, '#3a1812'); break;
      case 'sling': R(x, q - 7, 1, 7, '#c9b48a'); R(x + 1, q - 8, 2, 2, '#a9a094'); break;
      case 'book': R(x - 1, q - 4, 6, 5, '#e6dcc0'); R(x + 1, q - 4, 1, 5, '#6b2a1f'); break;
      case 'horn': R(x, q - 7, 2, 3, '#e3a93f'); R(x + 1, q - 10, 3, 4, '#e3a93f'); break;
      case 'trumpet': R(x, q - 6, 1, 3, '#e3b54a'); R(x + 1, q - 8, 5, 1, '#e3b54a'); R(x + 5, q - 10, 2, 5, '#f0c55a'); break;
      case 'anchor': R(x, q - 9, 1, 12, '#cfd6dc'); R(x - 2, q - 7, 5, 1, '#cfd6dc'); R(x - 3, q + 1, 1, 2, '#cfd6dc'); R(x + 3, q + 1, 1, 2, '#cfd6dc'); R(x - 2, q + 3, 5, 1, '#cfd6dc'); break;
      case 'bowl': R(x - 1, q - 1, 5, 2, '#d9b25a'); R(x, q + 1, 3, 1, '#a37a2f'); break;
      case 'lantern': R(x, q - 2, 2, 1, '#1b1518'); R(x - 1, q - 1, 4, 5, '#ffd778'); break;
    }
    if (L.shield && !kneel) { const s = L.bigshield ? 2 : 0; R(-w - 5 - s, T, 5 + s, 9 + s * 2, L.shield); R(-w - 4 - s, T + 9 + s * 2, 3 + s, 1, L.shield); R(-w - 5 - s, T, 1, 9 + s * 2, sh(L.shield, .65)); R(-w - 3 - s, T + 3, 1 + s, 3 + s, sh(L.shield, 1.35)); }
    if (hit) { R(-3, h + 1, 6, 1, '#fff1d0'); R(-w, T + 1, 2 * w, 1, '#fff1d0'); }
  });
}
function put(c, img, x, y, s = 1, flip) { x = Math.round(x); y = Math.round(y); c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); c.drawImage(img, -img.width / 2, -img.height + 4); c.restore(); }
function shadow(c, x, y, r) { c.fillStyle = 'rgba(8,5,10,.38)'; c.fillRect(Math.round(x - r), Math.round(y - 1), r * 2, 2); c.fillRect(Math.round(x - r + 2), Math.round(y - 2), r * 2 - 4, 4); }
function flag(c, x, y, f, t, h = 27) { x = Math.round(x); y = Math.round(y); c.fillStyle = '#0b070c'; c.fillRect(x - 1, y - h - 1, 3, h + 1); c.fillStyle = '#7a5a34'; c.fillRect(x, y - h, 1, h); for (let i = 0; i < 12; i++) { const d = Math.round(Math.sin(t * 2.4 + i * .5) * i / 11); c.fillStyle = '#0b070c'; c.fillRect(x + 1 + i, y - h - 1 + d, 1, 14); c.fillStyle = i > 9 ? sh(f[0], .8) : f[0]; c.fillRect(x + 1 + i, y - h + d, 1, 12 - (i > 9 ? (i - 9) * 2 : 0)); } if (f[1]) emb(c, x + 3, y - h + 2, f[1], f[2]); }
function company(c, kind, x, y, lv, t, frame, hit) {
  const L = LOOK[kind]; shadow(c, x, y, 11);
  if (kind === 'barr') { barricade(c, x, y, hit); return; }
  if (L.flag) flag(c, x + 8, y - 3, L.flag, t + x);
  if (kind === 'sling' || lv > 1) put(c, person(kind === 'sling' ? 'sling' : L.big ? 'soldier' : 'soldier', { back: 1, frame }), x - 9, y - 5);
  if (lv > 1 && kind === 'sling') put(c, person('sling', { back: 1, frame }), x + 11, y - 6);
  put(c, person(kind, { back: kind === 'sling' || kind === 'boan' || kind === 'judg', frame, hit }), x, y);
}
function barricade(c, x, y, hit) { x = Math.round(x); y = Math.round(y); for (let i = 0; i < 5; i++) { const X = x - 18 + i * 8, h = 12 + (i % 2) * 3; c.fillStyle = '#0b070c'; c.fillRect(X - 1, y - h - 3, 6, h + 4); c.fillStyle = '#6b4a2c'; c.fillRect(X, y - h, 4, h); c.fillStyle = '#8a633c'; c.fillRect(X + 3, y - h, 1, h); c.fillStyle = '#6b4a2c'; c.fillRect(X + 1, y - h - 2, 2, 2); } c.fillStyle = hit ? '#c9a06a' : '#4a3220'; c.fillRect(x - 19, y - 9, 38, 3); }

/* ---- places ---- */
function noise(c, x, y, w, h, cols, n, seed) { for (let i = 0; i < n; i++) { c.fillStyle = cols[(hash(i * 3.1 + seed) * cols.length) | 0]; c.fillRect((x + hash(i + seed) * w) | 0, (y + hash(i * 1.7 + seed + 9) * h) | 0, 1 + (hash(i * 5 + seed) * 2 | 0), 1); } }
function sky(c, a, b, h, y0 = 0) { const n = 9, A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); for (let i = 0; i < n; i++) { const k = i / (n - 1), m = s => Math.round((A >> s & 255) * (1 - k) + (B >> s & 255) * k); c.fillStyle = `rgb(${m(16)},${m(8)},${m(0)})`; c.fillRect(0, y0 + Math.floor(i * h / n), W, Math.ceil(h / n) + 1); } }
function ridge(c, y, amp, col, seed, bottom) { c.fillStyle = col; for (let x = 0; x < W; x += 2) { const h = amp * (.5 + .3 * Math.sin(x * .031 + seed) + .2 * Math.sin(x * .083 + seed * 2)); c.fillRect(x, Math.round(y - h), 2, bottom - y + h + 2); } }
function pine(c, x, y, h, col) { c.fillStyle = '#1a1216'; c.fillRect(x, y - 3, 2, 4); for (let i = 0; i < h; i++) { const w = 1 + (i * .55 | 0) - (i % 4 === 0 ? 1 : 0); c.fillStyle = i % 3 ? col : sh(col, .75); c.fillRect(x + 1 - w, y - 3 - h + i, w * 2, 1); } }
function tent(c, x, y, col, s = 1) { for (let i = 0; i < 14 * s; i++) { const w = i * .85 | 0; c.fillStyle = col; c.fillRect(x - w, y - 14 * s + i, w, 1); c.fillStyle = sh(col, .72); c.fillRect(x, y - 14 * s + i, w, 1); } c.fillStyle = '#120c12'; for (let i = 0; i < 8 * s; i++) c.fillRect(x - (i * .35 | 0), y - 8 * s + i, 1 + (i * .7 | 0), 1); }
function stones(c, x, y, w, h, base, seed) { c.fillStyle = base; c.fillRect(x, y, w, h); for (let j = 0; j * 6 < h; j++) for (let i = -1; i * 11 < w; i++) { const X = x + i * 11 + (j % 2) * 5, k = hash(i * 7 + j * 31 + seed); const a = Math.max(x, X), b = Math.min(x + w, X + 10); if (b <= a) continue; c.fillStyle = sh(base, .86 + k * .26); c.fillRect(a, y + j * 6, b - a, Math.min(5, h - j * 6)); c.fillStyle = sh(base, 1.22); c.fillRect(a, y + j * 6, b - a, 1); } }
function cren(c, x, y, w, base) { for (let i = 0; i < w; i += 9) { c.fillStyle = base; c.fillRect(x + i, y - 5, 6, 6); c.fillStyle = sh(base, 1.25); c.fillRect(x + i, y - 5, 6, 1); c.fillStyle = sh(base, .65); c.fillRect(x + i + 5, y - 4, 1, 5); } }
function gate(c, x, y, w, h, k, open, base) { /* k: 0 broken .. 1 whole */
  c.fillStyle = sh(base, .55); c.fillRect(x - w / 2 - 3, y - h - 2, w + 6, h + 2); c.fillStyle = sh(base, 1.2); c.fillRect(x - w / 2 - 3, y - h - 2, w + 6, 1);
  c.fillStyle = '#0d0810'; c.fillRect(x - w / 2, y - h, w, h);
  if (open) { c.fillStyle = '#4a3020'; c.fillRect(x - w / 2, y - h, 3, h); c.fillRect(x + w / 2 - 3, y - h, 3, h); return; }
  for (let i = 0; i < w; i += 4) { const gone = hash(i * 13 + x) > k * 1.15 + .1; const top = gone ? h * .45 : 0; c.fillStyle = i % 8 ? '#6b4527' : '#5a3a20'; c.fillRect(x - w / 2 + i, y - h + top, 3, h - top); }
  c.fillStyle = '#8d8478'; c.fillRect(x - w / 2, y - h + 4, w, 1); c.fillRect(x - w / 2, y - 5, w, 1);
  if (k < .66) { c.fillStyle = '#0d0810'; c.fillRect(x - 5, y - h + 7, 1, 6); c.fillRect(x - 4, y - h + 11, 1, 6); } if (k < .33) { c.fillRect(x + 5, y - h + 3, 1, 9); c.fillRect(x + 6, y - h + 10, 1, 6); }
}
function roofs(c, y, cols, seed, lit) { for (let i = 0; i < 9; i++) { const x = -8 + i * 29 + hash(i + seed) * 10 | 0, w = 24 + hash(i * 2 + seed) * 8 | 0, h = 9 + hash(i * 3 + seed) * 8 | 0, col = cols[i % cols.length]; for (let j = 0; j < h; j++) { const q = j / h * w / 2 | 0; c.fillStyle = j % 3 ? col : sh(col, .8); c.fillRect(x + w / 2 - q, y - h + j, q * 2 + 1, 1); } c.fillStyle = '#2b2026'; c.fillRect(x + 2, y, w - 4, H - y); c.fillStyle = lit && hash(i * 9 + seed) > .3 ? '#e8b14c' : '#130c12'; c.fillRect(x + w / 2 - 6, y + 5, 3, 4); c.fillRect(x + w / 2 + 3, y + 5, 3, 4); } }

const THEME = {
  1: { sky: ['#4a5a78', '#c9a878'], far: '#5c6470', near: '#3d4a44', field: '#53603c', road: '#8a7550', wall: '#8d8478', roof: ['#8a4a34', '#6d4a3a', '#7a5a3a'], lit: 0 },
  2: { sky: ['#2f2c44', '#8a5a4e'], far: '#4a4050', near: '#38323a', field: '#4b4a38', road: '#7a6448', wall: '#6b5a40', roof: ['#5a4a3a'], lit: 0 },
  3: { sky: ['#6d7a8c', '#d6b88a'], far: '#7a8078', near: '#566048', field: '#626b40', road: '#9a8258', wall: '#9a8f80', roof: ['#96503a', '#74503e', '#86643e'], lit: 1 },
  4: { sky: ['#10101f', '#2b2a44'], far: '#1d1e30', near: '#191b28', field: '#2f3a38', road: '#4d4a48', wall: '#5d5c68', roof: ['#3a2c38', '#322a3a'], lit: 1 },
  5: { sky: ['#1a1428', '#4a2f40'], far: '#2b2233', near: '#241c2a', field: '#3a3a36', road: '#5c5048', wall: '#7a7078', roof: ['#4a3038', '#3c2c38'], lit: 0 },
  6: { sky: ['#3c3a50', '#b8805c'], far: '#5a4c54', near: '#44403c', field: '#5a5838', road: '#8a7048', wall: '#948878', roof: ['#8f4a36', '#6d4a3c', '#7d5c3a'], lit: 1 },
};
function buildField(n, lanes) {
  const c = mkc(W, H), g = c.getContext('2d'), T = THEME[n]; sky(g, T.sky[0], T.sky[1], 46); ridge(g, 40, 18, T.far, n, 60);
  if (n === 2) { /* the captive town itself, high up, with its gates */ stones(g, 0, 26, W, 24, '#5b5258', 4); cren(g, 0, 26, W, '#5b5258'); for (let i = 0; i < 5; i++) gate(g, i * COL + 24, 50, 18, 16, 1, 1, '#5b5258'); }
  else { ridge(g, 46, 10, T.near, n + 4, 60); for (let i = 0; i < 5; i++) tent(g, 10 + i * 54 + hash(i + n) * 14 | 0, 50, ['#4a2b35', '#3a2430', '#54302c'][i % 3], .8); }
  g.fillStyle = T.field; g.fillRect(0, 50, W, WALL - 50); noise(g, 0, 50, W, WALL - 50, [sh(T.field, .82), sh(T.field, 1.14), sh(T.field, .92)], 1500, n);
  for (let i = 0; i < 5; i++) { const x = i * COL + 24, on = lanes.includes(i); for (let y = 50; y < WALL; y++) { const w = 15 + Math.round(1.6 * Math.sin(y * .13 + i * 2)), col = on ? T.road : sh(T.field, 1.02); g.fillStyle = (y + i) % 2 ? col : sh(on ? T.road : T.field, .96); g.fillRect(x - w, y, w * 2, 1); } if (on) noise(g, x - 14, 50, 28, WALL - 50, [sh(T.road, .78), sh(T.road, 1.14)], 170, i * 7 + n); }
  for (let i = 0; i < 26; i++) { const x = (hash(i * 3 + n) < .5 ? 0 : 1) + ((i % 6) * COL) - 3 + hash(i + n) * 6 | 0, y = 62 + hash(i * 5 + n) * (WALL - 80) | 0; if (hash(i * 11 + n) > .45) { g.fillStyle = sh(T.field, .6); g.fillRect(x, y, 1, 3); g.fillRect(x + 2, y - 1, 1, 4); g.fillRect(x + 4, y, 1, 3); } else { g.fillStyle = '#6e6a68'; g.fillRect(x, y, 5, 3); g.fillStyle = '#918c86'; g.fillRect(x + 1, y - 1, 3, 1); } }
  if (n === 2) { g.fillStyle = sh(T.field, .85); g.fillRect(0, WALL, W, H - WALL); noise(g, 0, WALL, W, H - WALL, [sh(T.field, .7), T.field], 500, 3); for (let i = 0; i < 40; i++) { const x = i * 6; g.fillStyle = '#0b070c'; g.fillRect(x, WALL - 1, 6, 24); g.fillStyle = i % 2 ? '#6b4a2c' : '#5d4026'; g.fillRect(x + 1, WALL + 3 + (i % 3), 4, 20); g.fillRect(x + 2, WALL + 1 + (i % 3), 2, 2); } g.fillStyle = '#3f2b1a'; g.fillRect(0, WALL + 12, W, 2); for (let i = 0; i < 5; i++) tent(g, 24 + i * 48, 366 + (i % 2) * 6, ['#cfc6a8', '#3c3646', '#a5332a', '#8a2a22', '#cfc6a8'][i], 1.7); }
  else {
    stones(g, 0, WALL, W, 36, T.wall, n); cren(g, 0, WALL, W, T.wall); g.fillStyle = 'rgba(8,5,10,.45)'; g.fillRect(0, WALL + 36, W, 3);
    g.fillStyle = '#6a5f58'; g.fillRect(0, WALL + 36, W, 36); for (let j = 0; j < 9; j++) for (let i = 0; i < 31; i++) { g.fillStyle = ['#5d534e', '#73685f', '#665b54'][(hash(i * 3 + j * 17 + n) * 3) | 0]; g.fillRect(i * 8 - (j % 2) * 4, WALL + 37 + j * 4, 7, 3); }
    if (n === 5) { stones(g, 0, WALL, W, 56, T.wall, 8); cren(g, 0, WALL, W, T.wall); for (const x of [0, 192]) { stones(g, x, WALL - 14, 48, 90, sh2(T.wall, .9), x + 3); cren(g, x, WALL - 14, 46, sh2(T.wall, .95)); } gate(g, 120, WALL + 56, 40, 38, 1, 0, T.wall); }
    else roofs(g, 370, T.roof, n, T.lit);
  }
  return c;
}
function sh2(hex, f) { const n = parseInt(hex.slice(1), 16), q = v => clamp(Math.round(v * f), 0, 255).toString(16).padStart(2, '0'); return '#' + q(n >> 16) + q(n >> 8 & 255) + q(n & 255); }

/* ---- story pictures and the title ---- */
const PLACE = {
  peace: { sky: ['#5a7a9c', '#ead0a0'], hill: '#6f7d4a', fg: '#4f5e38', wall: '#b0a48e', roof: '#a5583e', flag: ['#e6dcc0', null], sun: '#fff0c0' },
  siege: { sky: ['#4a4a68', '#d09a6c'], hill: '#59603f', fg: '#8d8478', wall: '#978b7a', roof: '#8a4a36', flag: ['#e6dcc0', null], onwall: 1 },
  fallen: { sky: ['#1f1a2c', '#6d3f3c'], hill: '#3c3a34', fg: '#4b4240', wall: '#5c5358', roof: '#43303a', flag: ['#2c2440', 'fire', '#a8c468'], open: 1 },
  camp: { sky: ['#2f2c44', '#9c6650'], hill: '#46443a', fg: '#4b4a38', wall: '#5c5358', roof: '#43303a', flag: ['#2c2440', 'fire', '#a8c468'], tents: 1 },
  banner: { sky: ['#4d5a7c', '#e3bd84'], hill: '#5c6442', fg: '#5a6240', wall: '#8d8478', roof: '#7a4a3a', flag: ['#f0e6cc', 'shield', '#d9a43c'], prince: 1, open: 1 },
  home: { sky: ['#5a7898', '#e8c890'], hill: '#69764a', fg: '#75695f', wall: '#a89c88', roof: '#a0563e', flag: ['#f0e6cc', 'shield', '#d9a43c'], sun: '#fff0c0' },
  homegone: { sky: ['#56606e', '#a8987c'], hill: '#5a6248', fg: '#685d56', wall: '#90867a', roof: '#80503f', flag: null },
  night: { sky: ['#0e0f1e', '#2f2d4a'], hill: '#20262c', fg: '#38343c', wall: '#4d4c5a', roof: '#2f2836', flag: null, lit: 1, moon: 1 },
  castle: { sky: ['#1a1428', '#5a3444'], hill: '#2b2a30', fg: '#6b626a', wall: '#625a64', roof: '#3a2c38', flag: ['#f0e6cc', 'shield', '#d9a43c'], lit: 1, onwall: 1 },
  dawn: { sky: ['#5c6a94', '#f4c98a'], hill: '#6b7a4c', fg: '#5c6a42', wall: '#b3a68e', roof: '#a85c42', flag: ['#f0e6cc', 'shield', '#d9a43c'], prince: 1 },
};
const placeCache = {};
function buildPlace(k) {
  if (placeCache[k]) return placeCache[k];
  const c = mkc(W, H), g = c.getContext('2d'), p = PLACE[k]; sky(g, p.sky[0], p.sky[1], 170);
  if (p.moon) { g.fillStyle = '#d9dcec'; for (let y = -9; y <= 9; y++) { const w = Math.sqrt(81 - y * y) | 0; g.fillRect(192 - w, 40 + y, w * 2, 1); } g.fillStyle = '#12131f'; for (let y = -8; y <= 8; y++) { const w = Math.sqrt(64 - y * y) | 0; g.fillRect(197 - w, 38 + y, w * 2, 1); } for (let i = 0; i < 40; i++) { g.fillStyle = '#aab0cc'; g.fillRect(hash(i) * W | 0, hash(i + 60) * 90 | 0, 1, 1); } }
  if (p.sun) { g.fillStyle = p.sun; for (let y = -12; y <= 12; y++) { const w = Math.sqrt(144 - y * y) | 0; g.fillRect(48 - w, 62 + y, w * 2, 1); } }
  if (!p.moon) for (let i = 0; i < 5; i++) { const x = hash(i + 3) * 220 | 0, y = 24 + hash(i * 4) * 60 | 0; g.fillStyle = sh2(p.sky[1], .93); g.fillRect(x, y, 34, 3); g.fillRect(x + 7, y - 3, 18, 3); g.fillRect(x - 8, y + 3, 40, 2); }
  ridge(g, 172, 34, sh2(p.hill, .72), 2, 260); ridge(g, 196, 26, sh2(p.hill, .88), 5, 270);
  /* the castle, then houses, then the wall with its five gates */
  const w = p.wall, tw = (x, y, ww, h, roof) => { stones(g, x, y, ww, h, w, x); if (roof) { for (let i = 0; i < 20; i++) { const q = i * (ww / 2 + 3) / 20 | 0; g.fillStyle = i % 4 ? p.roof : sh(p.roof, .8); g.fillRect(x + ww / 2 - q, y - 20 + i, q * 2, 1); } } else cren(g, x, y, ww, w); g.fillStyle = p.lit ? '#f0bb58' : '#1a1218'; g.fillRect(x + ww / 2 - 1, y + 9, 3, 6); };
  tw(84, 118, 18, 90, 1); tw(138, 118, 18, 90, 1); tw(100, 104, 40, 100, 0); tw(112, 80, 16, 40, 1);
  for (let i = 0; i < 12; i++) { const x = 20 + i * 17 + hash(i) * 6 | 0, y = 178 + hash(i * 3) * 14 | 0; if (x > 88 && x < 140) continue; g.fillStyle = sh2(w, .8); g.fillRect(x, y, 14, 26); for (let j = 0; j < 8; j++) { g.fillStyle = j % 3 ? p.roof : sh(p.roof, .8); g.fillRect(x + 7 - j, y - 8 + j, j * 2 + 1, 1); } g.fillStyle = p.lit || hash(i * 7) > .7 ? '#e8b14c' : '#1a1218'; g.fillRect(x + 5, y + 6, 3, 4); }
  ridge(g, 236, 8, p.hill, 1, 290);
  stones(g, 14, 200, 212, 32, w, 2); cren(g, 14, 200, 212, w); for (const x of [8, 212]) { stones(g, x, 190, 20, 44, sh2(w, .92), x); cren(g, x, 190, 18, w); }
  for (let i = 0; i < 5; i++) { const x = 40 + i * 40, big = i === 2 ? 4 : 0, o = p.open && (i === 1 || i === 2); gate(g, x, 232, 16 + big, 20 + big, 1, o, w); emb(g, x - 3, 203 - big, GATEEMB[i], sh(w, .45)); }
  /* road and foreground */
  for (let y = 232; y < 276; y++) { const q = 9 + (y - 232) * .5 | 0; g.fillStyle = y % 2 ? sh2(p.hill, 1.35) : sh2(p.hill, 1.28); g.fillRect(120 - q, y, q * 2, 1); }
  if (p.tents) for (const [x, y, s, col] of [[26, 262, 1.8, '#cfc6a8'], [214, 262, 1.8, '#a5332a'], [60, 254, 1.3, '#3c3646'], [184, 254, 1.3, '#8a2a22']]) tent(g, x, y, col, s);
  if (!p.onwall) for (const [x, h] of [[6, 26], [20, 20], [226, 28], [212, 19]]) pine(g, x, 268, h, sh2(p.hill, .55));
  if (p.onwall) { stones(g, 0, 268, W, H - 268, p.fg, 6); cren(g, 0, 268, W, p.fg); } else { g.fillStyle = p.fg; g.fillRect(0, 266, W, H - 266); noise(g, 0, 266, W, H - 266, [sh(p.fg, .8), sh(p.fg, 1.16)], 900, 5); }
  return placeCache[k] = c;
}
function drawPlace(c, k, cast, t) {
  c.drawImage(buildPlace(k), 0, 0); const p = PLACE[k]; if (p.flag) flag(c, 119, 62, p.flag, t, 22);
  if (p.prince) for (let i = 0; i < 8; i++) { const x = 14 + i * 30, y = 262 + (i % 2) * 4; if (x > 92 && x < 146) continue; flag(c, x + 4, y - 4, ['#f0e6cc', i % 3 ? null : 'shield', '#d9a43c'], t + i, 30); put(c, person('soldier', { back: 1 }), x - 2, y); }
  for (const [n, x, face] of cast || []) { const y = p.onwall ? 296 : 298; shadow(c, x, y, 13); put(c, person(n), x, y, n === 'diab' ? 2 : 1.5, face > 0 ? 0 : 1); }
}

/* The last pass: fewer colours, broken up in a fixed 4 x 4 pattern, like an old print. */
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], NQ = 15, LUT = new Uint8Array(16 * 256); for (let b = 0; b < 16; b++) for (let v = 0; v < 256; v++) LUT[b * 256 + v] = Math.round(Math.min(NQ - 1, Math.floor(v / 255 * (NQ - 1) + (BAY[b] + .5) / 16)) * 255 / (NQ - 1));
function print(c) { const im = c.getImageData(0, 0, W, H), d = im.data; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const b = BAY[(y & 3) << 2 | (x & 3)] << 8; d[i] = LUT[b + d[i]]; d[i + 1] = LUT[b + d[i + 1]]; d[i + 2] = LUT[b + d[i + 2]]; } c.putImageData(im, 0, 0); }
