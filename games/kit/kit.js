/* Shared by Nehemiah's Wall, Tyndale's Smugglers and Joseph: Seven Years.
   Everything is drawn with rectangles on a small canvas; no picture files. God is never drawn.
   Text is always a pair [English, Ukrainian]. */
const $ = s => document.querySelector(s), hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const shc = {}; function sh(hex, f) { const k = hex + f; if (shc[k]) return shc[k]; const n = parseInt(hex.slice(1), 16), q = v => clamp(Math.round(v * f), 0, 255).toString(16).padStart(2, '0'); return shc[k] = '#' + q(n >> 16) + q(n >> 8 & 255) + q(n & 255); }
function mix(a, b, k) { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), q = s => clamp(Math.round(lerp(A >> s & 255, B >> s & 255, k)), 0, 255).toString(16).padStart(2, '0'); return '#' + q(16) + q(8) + q(0); }

/* ---------- people: 24 pixels tall, cached with a dark outline ---------- */
const LOOK = {}, spr = new Map();
function sprite(key, w, h, draw) {
  let s = spr.get(key); if (s) return s; const a = mkc(w, h), g = a.getContext('2d'); draw((X, Y, ww, hh, col) => { g.fillStyle = col; g.fillRect((w >> 1) + X, h - 4 + Y, ww, hh); });
  const o = mkc(w, h), og = o.getContext('2d'); og.drawImage(a, 0, 0); og.globalCompositeOperation = 'source-in'; og.fillStyle = '#1a1014'; og.fillRect(0, 0, w, h);
  s = mkc(w, h); const c = s.getContext('2d'); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.drawImage(o, x, y); c.drawImage(a, 0, 0); spr.set(key, s); return s;
}
function person(kind, o = {}) {
  const f = o.frame | 0, kneel = o.kneel ? 1 : 0, L = LOOK[kind];
  return sprite([kind, f, kneel].join(), 40, 44, R => {
    const fat = L.fat ? 2 : 0, small = L.small ? 1 : 0, skin = L.skin || '#c99570', cl = L.coat, dk = sh(cl, .68), lt = sh(cl, 1.25), up = f === 1 || f === 3 ? -1 : 0, k = kneel ? 5 : small * 3, w = 4 + fat - small;
    if (L.cloak) { R(-w - 2, -19, 2 * w + 4, 18, L.cloak); R(-w - 2, -19, 1, 18, sh(L.cloak, .65)); }
    if (!L.robe && !kneel) { const a = f === 1 ? -2 : 0, b = f === 3 ? -2 : 0, leg = L.legs || '#3a2a22'; R(-3, -6, 3, 6 + a, leg); R(1, -6, 2, 6 + b, sh(leg, .8)); R(-3, -1 + a, 3, 1, '#1b1210'); R(1, -1 + b, 3, 1, '#1b1210'); }
    const T = -16 + up + k; R(-w, T, 2 * w, 11 - (small ? 2 : 0), cl); R(-w, T, 1, 11 - (small ? 2 : 0), dk); R(w - 1, T, 1, 11 - (small ? 2 : 0), lt);
    if (L.robe && !kneel) { R(-w - 1, T + 9, 2 * w + 2, 6 - up - k, cl); R(-w - 1, T + 14 - up - k, 2 * w + 2, 1, dk); R(-1, T + 9, 1, 5 - k, dk); }
    if (kneel) { R(-w - 1, T + 9, 2 * w + 3, 3, L.robe ? cl : L.legs || '#3a2a22'); }
    if (L.belt) R(-w, T + 7, 2 * w, 1, L.belt); if (L.stripe) for (const y of [2, 5, 9]) R(-w, T + y, 2 * w, 1, L.stripe); if (L.collar) R(-w, T, 2 * w, 2, L.collar); if (L.scarf) R(-w, T - 1, 2 * w, 2, L.scarf); if (L.apron) R(-2, T + 5, 5, 8, L.apron);
    const ac = L.sleeve || dk; R(-w - 2, T + 1, 2, 6, ac); R(w, T + 1, 2, 6, ac); R(-w - 2, T + 7, 2, 1, skin); R(w, T + 7, 2, 1, skin);
    const h = T - 7; R(-3, h, 6, 7, skin); R(-3, h, 1, 7, sh(skin, .76)); R(-2, h + 3, 1, 1, '#1a1014'); R(1, h + 3, 1, 1, '#1a1014');
    if (L.kohl) { R(-3, h + 3, 1, 1, '#1a1014'); R(2, h + 3, 1, 1, '#1a1014'); }
    if (L.beard) { R(-3, h + 5, 6, 2, L.beard); R(-2, h + 7, 4, L.long ? 3 : 1, L.beard); R(-1, h + 5, 2, 1, sh(skin, .7)); }
    if (L.hair) { R(-3, h - 1, 6, 2, L.hair); R(-4, h, 1, L.longhair ? 7 : 4, L.hair); R(3, h, 1, L.longhair ? 7 : 3, L.hair); }
    if (L.hood) { R(-4, h - 2, 8, 3, L.hood); R(-4, h, 1, 8, L.hood); R(3, h, 1, 8, L.hood); }
    if (L.band) R(-4, h, 8, 1, L.band);
    if (L.nemes) { R(-4, h - 2, 8, 3, L.nemes); R(-5, h, 2, 9, L.nemes); R(3, h, 2, 9, L.nemes); for (const y of [2, 5, 8]) { R(-5, h + y, 2, 1, L.nemes2); R(3, h + y, 2, 1, L.nemes2); } R(-1, h - 3, 2, 2, '#e3b54a'); }
    if (L.hat) { R(-5, h - 1, 10, 1, L.hat); R(-3, h - 4, 6, 3, L.hat); } if (L.cap) { R(-4, h - 2, 8, 2, L.cap); R(-3, h - 3, 6, 1, L.cap); R(-4, h, 1, 3, L.cap); } if (L.mitre) { R(-3, h - 6, 6, 6, L.mitre); R(-2, h - 8, 4, 2, L.mitre); R(-1, h - 8, 1, 8, '#d9b25a'); }
    if (L.helm) { R(-3, h - 2, 6, 4, L.helm); R(-4, h + 1, 1, 4, sh(L.helm, .75)); R(3, h + 1, 1, 4, sh(L.helm, .75)); }
    const q = T + 6, x = w + 1; switch (kneel ? '' : L.wpn) {
      case 'spear': R(x, q - 18, 1, 25, '#7a5a34'); R(x, q - 21, 1, 3, '#dfe4e8'); break; case 'staff': R(x, q - 14, 1, 21, '#7a5a34'); break;
      case 'horn': R(x - 1, q - 6, 2, 2, '#e8dcc0'); R(x + 1, q - 8, 2, 3, '#e8dcc0'); R(x + 3, q - 11, 2, 4, '#f6eed8'); break; case 'book': R(x - 2, q - 4, 6, 6, '#6b2a1f'); R(x - 1, q - 3, 4, 4, '#efe6cc'); break;
      case 'scroll': R(x - 1, q - 4, 3, 8, '#efe6cc'); R(x - 1, q - 4, 3, 1, '#a88a58'); R(x - 1, q + 3, 3, 1, '#a88a58'); break; case 'rod': R(x, q - 14, 1, 20, '#c9ced2'); R(x - 1, q - 15, 3, 1, '#7a5a34'); break;
      case 'hammer': R(x, q - 7, 1, 8, '#7a5a34'); R(x - 1, q - 9, 4, 3, '#8d8478'); break; case 'sack': R(x - 1, q - 2, 6, 7, '#c9a870'); R(x + 1, q - 4, 2, 2, '#a88850'); break; case 'lantern': R(x, q - 2, 2, 1, '#1b1518'); R(x - 1, q - 1, 4, 5, '#ffd778'); break;
      case 'cup': R(x - 1, q - 3, 4, 3, '#dfe4e8'); R(x, q, 2, 2, '#aeb6bc'); break;
    }
  });
}
function put(c, kind, x, y, s = 1, o = {}) { const img = person(kind, o); c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(x), Math.round(y)); c.scale(o.flip ? -s : s, s); c.drawImage(img, -20, -40); c.restore(); }
const walk = t => [0, 1, 0, 3][Math.floor(t * 6) & 3];
function face(kind) { const p = mkc(26, 27), g = p.getContext('2d'); g.drawImage(person(kind), -7, -13); p.className = 'face'; p.setAttribute('aria-hidden', 'true'); return p; }

