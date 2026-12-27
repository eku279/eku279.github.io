'use strict';
/* Screen, text, boxes, menus, buttons and the game clock. The game draws at 160 x 144 and is scaled up. */
const W = 160, H = 144, PAPER = '#fdf4dc', WOODC = '#a8683a';
const el = id => document.getElementById(id), cv = el('screen'), cx = cv.getContext('2d');
let SC = 2, clock = 0, scene = 'title', busy = 0;
const ui = [], timers = [], tweens = [], held = {};
const wait = ms => new Promise(r => timers.push([clock + ms, r]));
const tween = (ms, f) => new Promise(r => tweens.push({ t: 0, ms, f, r }));
async function run(f) { if (busy) return; busy++; try { return await f(); } catch (e) { console.error(e); } finally { busy--; } }

function R(x, y, w, h, c) { cx.fillStyle = c; cx.fillRect(x, y, w, h); }
const fontOf = s => `600 ${s * 1.3}px ${lang === 'uk' ? '' : '"Jersey 10", '}Handjet, "Trebuchet MS", sans-serif`;
function T(s, x, y, c = INK, size = 10, al = 'left') { cx.font = fontOf(size); cx.textAlign = al; cx.textBaseline = 'alphabetic'; cx.fillStyle = c; cx.fillText(_(s), x, y + size * .78); }
const wide = (s, size = 10) => { cx.font = fontOf(size); return cx.measureText(_(s)).width; };
function wrap(s, w, size = 10) { const out = []; for (const para of _(s).split('\n')) { let l = ''; for (const word of para.split(' ')) { const n = l ? l + ' ' + word : word; if (wide(n, size) > w && l) { out.push(l); l = word; } else l = n; } out.push(l); } return out; }
function box(x, y, w, h, c = PAPER) { R(x + 1, y, w - 2, h, INK); R(x, y + 1, w, h - 2, INK); R(x + 1, y + 1, w - 2, h - 2, WOODC); R(x + 2, y + 2, w - 4, h - 4, c); R(x + 2, y + 2, 1, 1, WOODC); R(x + w - 3, y + 2, 1, 1, WOODC); R(x + 2, y + h - 3, 1, 1, WOODC); R(x + w - 3, y + h - 3, 1, 1, WOODC); }
/* male and female marks, 5 x 7 */
const MARK = { m: ['..###', '...##', '..#.#', '.##..', '#..#.', '#..#.', '.##..'], f: ['.###.', '#...#', '#...#', '.###.', '..#..', '.###.', '..#..'] };
function mark(g, x, y, c = g === 'm' ? '#2f6fc0' : '#c03a6a') { MARK[g].forEach((r, j) => [...r].forEach((k, i) => k === '#' && R(x + i, y + j, 1, 1, c))); }
function bar(x, y, w, f, c) { R(x, y, w, 4, INK); R(x + 1, y + 1, w - 2, 2, '#e0d4b8'); R(x + 1, y + 1, Math.ceil((w - 2) * Math.max(0, Math.min(1, f))), 2, c || (f > .5 ? '#4caf50' : f > .22 ? '#e8a020' : '#d8402f')); }

