/* Quiet music for a page: a switch in the header, “Music: Off / On”. One tap starts the tune, the next one stops it, and it goes on by itself until then.
   next.js loads this on the pages in TUNED; silly/index.html loads it itself: <script src="/music.js" data-page="silly" defer></script>
   The tunes are files on this site (/audio), made with Google Gemini, so nothing is sent to anybody. A file is loaded only after the tap.
   Each line of TUNES: page: [file, where the switch goes: after the first element that matches]. How a file is made ready: MAINTAINING.md, "Music". */
{
const TUNES = {
  home: ['courtyard', '.head .acts'],
  silly: ['no-reason', 'header .do'],
  reading: ['room-to-read', '.hero .head > :last-child'],
  road: ['lamps', '.head > :last-child'],
  paul: ['macedonia', '#lead'],
  timeline: ['first', '#lead'],
  pairs: ['question', '#lead'],
};
TUNES.today = TUNES.chapters = TUNES.sections = TUNES.reading;
const T = {   // name, off, on, beside it while it plays, when the file can't be played
  uk: ['Музика', 'Вимкнено', 'Увімкнено', 'Створено за допомогою ШІ (Gemini).', 'Не вдалося завантажити музику. Спробуй пізніше.'],
  en: ['Music', 'Off', 'On', 'Made with AI (Gemini).', 'The music couldn’t be loaded. Try again later.'],
};
const [file, place] = TUNES[document.currentScript.dataset.page] || [], spot = file && document.querySelector(place), R = document.documentElement;
if (spot) {
  const css = document.createElement('style');
  // On: the track is filled and the knob is a hole in it, so the difference shows on every header colour.
  css.textContent = `.tune{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-block:14px 6px;font-size:15px;line-height:1.4;text-align:start}
.tune button{display:inline-flex;align-items:center;gap:10px;font:inherit;font-weight:600;color:inherit;background:none;border:2px solid currentColor;border-radius:999px;min-height:44px;padding:6px 16px;cursor:pointer}
.tune i{flex:none;box-sizing:border-box;width:44px;height:24px;border:2px solid currentColor;border-radius:999px;background:radial-gradient(circle at 10px 50%,currentColor 7px,transparent 7.6px)}
.tune [aria-checked=true] i{background:radial-gradient(circle at calc(100% - 10px) 50%,transparent 7px,currentColor 7.6px)}
.tune em{font-style:normal;min-width:1.7em}.tune em:lang(uk){min-width:5.6em}.tune>span:empty{display:none}
@media print{.tune{display:none}}`;
  document.head.append(css);
  const el = (tag, o) => Object.assign(document.createElement(tag), o);
  const box = el('div', { className: 'tune' }), btn = el('button', { type: 'button' }), name = el('span'), knob = el('i'), state = el('em'), note = el('span');
  btn.setAttribute('role', 'switch'); btn.append(name, knob, state);   // a screen reader says "Music, switch, on" from aria-label and aria-checked
  note.setAttribute('role', 'status');
  let tune = null, on = false, failed = false;
  const draw = () => {
    const t = T[R.lang === 'uk' ? 'uk' : 'en'];
    name.textContent = '♪ ' + t[0]; state.textContent = on ? t[2] : t[1]; note.textContent = failed ? t[4] : on ? t[3] : '';
    btn.setAttribute('aria-label', t[0]); btn.setAttribute('aria-checked', on);
  };
  const set = (v, bad = false) => { on = v; failed = bad; draw(); };
  const sync = () => tune && set(!tune.paused);   // what the switch says is what the tune does
  // An <audio> element and not Web Audio: an iPhone set to silent plays the first and mutes the second. It has to start inside the tap itself.
  const start = () => {
    if (!tune) {
      tune = el('audio', { src: `/audio/${file}.mp3`, loop: true });
      tune.addEventListener('playing', sync);
      tune.addEventListener('pause', sync);      // also when a call or another app stops it
      tune.addEventListener('error', () => { tune?.pause(); tune = null; set(false, true); });
    }
    set(true); tune.play()?.catch(() => tune && set(!tune.paused, tune.paused && on));   // "off" before it had loaded is no failure
  };
  btn.onclick = () => { if (on) { set(false); tune?.pause(); } else start(); };
  box.append(btn, note); draw(); spot.after(box);
  addEventListener('pagehide', () => { tune?.pause(); set(false); });   // the back button can bring the page up again as it was
  new MutationObserver(draw).observe(R, { attributes: true, attributeFilter: ['lang'] });
}
}