/* ---------- pieces of scenery ---------- */
function shadow(c, x, y, r) { c.fillStyle = 'rgba(20,10,14,.32)'; c.fillRect(Math.round(x - r), Math.round(y - 1), r * 2, 2); c.fillRect(Math.round(x - r + 2), Math.round(y - 2), r * 2 - 4, 4); }
function noise(c, x, y, w, h, cols, n, seed) { for (let i = 0; i < n; i++) { c.fillStyle = cols[hash(i * 3.1 + seed) * cols.length | 0]; c.fillRect(x + hash(i + seed) * w | 0, y + hash(i * 1.7 + seed + 9) * h | 0, 1 + (hash(i * 5 + seed) * 2 | 0), 1); } }
function sky(c, a, b, w, h) { for (let i = 0; i < 10; i++) { c.fillStyle = mix(a, b, i / 9); c.fillRect(0, Math.floor(i * h / 10), w, Math.ceil(h / 10) + 1); } }
function ridge(c, w, y, amp, col, seed, bottom) { c.fillStyle = col; for (let x = 0; x < w; x += 2) { const h = amp * (.5 + .3 * Math.sin(x * .031 + seed) + .2 * Math.sin(x * .083 + seed * 2)); c.fillRect(x, Math.round(y - h), 2, bottom - y + h + 2); } }
function stones(c, x, y, w, h, base, seed) { c.fillStyle = base; c.fillRect(x, y, w, h); for (let j = 0; j * 5 < h; j++) for (let i = -1; i * 9 < w; i++) { const X = x + i * 9 + (j % 2) * 4, a = Math.max(x, X), b = Math.min(x + w, X + 8); if (b <= a) continue; c.fillStyle = sh(base, .86 + hash(i * 7 + j * 31 + seed) * .26); c.fillRect(a, y + j * 5, b - a, Math.min(4, h - j * 5)); c.fillStyle = sh(base, 1.18); c.fillRect(a, y + j * 5, b - a, 1); } }
function disc(c, x, y, r, col) { c.fillStyle = col; for (let j = -r; j <= r; j++) { const w = Math.sqrt(r * r - j * j) | 0; c.fillRect(x - w, y + j, w * 2 + 1, 1); } }
/* fewer colours, broken up in a fixed 4 x 4 pattern, like an old print */
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], NQ = 15, LUT = new Uint8Array(16 * 256); for (let b = 0; b < 16; b++) for (let v = 0; v < 256; v++) LUT[b * 256 + v] = Math.round(Math.min(NQ - 1, Math.floor(v / 255 * (NQ - 1) + (BAY[b] + .5) / 16)) * 255 / (NQ - 1));
function print(c, W, H) { const im = c.getImageData(0, 0, W, H), d = im.data; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const b = BAY[(y & 3) << 2 | (x & 3)] << 8; d[i] = LUT[b + d[i]]; d[i + 1] = LUT[b + d[i + 1]]; d[i + 2] = LUT[b + d[i + 2]]; } c.putImageData(im, 0, 0); }

