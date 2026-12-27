/* Music from Suno: a small button in the header; a tap opens Suno's own player on the page and starts the tune (?autoplay=true; where a browser blocks that, the player waits for a tap on Play).
   next.js loads this on the pages in TUNED; silly/index.html loads it itself: <script src="/music.js" data-page="silly" defer></script>
   The music is not stored here: the player streams it from suno.com. Nothing is asked from Suno before the tap, because several of these pages promise that nothing is sent.
   To change a tune: put the last part of its address (suno.com/song/…) into TUNES. A tune doesn't have to be published on Suno, but one that is deleted there falls silent here.
   Each line: page: [song on Suno, where the button goes: after the first element that matches]. */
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
const T = {
  uk: ['Музика', 'Музика зазвучить у плеєрі Suno. Сервіс отримає дані про відвідування і може зберегти файли cookie.', 'Прибрати музику', 'Музику створено за допомогою ШІ Suno.', 'Музичний плеєр Suno'],
  en: ['Music', 'Plays in Suno’s player. Suno will see your visit and may store cookies.', 'Remove the music', 'The music was made with Suno’s AI.', 'Suno music player'],
};
const [song, place] = TUNES[document.currentScript.dataset.page] || [], spot = song && document.querySelector(place), R = document.documentElement;
if (spot) {
  const css = document.createElement('style');
  css.textContent = `.tune{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-block:14px 6px;font-size:15px;line-height:1.4;text-align:start}
.tune button{font:inherit;font-weight:600;color:inherit;background:none;border:2px solid currentColor;border-radius:999px;min-height:44px;padding:6px 18px;cursor:pointer}
.tune iframe{display:block;width:100%;max-width:560px;height:150px;border:0;border-radius:14px;background:#1e2130}.tune>span{flex:1 1 190px;max-width:52ch}
@media print{.tune{display:none}}`;
  document.head.append(css);
  const box = Object.assign(document.createElement('div'), { className: 'tune' }), btn = Object.assign(document.createElement('button'), { type: 'button' }), note = document.createElement('span');
  const sign = Object.assign(document.createElement('span'), { textContent: '♪ ' }); sign.setAttribute('aria-hidden', 'true');
  let player = null;
  const draw = () => {
    const t = T[R.lang === 'uk' ? 'uk' : 'en'];
    btn.textContent = player ? t[2] : t[0]; if (!player) btn.prepend(sign); note.textContent = player ? t[3] : t[1];
    if (player) player.title = t[4];
  };
  btn.onclick = () => {
    if (player) { player.remove(); player = null; }
    else {
      player = Object.assign(document.createElement('iframe'), { referrerPolicy: 'no-referrer', allow: 'autoplay; encrypted-media', src: `https://suno.com/embed/${song}?autoplay=true` });
      box.append(player);   // after the button, so that the next Tab goes into it
    }
    draw();
  };
  box.append(btn, note); draw(); spot.after(box);
  new MutationObserver(draw).observe(R, { attributes: true, attributeFilter: ['lang'] });
}
}