function open(o) { return new Promise(r => { o.done = v => { const i = ui.indexOf(o); if (i >= 0) ui.splice(i, 1); r(v); }; ui.push(o); }); }
/* Talk. hold: stays on screen and gives back a function that closes it. auto: moves on by itself. */
function say(text, { name, hold, auto, y = 100, dark: night } = {}) {
  text = _(text); if (name) name = _(name); const lines = wrap(text, 136), pages = []; while (lines.length) pages.push(lines.splice(0, 3));
  el('live').textContent = (name ? name + ': ' : '') + text;
  let p = 0, n = 0, rest = 0, typed = false; const len = () => pages[p].join('').length;
  return new Promise(res => {
    const o = { say: 1,
      tick(d) { if (n < len()) n += d * .055 * (Opt.fast ? 2.2 : 1) * (held.a || held.b ? 2 : 1); else { rest += d; if (p === pages.length - 1) { if (hold && !typed) { typed = true; res(() => o.done()); } if (auto && rest > auto) o.end(); } else if (auto && rest > auto + 500) o.next(); } },
      next() { p++; n = 0; rest = 0; }, end() { const i = ui.indexOf(o); if (i >= 0) ui.splice(i, 1); if (!hold) res(); }, done() { const i = ui.indexOf(o); if (i >= 0) ui.splice(i, 1); },
      key(k) { if (k !== 'a' && k !== 'b') return; if (n < len()) n = len(); else if (p < pages.length - 1) { o.next(); Snd.fx('tap'); } else if (!hold) { Snd.fx('tap'); o.end(); } },
      tap() { o.key('a'); },
      draw() { night ? (R(0, y, W, 44, '#14101cd8')) : box(0, y, W, 44); if (name) { const w = wide(name, 9) + 10; box(4, y - 11, w, 13); T(name, 9, y - 9, '#7a3a2a', 9); } let left = Math.floor(n); pages[p].forEach((l, i) => { T(l.slice(0, Math.max(0, left)), 9, y + 6 + i * 12, night ? '#fdf4dc' : INK); left -= l.length; }); if (n >= len() && !auto && !hold && clock % 800 < 480) { R(147, y + 36, 6, 2, '#a8402f'); R(149, y + 38, 2, 1, '#a8402f'); } } };
    ui.push(o);
  });
}
/* A list to choose from. Items: text, or { l, r, c: colour chip, off, g: marks }. Gives the index, or -1. */
function choose(items, { x = 90, y = 4, w = 66, rows = 8, cols = 1, cancel = true, sel = 0, title, rh = 12, extra, small } = {}) {
  items = items.map(i => typeof i === 'string' ? { l: i } : i); let top = 0; const vis = Math.min(rows, Math.ceil(items.length / cols)), ty = title ? 13 : 0, h = vis * rh + 7 + ty, cw = (w - 8) / cols;
  const fix = () => { const r = sel / cols | 0; if (r < top) top = r; if (r >= top + vis) top = r - vis + 1; }; fix();
  // The menus are drawn, so a screen reader hears the choice from #pick: its name, whether it can be chosen, and its place in the list.
  const tell = first => { const t = items[sel]; el('pick').textContent = [first && title && _(title), [t.l, t.r === '-' ? '' : t.r].filter(Boolean).map(_).join(' ') + (t.off ? lang === 'uk' ? ' (недоступно)' : ' (not available)' : ''), `${sel + 1}/${items.length}`].filter(Boolean).join(', '); };
  tell(1);
  const o = { sel: () => sel,
    key(k) { const n = items.length, old = sel;
      if (k === 'down') sel = sel + cols < n ? sel + cols : cols === 1 ? 0 : sel; else if (k === 'up') sel = sel - cols >= 0 ? sel - cols : cols === 1 ? n - 1 : sel; else if (k === 'right') sel = cols > 1 ? Math.min(n - 1, sel + 1) : Math.min(n - 1, sel + vis); else if (k === 'left') sel = cols > 1 ? Math.max(0, sel - 1) : Math.max(0, sel - vis);
      else if (k === 'a') { if (items[sel].off) return Snd.fx('bump'); Snd.fx('tap'); return o.done(sel); } else if (k === 'b' || k === 'menu') { if (cancel) { Snd.fx('back'); o.done(-1); } return; }
      if (old !== sel) { Snd.fx('move'); tell(); } fix(); },
    tap(a, b) { if (a < x || a > x + w || b < y || b > y + h) return cancel && o.key('b'); const r = (b - y - 4 - ty) / rh | 0, c = Math.min(cols - 1, (a - x - 4) / cw | 0), i = (top + r) * cols + c; if (b - y - 4 - ty >= 0 && i < items.length) { sel = i; o.key('a'); } },
    draw() { box(x, y, w, h); if (title) { T(title, x + 7, y + 4, '#7a3a2a'); R(x + 5, y + 15, w - 10, 1, '#d8bc8c'); }
      for (let i = top * cols; i < Math.min(items.length, (top + vis) * cols); i++) { const t = items[i], a = x + 4 + (i % cols) * cw, b = y + 4 + ty + ((i / cols | 0) - top) * rh; if (i === sel) { R(a, b, cw, rh - 1, '#f2cf7a'); R(a, b, 2, rh - 1, '#a8402f'); } let q = a + 5; if (t.c) { R(q, b + 2, 6, 6, INK); R(q + 1, b + 3, 4, 4, t.c); q += 9; } T(t.l, q, b, t.off ? '#a8987c' : INK, small || 10); if (t.g) [...t.g].forEach((g, j) => mark(g, q + wide(t.l, small || 10) + 3 + j * 7, b + 1)); if (t.r != null) T(String(t.r), a + cw - 3, b, '#6a5444', small || 10, 'right'); }
      if (top > 0) R(x + w / 2 - 2, y + 1, 5, 2, '#a8402f'); if ((top + vis) * cols < items.length) R(x + w / 2 - 2, y + h - 3, 5, 2, '#a8402f'); extra && extra(sel); } };
  return open(o);
}
async function ask(text, name, y, n = 'No', yes = 'Yes') { const w = Math.max(44, wide(yes) + 20, wide(n) + 20), c = await say(text, { name, hold: 1 }), a = await choose([yes, n], { x: W - w - 2, y: 66, w }); c(); return a === 0; }