/* ---------- words, language, saving ---------- */
const COMMON = {
  start: ['Begin', 'Почати'], cont: ['Continue', 'Продовжити'], fresh: ['Start over', 'Почати спочатку'], next: ['Next', 'Далі'], skip: ['Skip', 'Пропустити'], back: ['Back', 'Назад'], other: ['Українською', 'In English'], home: ['All games', 'Усі ігри'],
  soundOn: ['Sound: on', 'Звук: є'], soundOff: ['Sound: off', 'Звук: немає'], menu: ['Menu', 'Меню'], about: ['About this game', 'Про гру'], added: ['What the game adds', 'Що додала гра'], again: ['Try again', 'Спробувати ще раз'], more: ['Read more', 'Читати далі'], leave: ['Back to the title', 'На початок'], go: ['Go on', 'Грати далі'],
  hard: ['Difficulty: normal', 'Складність: звичайна'], easy: ['Difficulty: gentle', 'Складність: легша'],
  nasb: ['English verses: New American Standard Bible®, Copyright © 1960, 1971, 1977, 1995 by The Lockman Foundation. Used by permission. All rights reserved. www.Lockman.org. Ukrainian verses: Ivan Ohienko’s translation.', 'Вірші українською: переклад Івана Огієнка. Англійські вірші: New American Standard Bible®, Copyright © 1960, 1971, 1977, 1995 by The Lockman Foundation. Used by permission. All rights reserved. www.Lockman.org'],
  made: ['Made with AI (Claude). Nothing you do here is sent anywhere.', 'Гру створено за допомогою ШІ (Claude). Вона нікуди нічого не надсилає.'],
};
let lang = (() => { let l; try { l = localStorage.getItem('site-lang'); } catch {} return l ? (l === 'uk' ? 'uk' : 'en') : /^(uk|ru)/i.test(navigator.language) ? 'uk' : 'en'; })();
const tr = p => p == null ? '' : typeof p === 'string' ? p : p[lang === 'uk' ? 1 : 0], fill = (p, o) => tr(p).replace(/\{(\w+)\}/g, (_, k) => o[k]);
const plural = (n, f) => { if (lang !== 'uk') return n === 1 ? f[0][0] : f[0][1]; const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? f[1][0] : a > 1 && a < 5 && (b < 12 || b > 14) ? f[1][1] : f[1][2]; };
const spare = {}, store = { /* spare: when the browser won't save, choices last until the page is closed */
  get(k) { let t; try { t = localStorage.getItem(k); } catch { t = spare[k]; } try { return t == null ? null : JSON.parse(t); } catch { return null; } },
  set(k, v) { const t = v == null ? null : JSON.stringify(v); try { t == null ? localStorage.removeItem(k) : localStorage.setItem(k, t); } catch { spare[k] = t; } } };

