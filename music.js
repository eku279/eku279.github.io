/* Music from Suno: a switch in the header, Off and On. On opens Suno's own player on the page and starts the tune (?autoplay=true; where a browser blocks that, the player waits for a tap on Play).
   next.js loads this on the pages in TUNED; silly/index.html loads it itself: <script src="/music.js" data-page="silly" defer></script>
   The music is not stored here: the player streams it from suno.com. Nothing is asked from Suno before the tap, because several of these pages promise that nothing is sent.
   To change a tune: put the last part of its address (suno.com/song/…) into TUNES. A tune doesn't have to be published on Suno, but one that is deleted there falls silent here.
   Each line: page: [song on Suno, where the switch goes: after the first element that matches]. */
{
const TUNES = {
  home: ['86586623-7ae6-40f5-a649-6fbe88b42603', '.head .acts'],            // The Courtyard Door
  silly: ['bd1efb73-e031-4dca-8035-326639669a7e', 'header .do'],            // No Reason Whatsoever
  reading: ['097f3937-7b5b-4c99-86eb-b79fb04856b0', '.hero .head > :last-child'],   // Room to Read
  road: ['9dee113c-31a4-4834-a010-68f5a9decdc0', '.head > :last-child'],    // Sixty-Six Lamps
  paul: ['1cc4491d-dbf3-4dd0-8b79-eb7753021d56', '#lead'],                  // Sail for Macedonia
  timeline: ['b795b57d-1be7-4512-b4e7-615a3bbec568', '#lead'],              // What Came First
  pairs: ['d26b0355-1707-4e07-8c1b-af1af8e694c8', '#lead'],                 // Question and Answer
};
TUNES.today = TUNES.chapters = TUNES.sections = TUNES.reading;
const T = {   // name, off, on, the note while it is off, the note while it is on, the player's name for screen readers
  uk: ['Музика', 'Вимкнено', 'Увімкнено', 'Музика зазвучить у плеєрі Suno. Сервіс отримає дані про відвідування і може зберегти файли cookie.', 'Музику створено за допомогою ШІ Suno.', 'Музичний плеєр Suno'],
  en: ['Music', 'Off', 'On', 'Plays in Suno’s player. Suno will see your visit and may store cookies.', 'The music was made with Suno’s AI.', 'Suno music player'],
};
const [song, place] = TUNES[document.currentScript.dataset.page] || [], spot = song && document.querySelector(place), R = document.documentElement;
if (spot) {
  const css = document.createElement('style');
  // On: the track is filled and the knob is a hole in it, so the difference shows on every header colour.
  css.textContent = `.tune{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-block:14px 6px;font-size:15px;line-height:1.4;text-align:start}
.tune button{display:inline-flex;align-items:center;gap:10px;font:inherit;font-weight:600;color:inherit;background:none;border:2px solid currentColor;border-radius:999px;min-height:44px;padding:6px 16px;cursor:pointer}
.tune i{flex:none;box-sizing:border-box;width:44px;height:24px;border:2px solid currentColor;border-radius:999px;background:radial-gradient(circle at 10px 50%,currentColor 7px,transparent 7.6px)}
.tune [aria-checked=true] i{background:radial-gradient(circle at calc(100% - 10px) 50%,transparent 7px,currentColor 7.6px)}
.tune em{font-style:normal;min-width:1.7em}.tune em:lang(uk){min-width:5.6em}
.tune div{flex:0 0 100%}.tune div:empty{display:none}
.tune iframe{display:block;width:100%;max-width:360px;height:120px;border:0;border-radius:14px;background:#1e2130}.tune>span{flex:1 1 190px;max-width:52ch}
@media print{.tune{display:none}}`;
  document.head.append(css);
  const el = (tag, o) => Object.assign(document.createElement(tag), o);
  const box = el('div', { className: 'tune' }), btn = el('button', { type: 'button' }), name = el('span'), knob = el('i'), state = el('em'), note = el('span'), pane = el('div');
  btn.setAttribute('role', 'switch'); btn.append(name, knob, state);   // a screen reader says "Music, switch, on" from aria-label and aria-checked
  let player = null;
  const draw = () => {
    const t = T[R.lang === 'uk' ? 'uk' : 'en'];
    name.textContent = '♪ ' + t[0]; state.textContent = player ? t[2] : t[1]; note.textContent = player ? t[4] : t[3];
    btn.setAttribute('aria-label', t[0]); btn.setAttribute('aria-checked', !!player);
    if (player) player.title = t[5];
  };
  btn.onclick = () => {
    if (player) { player.remove(); player = null; }   // taking the player away stops the sound
    else {
      player = el('iframe', { scrolling: 'no', referrerPolicy: 'no-referrer', allow: 'autoplay; encrypted-media', src: `https://suno.com/embed/${song}?autoplay=true` });
      pane.append(player);   // after the switch, so that the next Tab goes into it; 120px is just enough to show all of it
    }
    draw();
  };
  box.append(btn, note, pane); draw(); spot.after(box);
  new MutationObserver(draw).observe(R, { attributes: true, attributeFilter: ['lang'] });
}
}
