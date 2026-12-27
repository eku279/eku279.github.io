/* Short sounds for the games and exercises that have no sound code of their own: paul, timeline, catechism and promise (through games/shelf.js),
   the reading games and lamps (chapters/games.js), line, shahrai, and the exercises of the English and Chinese courses.
     Sounds.play('right')            tap, right, wrong, page, done, splash, flame (files in games/audio). Returns how long it rings in ms, or 0 if it is off.
     Sounds.play('right', .6, 300)   quieter, and 300 ms later
     Sounds.button()                 a switch, Sounds: On / Off. Put it where the sounds are heard; it follows the language of the page by itself.
   Always call it as window.Sounds?.play(…): a page must work without this file.
   There is one choice for the whole site, "game-sound" in localStorage, shared with the word games (games/play.js): { m: music, s: sounds }.
   Nothing is loaded before the first sound or the first tap beside a switch, and the pages for reading, grief and prayer stay silent. */
{
const HERE = new URL('.', document.currentScript.src).href, KEY = 'game-sound', R = document.documentElement;
const VOL = { tap: .2, right: .22, wrong: .15, page: .14, done: .3, splash: .26, flame: .3 };
/* on Android phones each sound can also be felt (/buzz.js), even while the sounds are off; loaded only where a switch or a sound is used */
const FEEL = { tap: 'tap', page: 'tap', right: 'good', wrong: 'bad', done: 'win', splash: 'soft', flame: 'pick' }; let felt = false;
const feel = () => { if (felt || window.Buzz) return; felt = true; document.head.append(Object.assign(document.createElement('script'), { src: HERE + 'buzz.js' })); };
const read = () => { try { const x = JSON.parse(localStorage.getItem(KEY) || '{}'); return x && typeof x === 'object' ? x : {}; } catch { return {}; } };
let off = read().s === false, AC = null; const BUF = {}, all = new Set();
/* browsers allow sound only after a tap or a key */
const wake = () => { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running') AC.resume().catch(() => {}); return true; } catch { return false; } };
const get = n => (BUF[n] ||= fetch(`${HERE}games/audio/${n}.mp3`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject())).then(b => AC.decodeAudioData(b)).catch(() => { delete BUF[n]; return null; }));
const warm = () => { if (!off && wake()) Object.keys(VOL).forEach(get); };
/* arrow functions on purpose: a plain function would become a global name here and break a page that has its own "play" */
const play = (n, v = 1, wait = 0) => {
  feel(); wait ? setTimeout(() => window.Buzz?.(FEEL[n]), wait) : window.Buzz?.(FEEL[n]);
  if (off || !VOL[n] || !wake()) return 0; const t0 = performance.now();
  get(n).then(b => {
    const late = performance.now() - t0 - wait; if (!b || off || late > 500) return;   // a sound that comes too late only confuses
    const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = VOL[n] * v; s.connect(g).connect(AC.destination); s.start(AC.currentTime + Math.max(0, -late) / 1000);
  });
  return wait + 560;
};
const W = { uk: ['Звуки', 'Вимкнено', 'Увімкнено'], en: ['Sounds', 'Off', 'On'] };
const draw = b => { const t = W[R.lang === 'uk' ? 'uk' : 'en']; b.children[0].textContent = t[0]; b.children[2].textContent = t[off ? 1 : 2]; b.setAttribute('aria-label', t[0]); b.setAttribute('aria-checked', !off); };
const redraw = () => { for (const r of all) { const b = r.deref(); b ? draw(b) : all.delete(r); } };
const set = on => { off = !on; try { localStorage.setItem(KEY, JSON.stringify({ ...read(), s: on })); } catch {} redraw(); if (on) { warm(); play('right'); } };
const button = () => {
  feel();
  if (!document.getElementById('sfx-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'sfx-css', textContent: `
button.sfx{display:inline-flex;align-items:center;justify-self:start;align-self:flex-start;gap:10px;width:auto;margin:0;font:inherit;font-size:15px;font-weight:600;line-height:1.2;color:inherit;background:none;border:2px solid currentColor;border-radius:999px;min-height:44px;padding:6px 16px;cursor:pointer}
.sfx i{flex:none;box-sizing:border-box;width:44px;height:24px;border:2px solid currentColor;border-radius:999px;background:radial-gradient(circle at 10px 50%,currentColor 7px,transparent 7.6px)}
.sfx[aria-checked=true] i{background:radial-gradient(circle at calc(100% - 10px) 50%,transparent 7px,currentColor 7.6px)}
.sfx em{font-style:normal;min-width:1.7em;text-align:start}.sfx em:lang(uk){min-width:5.6em}@media print{.sfx{display:none!important}}` }));
  const b = document.createElement('button'); b.type = 'button'; b.className = 'sfx'; b.setAttribute('role', 'switch'); b.append(document.createElement('span'), document.createElement('i'), document.createElement('em'));
  b.onclick = e => { e.stopPropagation(); set(off); }; all.add(new WeakRef(b)); draw(b); addEventListener('pointerdown', warm, { once: true }); return b;
};
new MutationObserver(redraw).observe(R, { attributes: true, attributeFilter: ['lang'] });
addEventListener('storage', e => { if (e.key === KEY) { off = read().s === false; redraw(); } });
addEventListener('pageshow', e => { if (e.persisted) { off = read().s === false; redraw(); } });
window.Sounds = { play, warm, button, get on() { return !off; } };
}