/* ---------- sound ---------- */
let AC = null, master = null, loop = null; const BUF = {}, lastS = {}; let LOUD = {}, LOOP = [0, 0], muted = !!store.get('trio-mute');
{ const s = document.createElement('script'); s.src = '/buzz.js'; s.onload = () => Buzz.taps(); document.head.append(s); }   // vibration on Android phones
const FEEL = { right: 'good', wrong: 'bad', slam: 'thud', horn: 'start', bell: 'win', gate: 'soft', knock: 'knock' };
function audio() { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = muted ? 0 : 1; master.connect(AC.destination); for (const n of ['music', ...Object.keys(LOUD)]) fetch('audio/' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => AC.decodeAudioData(b)).then(b => { BUF[n] = b; if (n === 'music' && !loop) { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.loop = true; [s.loopStart, s.loopEnd] = LOOP; g.gain.value = 0; g.gain.setTargetAtTime(.34, AC.currentTime, 1.5); s.connect(g); g.connect(master); s.start(0, LOOP[0]); loop = s; } }).catch(() => {}); } catch { AC = null; } if (AC && AC.state !== 'running' && !document.hidden) AC.resume().catch(() => {}); }
function snd(n, v = 1, rate = 1) { window.Buzz?.(FEEL[n]); if (muted || !AC || !BUF[n]) return; const t = AC.currentTime; if (t - (lastS[n] || 0) < .06) return; lastS[n] = t; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BUF[n]; s.playbackRate.value = rate; g.gain.value = LOUD[n] * v; s.connect(g); g.connect(master); s.start(); }
function mute() { muted = !muted; store.set('trio-mute', muted ? 1 : null); audio(); if (master) master.gain.value = muted ? 0 : 1; }
document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume().catch(() => {}); });
addEventListener('pointerdown', audio); addEventListener('keydown', audio);