/* Buttons, keys and touch */
const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', z: 'a', Enter: 'a', ' ': 'a', x: 'b', Backspace: 'b', Shift: 'b', Escape: 'menu', m: 'menu' };
let onWorldKey = () => {};
function press(k) { Snd.start(); const t = ui[ui.length - 1]; if (t) { t.key && t.key(k); return; } if (!busy) onWorldKey(k); }
let rep = {}; const down = k => { if (held[k]) return; held[k] = 1; rep[k] = 380; press(k); }, up = k => { held[k] = 0; };
addEventListener('keydown', e => { const k = KEYS[e.key] || KEYS[e.key.toLowerCase()]; if (!k || e.metaKey || e.ctrlKey || e.altKey) return; if (document.activeElement?.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return; e.preventDefault(); if (!e.repeat) down(k); });
addEventListener('keyup', e => { const k = KEYS[e.key] || KEYS[e.key.toLowerCase()]; if (k) up(k); });
addEventListener('blur', () => { for (const k in held) held[k] = 0; });
for (const b of document.querySelectorAll('[data-k]')) { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch {} down(k); }); for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(v, () => { b.classList.remove('on'); up(k); }); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) press(k); } }); }
{ const pad = el('pad'); let cur = null, id = null; const set = d => { if (d === cur) return; if (cur) up(cur); cur = d; pad.dataset.on = d || ''; if (d) down(d); };
  const at = e => { const r = pad.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; if (Math.hypot(x, y) < r.width * .1) return cur; return Math.abs(x) > Math.abs(y) ? x > 0 ? 'right' : 'left' : y > 0 ? 'down' : 'up'; };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { pad.setPointerCapture(id); } catch {} set(at(e)); }); pad.addEventListener('pointermove', e => { if (e.pointerId === id && cur) set(at(e)); }); for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(v, e => { if (e.pointerId === id) { id = null; set(null); } }); }
cv.addEventListener('pointerdown', e => { e.preventDefault(); Snd.start(); const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, t = ui[ui.length - 1]; if (t) t.tap ? t.tap(x, y) : t.key && t.key('a'); else press('a'); });
document.addEventListener('contextmenu', e => e.target.closest('#game') && e.preventDefault());
document.addEventListener('touchmove', e => e.target.closest('#game') && e.preventDefault(), { passive: false });

function fit() { const v = el('view'), d = devicePixelRatio || 1, wideL = matchMedia('(orientation:landscape) and (max-height:620px)').matches, w = wideL ? innerWidth - 330 : Math.min(innerWidth, 760) - 32, h = wideL ? innerHeight - 40 : innerHeight - 296, k = Math.min(w / W, Math.max(h, 170) / H, 4.2); SC = Math.max(2, Math.ceil(k * d)); cv.width = W * SC; cv.height = H * SC; cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; }
addEventListener('resize', fit);