/* ---------- the page: a picture (canvas) and a panel of words and buttons ---------- */
let CW = 240, CH = 220, lo, c, cv, m, dpr = 1, view = null, clock = 0;
const el = (tag, t, cls, to) => { const e = document.createElement(tag); if (t != null) e.textContent = tr(t); if (cls) e.className = cls; to?.append(e); return e; };
const btn = (t, f, cls, to) => { const b = el('button', t, cls, to); b.type = 'button'; b.onclick = e => { audio(); f(e); }; return b; };
/* show(fn) draws the panel now and again whenever the language changes */
function show(fn, mode) { view = fn; if (mode) document.body.dataset.mode = mode; paint(); $('#panel').scrollTop = 0; }
function paint() { const p = $('#panel'), y = p.scrollTop; p.textContent = ''; document.documentElement.lang = lang; document.title = tr(GAME.title); $('#h1').textContent = tr(GAME.title); $('#home').textContent = '← ' + tr(COMMON.home); $('#lng').textContent = tr(COMMON.other); $('#snd').textContent = tr(muted ? COMMON.soundOff : COMMON.soundOn); view?.(p); p.scrollTop = y; GAME.bar?.(); fit(); }
/* While a clock runs the panel is redrawn often. This changes only what differs, so that taps, scrolling and focus are not lost. */
function refresh() { const p = $('#panel'), q = document.createElement('div'); view?.(q); morph(p, q); GAME.bar?.(); }
const kids = n => [...n.childNodes].filter(x => x.className !== 'tick');   // without the layer that /buzz.js puts on buttons on iPhones
function morph(a, b) {
  for (let i = 0; i < Math.max(kids(a).length, b.childNodes.length); i++) {
    const x = kids(a)[i], y = b.childNodes[i]; if (!y) { x.remove(); i--; continue; } if (!x) { a.append(y); i--; continue; } if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName || x.id !== y.id) { x.replaceWith(y); i--; continue; }
    if (x.nodeType === 3) { if (x.data !== y.data) x.data = y.data; continue; } if (x.nodeName === 'CANVAS') continue; if (x.className !== y.className) x.className = y.className; if (x.style.cssText !== y.style.cssText) x.style.cssText = y.style.cssText; x.onclick = y.onclick; if ('disabled' in y && x.disabled !== y.disabled) x.disabled = y.disabled; morph(x, y);
  }
}
function fit() {
  const st = $('#stage'), port = innerWidth < innerHeight * 1.05, title = document.body.dataset.mode === 'title', top = $('#top').offsetHeight; document.body.classList.toggle('wide', !port); let w, h;
  if (port) { const max = (innerHeight - top) * (title ? .6 : GAME.share || .52); w = Math.min(innerWidth, max * CW / CH); h = w * CH / CW; } else { h = innerHeight - top - 24; w = Math.min(h * CW / CH, innerWidth * .56); h = w * CH / CW; }
  st.style.width = w + 'px'; st.style.height = h + 'px'; dpr = Math.min(3, devicePixelRatio || 1); const W = Math.round(w * dpr), Hh = Math.round(h * dpr); if (cv.width !== W || cv.height !== Hh) { cv.width = W; cv.height = Hh; } draw();
}
function draw() { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; GAME.draw(c, CALM ? 0 : clock); print(c, CW, CH); m.imageSmoothingEnabled = false; m.drawImage(lo, 0, 0, cv.width, cv.height); GAME.over?.(m, cv.width / CW); }
/* a word written over the picture, in real letters */
function label(x, y, t, col, bg, k, size = 12.5) { m.font = `700 ${size * dpr}px "Alegreya Sans","Trebuchet MS",sans-serif`; m.textAlign = 'center'; m.textBaseline = 'middle'; const w = m.measureText(t).width, X = clamp(x * k, w / 2 + 5 * dpr, cv.width - w / 2 - 5 * dpr), Y = clamp(y * k, size * dpr, cv.height - size * dpr); m.fillStyle = bg; m.fillRect(X - w / 2 - 4 * dpr, Y - size * .66 * dpr, w + 8 * dpr, size * 1.32 * dpr); m.fillStyle = col; m.fillText(t, X, Y + dpr * .5); }
let toastT = 0; function toast(t, s = 3.2) { const e = $('#toast'); e.textContent = tr(t); e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, s * 1000); }
function verse(v, to) { const d = el('blockquote', null, '', to); el('p', lang === 'uk' ? '«' + v.q[1] + '»' : '“' + v.q[0] + '”', '', d); el('cite', v.r, '', d); return d; }

/* ---------- telling a story. A line is one of:
   { w: who, t: text }, { t: text }, { v: verse }, { ask: question, opts: [{ t, then: [lines], do }] }, { do: function }, { h: heading, t } ---------- */
let Q = [], after = null;
function tell(list, then) { Q = [...list]; after = then; advance(); }
function advance() {
  const x = Q.shift(); if (!x) { const f = after; after = null; f?.(); return; } if (x.do && !x.ask) { x.do(); return advance(); }
  snd('page', 1, rnd(.9, 1.2));
  show(p => {
    const s = el('section', null, 'story', p); if (x.ask) { if (x.w) { const r = el('div', null, 'who', s); r.append(face(x.w)); el('h2', GAME.names[x.w], '', r); } el('p', x.ask, x.w ? 'big' : 'big q', s); const o = el('div', null, 'opts', s); for (const y of x.opts) btn(y.t, () => { snd('tap'); y.do?.(); Q = [...(y.then || []), ...Q]; advance(); }, 'opt', o); return; }
    if (x.w) { const r = el('div', null, 'who', s); r.append(face(x.w)); el('h2', GAME.names[x.w], '', r); } if (x.h) el('h2', x.h, '', s); if (x.t) el('p', x.t, 'big', s); if (x.v) verse(x.v, s); if (x.fine) el('p', x.fine, 'fine', s);
    const f = el('div', null, 'foot', s); if (Q.length > 1 && !Q.some(y => y.ask || y.do)) btn(COMMON.skip, () => { Q = []; advance(); }, 'link', f); btn(x.b || COMMON.next, advance, 'main', f).id = 'next';
  }, 'story'); $('#next')?.focus({ preventScroll: true });
}

/* ---------- start ---------- */
const ONSITE = location.hostname === 'eku279.github.io', REPORT = document.createElement('p'); REPORT.className = 'fine'; REPORT.dataset.report = ''; /* /report.js writes the "Found a mistake?" links into it */
const FACEHTML = '<header id="top"><a id="home" href="https://eku279.github.io/games/" target="_blank" rel="noopener"></a><span id="status"></span><button id="lng" type="button"></button><button id="snd" type="button"></button></header><main id="app"><div id="stage"><canvas id="cv"></canvas><h1 id="h1"></h1><div id="toast" role="status" hidden></div></div><div id="panel"></div></main><div id="later" hidden></div>';
function boot(w, h) {
  document.body.innerHTML = FACEHTML; $('#later').append(REPORT); if (ONSITE) $('#home').removeAttribute('target'); CW = w; CH = h; lo = mkc(w, h); c = lo.getContext('2d', { willReadFrequently: true }); cv = $('#cv'); m = cv.getContext('2d');
  $('#lng').onclick = () => { lang = lang === 'uk' ? 'en' : 'uk'; try { localStorage.setItem('site-lang', lang); } catch {} paint(); }; $('#snd').onclick = () => { mute(); paint(); };
  cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); GAME.tap?.((e.clientX - r.left) / r.width * CW, (e.clientY - r.top) / r.height * CH); });
  addEventListener('resize', fit); document.fonts?.ready.then(fit); let last = 0, acc = 0;
  requestAnimationFrame(function loop(ts) { requestAnimationFrame(loop); const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; if (window.HOLD) return; clock += dt; GAME.tick?.(dt); acc += dt; if (acc > .032) { acc = 0; draw(); } });
}
/* the title: a button to begin, one to continue, and what the game is */
function titleView(p, { lead, begin, cont }) {
  el('p', lead, 'lead', p); const r = el('div', null, 'row', p); if (cont) btn(COMMON.cont, cont, 'main', r); btn(cont ? COMMON.fresh : COMMON.start, begin, cont ? 'btn' : 'main', r); btn(COMMON.about, () => show(aboutView), 'btn', r); el('p', COMMON.made, 'fine', p);
}
function aboutView(p) { el('h2', COMMON.about, '', p); for (const t of GAME.about) el('p', t, '', p); el('h2', COMMON.added, '', p); for (const t of GAME.added) el('p', t, '', p); el('p', GAME.music, 'fine', p); el('p', COMMON.nasb, 'fine', p); el('p', COMMON.made, 'fine', p); p.append(REPORT); btn(COMMON.back, () => GAME.title_(), 'main', el('div', null, 'row', p)); }
function links(p, list) { const l = el('div', null, 'links', p); for (const [t, u] of list) { const a = el('a', t, '', l); a.href = 'https://eku279.github.io' + u; if (!ONSITE) { a.target = '_blank'; a.rel = 'noopener'; } } }
