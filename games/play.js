/* Word games for the English and the Chinese course. Used by /english/games.html and /chinese/#games.

   WordGames(root, {
     lang: 'en' | 'zh'          the language being learned; also picks the drawing style (pen or brush)
     ui: 'uk' | 'en'            the language of the buttons
     sets: [{ id, name, group }], start: id
     words: async id => [{ w, r, m }]        word, transcription or pinyin, meaning
     pool: async id => [...]                 more words of the same level, for the wrong answers
     lines: async id => [{ p: [parts], also: [[parts]], full, m }]     sentences to build
     verse: async id => { a, aRef, b, bRef }                           read at the end of the road
     speak(text), voice(): is there a voice on this device?
     cards: id => address of the flashcards, full: address of the Pilgrim's Progress game, chosen(id)
   })
   Returns { stop() }. The only thing saved is whether music and sounds are on. Nobody is scored against anyone: a word that went wrong simply comes back. */
{
const TXT = {
  uk: {
    title: 'Ігри зі словами', lead: 'Вибери слова й гру. Слово, у якому була помилка, повернеться ще раз.', set: 'Слова', load: 'Завантаження…', few: 'У цьому наборі замало слів для гри. Вибери інший.', err: 'Не вдалося завантажити слова. Онови сторінку.',
    road: 'Дорога до дому на горі', roadT: 'Через болото, на гору й повз левів. Кожен крок — це слово, а в кінці на тебе чекають відчинені двері й вірш із Біблії.', roadGo: 'Вирушити',
    pairs: 'Знайди пару', pairsT: 'Відкривай по дві картки: слово і його переклад.', rain: 'Слова з неба', rainT: 'Вибери переклад, поки слово не торкнулося землі.',
    spell: 'Склади слово', spellT: 'Послухай слово й склади його з літер.', spellR: 'Склади слово з літер.', tones: 'Упіймай тон', tonesT: 'Послухай слово й вибери тон кожного складу.', tonesR: 'Пригадай, який тон має кожен склад. На цьому пристрої немає китайського голосу.',
    back: 'Усі ігри', again: 'Ще раз', hear: 'Послухати', next: 'Далі', yes: 'Так', no: 'Ні', hint: 'Підказка', check: 'Перевірити', music: 'Музика', sounds: 'Звуки', both: 'Музика і звуки',
    bog: 'Болото', bogT: 'Стань на камінь із правильним словом.', hill: 'Гора', hillT: 'Послухай слово й вибери переклад.', hillR: 'Прочитай слово й вибери переклад.', lions: 'Леви', lionsT: 'Не бійся: леви на ланцюгах. Чи правильний тут переклад?', house: 'Дім на горі', houseT: 'Склади речення, і двері відчиняться.',
    right: 'Правильно.', tapRight: 'Правильна відповідь у рамці. Торкнися її, щоб іти далі.', lionNo: 'Правильна відповідь у рамці.', notNext: 'Зараз потрібне інше слово.',
    arrived: 'Двері відчинено', first: (a, b) => `З першої спроби: ${a} з ${b}.`, moves: n => `Ходів: ${n}.`, repeat: 'Варто повторити', cards: 'Повторити на картках', story: 'Ця дорога нагадує книжку Джона Буньяна «Подорож пілігрима». За нею є окрема гра.', storyGo: 'Відкрити гру за книжкою', made: 'Музику створено за допомогою ШІ (Google Gemini).',
    pairsDone: 'Усі пари знайдено', rainDone: 'Дощ скінчився', spellDone: 'Усі слова складено', tonesDone: 'Готово', of: (a, b) => `${a} з ${b}`, tone: ['легкий', '1-й тон', '2-й тон', '3-й тон', '4-й тон'], syl: 'Склад', closed: 'Закрита картка', was: 'Правильно: ',
  },
  en: {
    title: 'Word games', lead: 'Choose your words and a game. A word you get wrong comes back once more.', set: 'Words', load: 'Loading…', few: 'This set has too few words for a game. Please choose another.', err: 'The words could not be loaded. Please refresh the page.',
    road: 'The road to the house on the hill', roadT: 'Through the bog, up the hill and past the lions. Every step is a word, and an open door and a Bible verse are waiting at the end.', roadGo: 'Set out',
    pairs: 'Find the pair', pairsT: 'Turn over two cards at a time: a word and its meaning.', rain: 'Words from the sky', rainT: 'Choose the meaning before the word touches the ground.',
    spell: 'Spell it', spellT: 'Listen to the word and build it from letters.', spellR: 'Build the word from letters.', tones: 'Catch the tone', tonesT: 'Listen to the word and choose the tone of each syllable.', tonesR: 'Try to remember the tone of each syllable. This device has no Chinese voice.',
    back: 'All games', again: 'Play again', hear: 'Listen', next: 'Next', yes: 'Yes', no: 'No', hint: 'Hint', check: 'Check', music: 'Music', sounds: 'Sounds', both: 'Music and sounds',
    bog: 'The bog', bogT: 'Step on the stone with the right word.', hill: 'The hill', hillT: 'Listen to the word and choose its meaning.', hillR: 'Read the word and choose its meaning.', lions: 'The lions', lionsT: 'Don’t be afraid: the lions are chained. Is this the right meaning?', house: 'The house on the hill', houseT: 'Build the sentence and the door will open.',
    right: 'Correct.', tapRight: 'The right answer has a frame. Tap it to go on.', lionNo: 'The right answer has a frame.', notNext: 'Another word comes next.',
    arrived: 'The door is open', first: (a, b) => `Right the first time: ${a} of ${b}.`, moves: n => `Turns: ${n}.`, repeat: 'Worth another look', cards: 'Review with flashcards', story: 'This road is a nod to John Bunyan’s book The Pilgrim’s Progress, which has a game of its own.', storyGo: 'Open the game of the book', made: 'The music was made with AI (Google Gemini).',
    pairsDone: 'You found every pair', rainDone: 'The sky is clear', spellDone: 'Every word is built', tonesDone: 'Done', of: (a, b) => `${a} of ${b}`, tone: ['light', '1st tone', '2nd tone', '3rd tone', '4th tone'], syl: 'Syllable', closed: 'Closed card', was: 'Correct: ',
  },
};
const SPEAKER = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const NOTE = off => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13"/><ellipse cx="6.5" cy="18" rx="2.5" ry="2" fill="currentColor"/><ellipse cx="17.5" cy="16" rx="2.5" ry="2" fill="currentColor"/>${off ? '<path d="M3 3l18 18"/>' : ''}</svg>`;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const wait = ms => new Promise(ok => setTimeout(ok, calm.matches ? Math.min(ms, 250) : ms));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const h = (tag, p = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(p)) k === 'class' ? e.className = v : k === 'html' ? e.innerHTML = v : k in e && k !== 'lang' ? e[k] = v : e.setAttribute(k, v); e.append(...kids.filter(x => x != null)); return e; };

/* ---------- music and sounds ---------- */
{ const s = document.createElement('script'); s.src = '/buzz.js'; document.head.append(s); }   // vibration on Android phones
/* One tune for English and one for Chinese, both made with Google Gemini. The music all but stops while a word is being spoken, and there is none in the tone game. */
const sound = (() => {
  const VOL = { right: .3, wrong: .3, tap: .22, done: .4, splash: .4, page: .2, jump: .12, gate: .45, roar: .22 }, LOOP = { en: [.5, 80.43977], zh: [.5, 102.65429] }, LOUD = .26, BUF = {}, on = { m: true, s: true };
  try { Object.assign(on, JSON.parse(localStorage.getItem('game-sound') || '{}')); } catch {}
  let AC = null, now = null, want = null, asked = {}, quiet = 0, chime = 0;
  const get = (n, f) => { if (asked[n]) return; asked[n] = 1; fetch('/games/audio/' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => AC.decodeAudioData(b)).then(b => { BUF[n] = b; f?.(); }).catch(() => { asked[n] = 0; }); };
  const S = {
    on,
    /* browsers allow sound only after a tap or a key */
    wake() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } for (const n in VOL) get(n); S.music(want); } if (AC.state !== 'running' && !document.hidden) AC.resume().catch(() => {}); },
    fx(n, v = 1) { window.Buzz?.({ right: 'good', wrong: 'bad', tap: 'tap', done: 'win', splash: 'soft', gate: 'soft', roar: 'thud' }[n]); if (!on.s || !AC || !BUF[n]) return; if (n === 'right' || n === 'wrong') chime = Date.now() + 560; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BUF[n]; g.gain.value = VOL[n] * v; s.connect(g); g.connect(AC.destination); s.start(); },
    music(n) {
      want = n; const go = on.m ? n : null; if (!AC) return;
      if (now && now.n !== go) { const o = now; now = null; o.g.gain.setTargetAtTime(0, AC.currentTime, .4); o.s.stop(AC.currentTime + 2.5); }
      if (!go || now) return; if (!BUF['music-' + n]) return get('music-' + n, () => S.music(want));
      const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BUF['music-' + n]; s.loop = true; [s.loopStart, s.loopEnd] = LOOP[n]; g.gain.value = 0; g.gain.setTargetAtTime(quiet ? .02 : LOUD, AC.currentTime, .9); s.connect(g); g.connect(AC.destination); s.start(0, LOOP[n][0]); now = { n, s, g };
    },
    /* how long the last chime still rings, so that a word never starts under it */
    left: () => Math.max(0, chime - Date.now()),
    /* a word is spoken: step back until the voice has finished. Some voices start late, and some phones never say that they are done, so there is a limit of its own for each word */
    hush(ms) { clearInterval(quiet); const t0 = Date.now(); let began = false; if (now) now.g.gain.setTargetAtTime(.02, AC.currentTime, .06); quiet = setInterval(() => { const d = Date.now() - t0, talks = !!window.speechSynthesis?.speaking; began ||= talks; if (d < 900 || (began ? talks && d < ms : d < 2500)) return; clearInterval(quiet); quiet = 0; if (now) now.g.gain.setTargetAtTime(LOUD, AC.currentTime, .6); }, 250); },
    set(k, v) { for (const x of k) on[x] = v; try { localStorage.setItem('game-sound', JSON.stringify(on)); } catch {} S.wake(); S.music(want); },
  };
  document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend().catch(() => {}) : AC.resume().catch(() => {}); });
  return S;
})(), fx = sound.fx;

/* ---------- words ---------- */
const bare = m => m.replace(/\([^)]*\)/g, ' ');
const senses = m => bare(m).toLowerCase().split(/[;,/]/).map(s => s.trim()).filter(Boolean);
/* A meaning short enough for a stone or a card: the first sense, and only then the first synonym. */
const brief = m => { let s = m.split(';')[0].trim(); if (s.length > 32) s = bare(s).replace(/\s+/g, ' ').replace(/ ,/g, ',').trim() || s; if (s.length > 32) s = s.split(',')[0].trim(); return s; };
const unique = ws => { const seen = new Set(); return ws.filter(x => !seen.has(x.w) && seen.add(x.w)); };
/* Two words clash when either could be the right answer to the other's question. */
const clash = (a, b) => a.w.toLowerCase() === b.w.toLowerCase() || (a.r && a.r.toLowerCase() === b.r.toLowerCase()) || brief(a.m).toLowerCase() === brief(b.m).toLowerCase() || senses(a.m).some(s => senses(b.m).includes(s));
const wrongs = (x, pool, n) => { const out = []; for (const y of shuffle(pool)) { if (out.length === n) break; if (!clash(x, y) && !out.some(z => clash(z, y))) out.push(y); } return out; };
/* n different words that can stand side by side; if the set is small, it starts again from the beginning. */
const deal = (ws, n) => { const out = []; while (out.length < n) out.push(...shuffle(ws).slice(0, n - out.length)); return out; };
const apart = (ws, n) => { const out = []; for (const y of shuffle(ws)) { if (out.length === n) break; if (!out.some(z => clash(z, y))) out.push(y); } return out; };

/* ---------- pinyin: which tone has each syllable? ---------- */
const MARK = { 'ā': 'a1', 'á': 'a2', 'ǎ': 'a3', 'à': 'a4', 'ē': 'e1', 'é': 'e2', 'ě': 'e3', 'è': 'e4', 'ī': 'i1', 'í': 'i2', 'ǐ': 'i3', 'ì': 'i4', 'ō': 'o1', 'ó': 'o2', 'ǒ': 'o3', 'ò': 'o4', 'ū': 'u1', 'ú': 'u2', 'ǔ': 'u3', 'ù': 'u4', 'ǖ': 'ü1', 'ǘ': 'ü2', 'ǚ': 'ü3', 'ǜ': 'ü4' };
const SYL = /^(?:(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(?:iang|iong|uang|ueng|ang|eng|ing|ong|iao|ian|uai|uan|üan|ai|ei|ao|ou|an|en|in|un|ün|ia|ie|iu|ua|uo|ui|üe|ue|er|a|o|e|i|u|ü))$/;
function syllables(pinyin, n) {
  let flat = '', tones = [];
  for (const c of pinyin.normalize('NFC').toLowerCase().replace(/[\s’'-]/g, '|')) { if (c === '|') { flat += c; tones.push(0); } else { const t = MARK[c]; flat += t ? t[0] : c; tones.push(t ? +t[1] : 0); } }
  const go = (i, left) => {
    while (flat[i] === '|') i++;
    if (!left) return i === flat.length ? [] : null;
    for (let len = Math.min(6, flat.length - i); len > 0; len--) {
      const s = flat.slice(i, i + len), t = tones.slice(i, i + len).filter(Boolean);
      if (!SYL.test(s) || t.length > 1) continue;
      const rest = go(i + len, left - 1); if (rest) return [{ s, t: t[0] || 0 }, ...rest];
    }
    return null;
  };
  return go(0, n);
}
/* Left out: words whose tones change in speech (two third tones, 不 and 一), because the voice would say something else. */
function toneWord(x) {
  if (!/^[\u4e00-\u9fff]{1,3}$/.test(x.w) || /儿$/.test(x.w) || (x.w.length > 1 && /[不一]/.test(x.w))) return null;
  const s = syllables(x.r, x.w.length);
  return s && s.some(y => y.t) && !s.some((y, i) => i && y.t === 3 && s[i - 1].t === 3) ? s : null;
}
const CONTOUR = ['<circle cx="24" cy="18" r="3.5" fill="currentColor" stroke="none"/>', '<path d="M8 8h32"/>', '<path d="M8 27 40 7"/>', '<path d="M8 15q9 15 15 13T40 7"/>', '<path d="M8 7l32 21"/>'];
const contour = t => `<svg viewBox="0 0 48 34" width="48" height="34" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true">${CONTOUR[t]}</svg>`;

/* ---------- drawing ---------- */
/* Both courses use the same scenes. The pen draws them with thin double lines and hatching, the brush with grey washes and strokes of changing width. */
function artist(cv, w, hgt, brush, ink, red, seed = 1) {
  const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(hgt * d); cv.style.width = w + 'px'; cv.style.height = hgt + 'px';
  const c = cv.getContext('2d'); c.scale(d, d); c.lineCap = c.lineJoin = 'round';
  let s = seed * 7919 % 2147483647 || 1; const R = () => (s = s * 16807 % 2147483647) / 2147483647, J = k => (R() - .5) * k;
  /* a smooth line through the points */
  const trace = (p, k = 0, sharp) => { p = p.map(([x, y]) => [x + J(k), y + J(k)]); c.moveTo(...p[0]); if (sharp) return p.slice(1).forEach(q => c.lineTo(...q)); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(...p[p.length - 1]); };
  const dots = p => { const o = []; for (let i = 0; i < p.length - 1; i++) { const n = Math.max(1, Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / 3 | 0); for (let k = 0; k < n; k++) o.push([p[i][0] + (p[i + 1][0] - p[i][0]) * k / n, p[i][1] + (p[i + 1][1] - p[i][1]) * k / n]); } o.push(p[p.length - 1]); return o; };
  const A = {
    c, R, J, w, h: hgt, ink, red, brush,
    line(p, wd = 2, col = ink, a = 1, sharp) {
      c.save(); c.strokeStyle = col; c.globalAlpha = a;
      if (brush) { const q = dots(p); let k = .7; for (let i = 1; i < q.length; i++) { k += J(.22); k = Math.max(.45, Math.min(1.25, k)); c.lineWidth = wd * 1.7 * k * Math.min(1, .35 + 4 * Math.min(i, q.length - i) / q.length); c.beginPath(); c.moveTo(...q[i - 1]); c.lineTo(...q[i]); c.stroke(); } }
      else { c.lineWidth = wd * .8; c.beginPath(); trace(p, .8, sharp); c.stroke(); c.globalAlpha = a * .45; c.beginPath(); trace(p, 2.2, sharp); c.stroke(); }
      c.restore();
    },
    /* a closed shape: paper first, so that it covers what stands behind it, then tone 0…1 */
    shape(p, tone = 0, { edge = 2, col = ink, fade = false, paper = true, sharp = false } = {}) {
      const path = () => { c.beginPath(); if (sharp) { c.moveTo(...p[0]); p.slice(1).forEach(q => c.lineTo(...q)); } else trace([...p, p[0]]); c.closePath(); };
      const ys = p.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), xs = p.map(q => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
      c.save();
      if (paper) { path(); c.fillStyle = A.paper; c.fill(); }
      if (tone && brush) { path(); if (fade) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, col); g.addColorStop(1, 'transparent'); c.fillStyle = g; } else c.fillStyle = col; c.globalAlpha = tone; c.fill(); }
      else if (tone) { path(); c.clip(); c.strokeStyle = col; c.lineWidth = 1; c.globalAlpha = .28 + tone * .5; const gap = 11 - tone * 7; for (let x = x0 - (y1 - y0); x < x1; x += gap) { c.beginPath(); c.moveTo(x + J(2), y1); c.lineTo(x + (y1 - y0) + J(2), y0); c.stroke(); } }
      c.restore();
      if (edge) A.line([...p, p[0]], edge, col, 1, sharp);
    },
    ridge(y, amp, step, tone, o = {}) { const p = []; let v = 0; for (let x = -step; x <= w + step; x += step) { v = v * .3 + J(amp * 2); p.push([x, y + v]); } c.save(); A.shape([...p, [w + step, hgt + 20], [-step, hgt + 20]], tone, { edge: 0, fade: true, ...o }); c.restore(); A.line(p, o.edgeW || 1.6, ink, o.a || .8); return x => { const i = Math.max(0, Math.min(p.length - 2, (x + step) / step | 0)), f = (x + step) / step - i; return p[i][1] + (p[i + 1][1] - p[i][1]) * f; }; },
    tree(x, y, k = 1) {
      if (brush) { A.line([[x, y], [x + 3 * k, y - 22 * k], [x - 2 * k, y - 46 * k]], 2.4 * k); for (let i = 0; i < 5; i++) { const t = y - 18 * k - i * 8 * k, r = (17 - i * 2.4) * k; A.line([[x - r + J(5), t + 3 * k], [x, t - 2 * k], [x + r + J(5), t + 2 * k]], 3.4 * k, ink, .75); } }
      else { A.line([[x, y], [x, y - 20 * k]], 2.2); const p = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; p.push([x + Math.cos(a) * (15 + J(6)) * k, y - 34 * k + Math.sin(a) * (17 + J(6)) * k]); } A.shape(p, .35, { edge: 1.8 }); }
    },
    reeds(x, y, n = 5) { for (let i = 0; i < n; i++) { const b = x + J(26), t = 24 + R() * 26, l = J(16); A.line([[b, y], [b + l * .3, y - t * .6], [b + l, y - t]], 1.5); if (R() > .45) A.line([[b + l, y - t], [b + l * 1.15, y - t - 9]], 4, ink, .85); } },
    ground(p, tone, o) { A.shape([...p, [w + 30, hgt + 30], [-30, hgt + 30]], tone, { edge: 0, sharp: true, fade: true, ...o }); A.line(p, 2.4); },
    sun(x, y, r) { if (brush) { c.save(); c.fillStyle = red; c.globalAlpha = .92; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); } else { const p = []; for (let i = 0; i <= 16; i++) p.push([x + Math.cos(i / 16 * 6.283) * r, y + Math.sin(i / 16 * 6.283) * r]); A.line(p, 2, red); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .2; A.line([[x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35], [x + Math.cos(a) * r * 1.8, y + Math.sin(a) * r * 1.8]], 1.8, red); } } },
    cloud(x, y, k) { A.line([[x - 34 * k, y], [x - 26 * k, y - 11 * k], [x - 12 * k, y - 10 * k], [x, y - 20 * k], [x + 15 * k, y - 11 * k], [x + 30 * k, y - 9 * k], [x + 36 * k, y]], 1.5, ink, .55); A.line([[x - 40 * k, y + 1], [x + 42 * k, y]], 1.3, ink, .4); },
    house(x, y, k, open) {
      const q = (a, b) => [x + a * k, y + b * k];
      A.shape([q(-58, 0), q(-58, -66), q(58, -66), q(58, 0)], brush ? .06 : 0, { sharp: true, edge: 2.2 });
      if (brush) { A.shape([q(-86, -62), q(-70, -70), q(-40, -100), q(40, -100), q(70, -70), q(86, -62), q(60, -64), q(-60, -64)], .62, { edge: 2.6 }); A.line([q(-44, -101), q(0, -103), q(44, -101)], 4); }
      else { A.shape([q(-70, -64), q(0, -112), q(70, -64)], .5, { sharp: true, edge: 2.4 }); A.shape([q(30, -88), q(30, -114), q(43, -114), q(43, -80)], 0, { sharp: true, edge: 1.8 }); }
      for (const a of [-38, 38]) { A.shape([q(a - 10, -24), q(a - 10, -48), q(a + 10, -48), q(a + 10, -24)], 0, { sharp: true, edge: 1.6, col: open ? red : ink }); A.line([q(a, -25), q(a, -47)], 1.2, open ? red : ink); A.line([q(a - 9, -36), q(a + 9, -36)], 1.2, open ? red : ink); }
      const door = [q(-14, 0), q(-14, -36), q(-8, -47), q(0, -50), q(8, -47), q(14, -36), q(14, 0)];
      if (open) { c.save(); c.beginPath(); c.moveTo(...door[0]); door.slice(1).forEach(p => c.lineTo(...p)); c.closePath(); c.fillStyle = '#ffd35c'; c.fill(); const g = c.createRadialGradient(x, y - 14 * k, 4, x, y - 14 * k, 92 * k); g.addColorStop(0, 'rgba(255,205,80,.6)'); g.addColorStop(1, 'rgba(255,205,80,0)'); c.fillStyle = g; c.fillRect(x - 92 * k, y - 106 * k, 184 * k, 124 * k); c.restore(); A.line(door, 2.2); A.shape([q(14, 0), q(14, -38), q(27, -32), q(27, 7)], .3, { sharp: true, edge: 1.8 }); }
      else { A.shape(door, .75, { sharp: true, edge: 2.2 }); A.line([q(8, -20), q(8.6, -19)], 3, red); }
    },
    lion(x, y, k, dir) {
      const q = (a, b) => [x + a * k * dir, y + b * k];
      A.line([q(30, -4), q(46, -10), q(50, -26), q(44, -34)], 2.2); A.shape([q(48, -40), q(40, -34), q(44, -28), q(51, -33)], .8, { edge: 1.4 });
      A.shape([q(-8, 0), q(-10, -30), q(2, -46), q(18, -38), q(32, -18), q(34, 0)], .14, { edge: 2.2 });
      A.shape([q(-16, 0), q(-14, -8), q(-2, -8), q(0, 0)], 0, { edge: 1.8 }); A.line([q(20, -20), q(12, -10), q(16, 0)], 1.8); A.line([q(-8, -8), q(-8, -28)], 1.6);
      const m = []; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = i % 2 ? 19 : 26; m.push(q(-8 + Math.cos(a) * r, -54 + Math.sin(a) * r)); } A.shape(m, .6, { sharp: true, edge: 1.7 });
      A.shape([q(-20, -56), q(-15, -67), q(-2, -67), q(3, -56), q(-2, -44), q(-9, -40), q(-16, -44)], 0, { edge: 1.6 });
      A.line([q(-15, -58), q(-14, -57)], 3.2); A.line([q(-3, -58), q(-2, -57)], 3.2); A.shape([q(-12, -52), q(-5, -52), q(-8.5, -48)], .9, { sharp: true, edge: 1.2 }); A.line([q(-13, -45), q(-8.5, -47), q(-4, -45)], 1.4);
      for (let i = 0; i < 6; i++) { const cx = 8 + i * 9, cy = -30 + Math.sin(i / 5 * 3.14) * 13 - i * 1.2, r = []; for (let j = 0; j <= 8; j++) r.push(q(cx + Math.cos(j / 8 * 6.283) * 5, cy + Math.sin(j / 8 * 6.283) * 3)); A.line(r, 1.3, red); }
      A.line([q(60, 0), q(60, -46)], 4); A.line([q(55, -46), q(65, -46)], 3);
    },
  };
  return A;
}
/* The road of one stage, wider than the window, so that it can slide past. */
function scenery(A, stage, open) {
  const { w, h: H, R, J } = A;
  if (stage === 'bog') {
    A.sun(w * .2, H * .12, H * .045); A.cloud(w * .42, H * .13, 1); A.cloud(w * .8, H * .1, .8);
    A.ridge(H * .25, 13, 70, .16); const g = A.ridge(H * .32, 5, 60, .1); for (let x = 30; x < w; x += 60 + R() * 90) A.tree(x, g(x) + 3, .5 + R() * .25);
    A.ground([[-30, H * .36], [w * .3, H * .37], [w * .7, H * .355], [w + 30, H * .37]], .12);
    for (let i = 0; i < w / 26; i++) { const x = R() * w, y = H * (.42 + R() * .55), l = 14 + R() * 38; A.line([[x - l, y], [x - l / 3, y - 3], [x + l / 3, y + 2], [x + l, y]], 1.3, A.ink, .4); }
    for (let x = 14; x < w; x += 46 + R() * 70) A.reeds(x, H * (R() > .5 ? .4 : .99) + J(6), 4 + R() * 3 | 0);
  } else if (stage === 'hill') {
    A.sun(w * .12, H * .16, H * .05); A.cloud(w * .3, H * .15, 1); A.cloud(w * .5, H * .07, .7);
    A.ridge(H * .52, 20, 80, .14); const f = x => H * (.86 - .66 * x / w) + Math.sin(x / 47) * 5, p = []; for (let x = -30; x <= w + 30; x += 40) p.push([x, f(x) + J(6)]);
    A.ground(p, .24); for (let x = 60; x < w; x += 70 + R() * 80) A.tree(x, f(x) + 6, .55 + R() * .3);
    for (let i = 0; i < w / 34; i++) { const x = R() * w, y = f(x) + 26 + R() * (H - f(x)); A.line([[x, y], [x + 7, y - 8], [x + 17, y - 6], [x + 22, y + 2]], 1.4, A.ink, .45); }
  } else {
    const L = stage === 'lions'; A.sun(w * (L ? .16 : .24), H * .17, H * .055); A.cloud(w * .4, H * .12, .9);
    A.ridge(H * .38, 22, 90, .16); const g = A.ridge(H * .5, 6, 70, .1);
    if (L) { for (let x = 30; x < w * .8; x += 90 + R() * 90) A.tree(x, g(x) + 4, .7); A.house(w * .93, g(w * .93) + 6, H / 520); }
    A.ground([[-30, H * .6], [w * .3, H * .59], [w * .7, H * .61], [w + 30, H * .59]], .1);
    if (!L) { A.tree(w * .08, H * .64, 1.2); A.tree(w * .95, H * .63, 1.1); A.house(w * .72, H * .75, H / 230, open); }
    for (let i = 0; i < w / 30; i++) { const x = R() * w, y = H * (.8 + R() * .2); A.line([[x, y], [x + 3, y - 7]], 1.3, A.ink, .5); A.line([[x + 5, y], [x + 6, y - 9]], 1.3, A.ink, .5); }
  }
}
/* The traveller: hat, coat, bag and staff. t = step, up = in the air */
function traveller(cv, brush, ink, red, paper, t = 0, up = false) {
  const A = artist(cv, 72, 92, brush, ink, red, 5); A.paper = paper; const k = Math.sin(t) * 9, y = up ? -2 : -Math.abs(Math.sin(t)) * 2;
  const L = (p, w, c) => A.line(p.map(([a, b]) => [a, b + y]), w, c);
  if (up) { L([[33, 66], [26, 74], [18, 76]], 3.4); L([[39, 66], [47, 72], [53, 80]], 3.4); } else { L([[34, 66], [34 - k * .5, 77], [34 - k, 88 - y]], 3.4); L([[39, 66], [39 + k * .5, 77], [39 + k, 88 - y]], 3.4); }
  A.shape([[29, 36], [44, 36], [50, 68], [24, 68]].map(([a, b]) => [a, b + y]), brush ? .82 : .6, { sharp: true, edge: 2.4 });
  A.shape([[20, 42], [31, 41], [31, 56], [19, 56]].map(([a, b]) => [a, b + y]), .25, { edge: 2, col: red });
  A.shape([[30, 24], [36, 19], [43, 23], [44, 31], [37, 36], [30, 32]].map(([a, b]) => [a, b + y]), 0, { edge: 2 });
  if (brush) A.shape([[18, 23], [37, 8], [56, 23]].map(([a, b]) => [a, b + y]), .3, { sharp: true, edge: 2.4 }); else { A.shape([[29, 20], [31, 9], [42, 9], [45, 20]].map(([a, b]) => [a, b + y]), .7, { sharp: true, edge: 2 }); L([[22, 21], [37, 19], [53, 22]], 3); }
  L([[42, 42], [50, 50], [57, 48]], 3); L([[58, 24], [58 + (up ? 5 : k * .3), 88 - y]], 2.6);
}

window.WordGames = (root, o) => {
  const t = TXT[o.ui], zh = o.lang === 'zh', LANG = zh ? 'zh' : 'en';
  let id = o.start && o.sets.some(s => s.id === o.start) ? o.start : o.sets[0].id, live = 0, keys = null, timers = [];
  let soon = 0;
  const say = text => { const go = () => { sound.hush(2500 + text.length * (zh ? 550 : 130)); o.speak(text); }, d = sound.left(); clearTimeout(soon); if (d) soon = setTimeout(go, d); else go(); };
  root.classList.add('wg', zh ? 'wg-brush' : 'wg-pen'); root.setAttribute('translate', 'no');
  const css = n => { const p = h('i', { style: `color:var(--wg-${n})` }); root.append(p); const v = getComputedStyle(p).color; p.remove(); return v; };
  const look = () => ({ ink: css('draw'), red: css('red'), paper: css('paper') });
  const begin = (...kids) => { live++; clearTimeout(soon); keys = null; timers.forEach(f => f()); timers = []; root.replaceChildren(...kids); return live; };
  const word = (x, tag = 'b') => h(tag, { class: 'wg-w', lang: LANG }, x.w, zh && x.r ? h('small', { lang: 'zh-Latn' }, x.r) : null);
  const speaker = (text, big) => h('button', { type: 'button', class: big ? 'wg-btn two' : 'wg-say', html: SPEAKER + (big ? `<span>${t.hear}</span>` : ''), onclick: () => say(text), 'aria-label': t.hear });
  const btn = (text, f, two) => h('button', { type: 'button', class: 'wg-btn' + (two ? ' two' : ''), onclick: f }, text);
  const paint = (cv, w, hgt, stage, open, seed) => { const l = look(), A = artist(cv, w, hgt, zh, l.ink, l.red, seed); A.paper = l.paper; scenery(A, stage, open); };
  const onKey = e => { if (keys && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) keys(e); };
  document.addEventListener('keydown', onKey); root.addEventListener('pointerdown', sound.wake, true); root.addEventListener('keydown', sound.wake, true);

  /* ---------- the list of games ---------- */
  function menu() {
    sound.music(null); const tick = (k, name) => h('label', {}, h('input', { type: 'checkbox', checked: sound.on[k], onchange: e => { sound.set(k, e.target.checked); if (k === 's') fx('right'); } }), name);
    const cv = h('canvas', { 'aria-hidden': 'true' }), sel = h('select', { id: 'wg-set' }), groups = {};
    for (const s of o.sets) { const op = h('option', { value: s.id }, s.name); if (!s.group) sel.append(op); else (groups[s.group] ||= sel.appendChild(h('optgroup', { label: s.group }))).append(op); }
    sel.value = id; sel.onchange = () => { id = sel.value; o.chosen?.(id); };
    const card = (k, f, art) => h('button', { type: 'button', class: 'wg-game', onclick: () => play(f) }, h('span', { class: 'wg-pic', html: art, 'aria-hidden': 'true' }), h('b', {}, t[k]), h('span', {}, t[k + 'T']));
    const box = (x, y, s, on) => `<g transform="translate(${x} ${y})"><rect width="40" height="50" rx="5" fill="${on ? 'var(--wg-paper)' : 'var(--wg-draw)'}" stroke="var(--wg-draw)" stroke-width="2.5"/><text x="20" y="33" text-anchor="middle" font-size="22" fill="var(--wg-draw)">${s}</text></g>`;
    const svg = x => `<svg viewBox="0 0 150 84">${x}</svg>`, me = begin(
      h('section', { class: 'wg-hero' }, cv, h('div', {}, h('h1', {}, t.title), h('p', {}, t.lead), h('label', { class: 'wg-set' }, t.set, sel), h('div', { class: 'wg-hear' }, tick('m', t.music), tick('s', t.sounds)))),
      h('section', { class: 'wg-main' }, h('div', {}, h('h2', {}, t.road), h('p', {}, t.roadT)), btn(t.roadGo, () => play(road))),
      h('div', { class: 'wg-games' },
        card('pairs', pairs, svg(box(8, 18, zh ? '水' : 'A', 1) + box(55, 18, '', 0) + box(102, 18, zh ? '水' : 'A', 1))),
        card('rain', rain, svg(zh ? '<g stroke="var(--wg-draw)" stroke-width="2.5" fill="none"><path d="M75 2v14"/><rect x="60" y="16" width="30" height="5" fill="var(--wg-draw)"/><ellipse cx="75" cy="38" rx="27" ry="17" fill="var(--wg-red)"/><rect x="60" y="55" width="30" height="5" fill="var(--wg-draw)"/><path d="M70 60v14M75 60v18M80 60v14"/></g><text x="75" y="46" text-anchor="middle" font-size="22" fill="#fff">字</text>' : '<g stroke="var(--wg-draw)" stroke-width="2.5" fill="none" stroke-linejoin="round"><path d="M38 34a37 30 0 0 1 74 0q-9-7-18 0-9-7-19 0-10-7-19 0-9-7-18 0z" fill="var(--wg-paper)"/><path d="M38 34l24 22M112 34 88 56M56 34l12 22M94 34 82 56"/><rect x="54" y="56" width="42" height="22" fill="var(--wg-paper)"/></g><text x="75" y="73" text-anchor="middle" font-size="16" fill="var(--wg-red)">sky</text>')),
        zh ? card('tones', tones, `<div class="wg-four">${[1, 2, 3, 4].map(contour).join('')}</div>`) : card('spell', spell, svg(box(8, 18, 'c', 1) + box(55, 10, 'a', 1) + box(102, 18, 't', 1)))),
      h('div', { class: 'wg-credit' }, h('p', {}, t.story + ' '), h('a', { href: o.full }, t.storyGo), h('p', {}, t.made)));
    let w0 = 0; const draw = () => { const w = root.clientWidth; if (!w || w === w0 || me !== live) return; w0 = w; const H = w < 620 ? 190 : 270; paint(cv, w, H, 'lions', false, 3); const l = look(), A = cv.getContext('2d'), tmp = document.createElement('canvas'); traveller(tmp, zh, l.ink, l.red, l.paper, 1); A.drawImage(tmp, w * (w < 620 ? .08 : .56), H * .5, 72, 92); };
    draw(); const ro = new ResizeObserver(draw); ro.observe(root); timers.push(() => ro.disconnect());
    const dark = matchMedia('(prefers-color-scheme:dark)'), re = () => { w0 = 0; draw(); }; dark.addEventListener('change', re); timers.push(() => dark.removeEventListener('change', re));
  }
  async function play(game) {
    sound.music(game === tones ? null : LANG);
    const me = begin(h('p', { class: 'wg-msg' }, t.load)); if (root.getBoundingClientRect().top < 0 || root.getBoundingClientRect().top > (innerHeight < 520 ? 10 : 120)) root.scrollIntoView();
    try {
      const ws = unique(await o.words(id)), all = unique([...ws, ...await o.pool(id)]);
      if (me !== live) return;
      if (ws.length < 4 || all.length < 8) return end(t.few, null, [], game);
      await game(ws, all);
    } catch (e) { console.error(e); if (live) { begin(top(), h('p', { class: 'wg-msg' }, t.err)); } }
  }
  const top = extra => h('div', { class: 'wg-top' }, h('button', { type: 'button', class: 'wg-back', onclick: () => { menu(); root.scrollIntoView({ block: 'nearest' }); } }, '← ' + t.back), h('div', { class: 'wg-side' }, extra, mute()));
  const mute = () => { const b = h('button', { type: 'button', class: 'wg-say', 'aria-label': t.both, onclick: () => { sound.set('ms', !sound.on.m && !sound.on.s); show(); } }), show = () => { const off = !sound.on.m && !sound.on.s; b.innerHTML = NOTE(off); b.setAttribute('aria-pressed', !off); }; show(); return b; };
  /* the last page of every game */
  function end(title, line, missed, game, ...more) {
    if (line) fx('done');
    begin(top(), h('div', { class: 'wg-end' }, h('h2', { tabIndex: -1 }, title), line ? h('p', {}, line) : null, ...more,
      missed.length ? h('section', {}, h('h3', {}, t.repeat), h('ul', { class: 'wg-list' }, ...unique(missed).map(x => h('li', {}, speaker(x.w), h('div', {}, word(x), h('span', {}, x.m)))))) : null,
      h('div', { class: 'wg-row' }, btn(t.again, () => play(game)), missed.length && o.cards ? h('a', { class: 'wg-btn two', href: o.cards(id) }, t.cards) : null, btn(t.back, menu, 1))));
    root.querySelector('h2').focus({ preventScroll: true }); if (root.getBoundingClientRect().top < 0) root.scrollIntoView();
  }

  /* ---------- the road ---------- */
  async function road(ws, all) {
    const N = 5, bag = deal(ws, 14), hears = o.voice(), lines = shuffle((await o.lines(id)).filter(l => l.p.length > 2 && l.p.length < 10)).slice(0, 2), verse = await o.verse(id);
    const plan = [['bog', bag.slice(0, N)], ['hill', bag.slice(N, N * 2)], ['lions', bag.slice(N * 2)], ...(lines.length ? [['house', lines]] : [])];
    const count = plan.reduce((n, p) => n + p[1].length, 0), missed = []; let first = 0;
    const name = h('b', {}), dotsBox = h('span', { class: 'wg-dots', 'aria-hidden': 'true' }), task = h('p', { class: 'wg-task' }), ask = h('div', { class: 'wg-ask' }), msg = h('p', { class: 'wg-msg', role: 'status' });
    const back = h('canvas', { 'aria-hidden': 'true' }), man = h('canvas', { class: 'wg-man', 'aria-hidden': 'true' }), rock = h('i', { class: 'wg-rock' }), field = h('div', { class: 'wg-field' }), scene = h('div', { class: 'wg-scene' }, back, field, rock, man);
    const me = begin(top(h('span', { class: 'wg-stage' }, name, dotsBox)), h('div', { class: 'wg-road' }, task, ask, scene, msg)), ok = () => me === live;
    const l = look(); let pos = [0, 0], W, H, stage, at = 0, steps = 1;
    const step = (n = 0, up = false) => traveller(man, zh, l.ink, l.red, l.paper, n, up);
    const put = (x, y) => { pos = [x, y]; man.style.transform = `translate(${x}px,${y}px)`; };
    const home = () => stage === 'house' ? [W * .06, H * .75 - 74] : stage === 'lions' ? [W * .02, H * .86 - 88] : [Math.min(26, W * .03), H * .72 - 88];
    const slide = () => { const p = Math.min(1, at / steps), x = -(back.clientWidth - W) * p; back.style.transform = `translate(${x}px,0)`; };
    const size = () => { W = scene.clientWidth; H = scene.clientHeight; paint(back, stage === 'house' ? W : W * 1.8, H, stage, false, 11); slide(); put(...home()); const r = home(); rock.style.transform = `translate(${r[0] - 8}px,${r[1] + 82}px)`; };
    /* hop or walk from here to there; legs are drawn while he moves */
    const move = (x, y, ms, jump) => new Promise(done => {
      const [x0, y0] = pos, t0 = performance.now(); if (calm.matches) { put(x, y); return done(); }
      const f = now => { const k = Math.min(1, (now - t0) / ms); put(x0 + (x - x0) * k, y0 + (y - y0) * k - (jump ? Math.sin(k * Math.PI) * jump : 0)); step(jump ? 0 : k * ms / 70, !!jump); if (k < 1 && ok()) requestAnimationFrame(f); else { step(); done(); } }; requestAnimationFrame(f);
    });
    let rw = 0; const ro = new ResizeObserver(() => { if (stage && scene.clientWidth !== rw) { rw = scene.clientWidth; size(); } }); ro.observe(scene); timers.push(() => ro.disconnect());
    const tick = k => dotsBox.replaceChildren(...plan.map((p, i) => h('i', { class: i < k ? 'on' : i === k ? 'now' : '' })));

    /* one question: opts = [[content, isRight, language]] */
    const leap = (opts, x, sayAfter) => new Promise(done => {
      const two = stage === 'lions', B = opts.map(([c, good], i) => { const b = h('button', { type: 'button', class: 'wg-stone', style: `--i:${i}` }, ...[].concat(c)); b.good = good; return b; });
      field.className = 'wg-field wg-' + stage; field.replaceChildren(...(two ? [beast(1), beast(-1)] : []), ...B); let clean = true, busy = false;
      const pick = async b => {
        if (busy || !ok()) return; busy = true; const r = b.getBoundingClientRect(), s = scene.getBoundingClientRect(), tx = r.left - s.left + (two ? r.width / 2 - 36 : Math.min(22, r.width * .1)), ty = r.top - s.top - 84;
        if (b.good) {
          fx('right'); fx('jump'); B.forEach(y => { y.disabled = true; if (y !== b) y.classList.add('gone'); }); b.classList.add('ok'); msg.textContent = t.right; msg.className = 'wg-msg ok'; if (sayAfter) say(x.w);
          await move(tx, Math.max(-8, ty), two ? 420 : 460, 46); if (!ok()) return; await wait(sayAfter ? 650 : 420); if (!ok()) return;
          at++; slide(); b.classList.add('gone'); const [hx, hy] = home(); rock.classList.add('on'); await move(hx, hy, 420, 0); if (ok()) done(clean);
        } else {
          b.disabled = true; clean = false; b.classList.add('bad'); const [hx, hy] = pos;
          if (two) { fx('roar'); field.classList.add('roar'); await move(hx + 26, hy, 160, 0); await move(hx, hy, 300, 0); field.classList.remove('roar'); }
          else { fx('jump'); await move(tx, Math.max(-8, ty), 420, 40); if (!ok()) return; fx(stage === 'bog' ? 'splash' : 'wrong'); b.classList.add('sink'); await move(tx, Math.max(-8, ty) + 44, 260, 0); await move(hx, hy, 420, 30); }
          if (!ok()) return; B.find(y => y.good).classList.add('show'); msg.className = 'wg-msg no'; msg.textContent = two ? `${t.lionNo} ${x.w}: ${brief(x.m)}.` : t.tapRight; busy = false; B.find(y => y.good).focus({ preventScroll: true });
        }
      };
      B.forEach(b => b.onclick = () => pick(b)); keys = e => { const b = B[+e.key - 1]; if (b && !b.disabled) pick(b); };
    });
    const beast = dir => { const cv = h('canvas', { class: 'wg-lion ' + (dir > 0 ? 'r' : 'l'), 'aria-hidden': 'true' }), k = H / 330, A = artist(cv, 140 * k, 100 * k, zh, l.ink, l.red, 4); A.paper = l.paper; A.lion((dir > 0 ? 42 : 98) * k, 94 * k, k, dir); return cv; };

    for (let k = 0; k < plan.length; k++) {
      const [st, items] = plan[k]; stage = st; at = 0; steps = items.length; name.textContent = t[st]; tick(k); task.textContent = st === 'hill' && !hears ? t.hillR : t[st + 'T']; msg.textContent = ''; msg.className = 'wg-msg'; field.replaceChildren(); ask.replaceChildren(); scene.dataset.stage = st; rock.classList.remove('on'); rw = scene.clientWidth; step(); size(); await wait(350); if (!ok()) return;
      if (st === 'house') { for (const x of items) { const clean = await build(x); if (!ok()) return; if (clean) first++; at++; await move(W * (.06 + .5 * at / steps), pos[1], 700, 0); if (!ok()) return; await wait(300); } break; }
      const queue = items.map(x => [x, true]);
      while (queue.length) {
        const [x, fresh] = queue.shift(); let clean;
        if (st === 'bog') { ask.replaceChildren(h('b', {}, brief(x.m))); clean = await leap(shuffle([[word(x, 'span'), true], ...wrongs(x, all, 2).map(y => [word(y, 'span'), false])]), x, true); }
        else if (st === 'hill') { ask.replaceChildren(...(hears ? [speaker(x.w, 1)] : [word(x)])); if (hears) say(x.w); clean = await leap(shuffle([[brief(x.m), true], ...wrongs(x, all, 2).map(y => [brief(y.m), false])]), x, !hears); }
        else { const lie = Math.random() < .5 && wrongs(x, all, 1)[0]; ask.replaceChildren(word(x), h('span', {}, brief((lie || x).m))); clean = await leap([[t.yes, !lie], [t.no, !!lie]], x, true); }
        if (!ok()) return; if (fresh && clean) first++; if (!clean) { missed.push(x); if (fresh) { queue.push([x, false]); steps++; } }
        await wait(120); if (!ok()) return;
      }
    }
    if (lines.length) { fx('gate'); paint(back, W, H, 'house', true, 11); back.style.transform = ''; ask.replaceChildren(); task.textContent = t.arrived; msg.textContent = ''; await move(W * .72 - 36, H * .75 - 80, 800, 0); if (!ok()) return; man.classList.add('in'); await wait(900); if (!ok()) return; }
    const cv = h('canvas', { 'aria-hidden': 'true' });
    end(t.arrived, t.first(first, count), missed, road, cv, verse ? h('figure', { class: 'wg-verse' }, h('blockquote', { lang: LANG }, verse.a, ' ', speaker(verse.a)), h('figcaption', {}, verse.aRef), h('blockquote', {}, verse.b), h('figcaption', {}, verse.bRef)) : null);
    root.querySelector('.wg-end').prepend(cv); paint(cv, root.querySelector('.wg-end').clientWidth, 200, 'house', true, 11);

    /* put the words of a sentence in order: a word that can't come next stays where it is */
    function build(x) {
      return new Promise(done => {
        const ways = [x.p, ...(x.also || [])], got = [], line = h('div', { class: 'wg-line', lang: LANG }), bank = h('div', { class: 'wg-bank', lang: LANG }); let clean = true, wrong = 0;
        ask.replaceChildren(h('b', {}, x.m)); msg.textContent = ''; msg.className = 'wg-msg'; field.className = 'wg-field'; field.replaceChildren();
        let mix = shuffle(x.p); if (mix.join() === x.p.join()) mix = [...mix].reverse();
        for (const p of mix) bank.append(h('button', { type: 'button', onclick: async e => {
          const b = e.currentTarget, n = got.length; if (!ways.some(s => got.every((g, i) => s[i] === g) && s[n] === p)) { fx('wrong'); clean = false; wrong++; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); msg.className = 'wg-msg no'; msg.textContent = t.notNext; if (wrong > 1) { const w = ways.find(s => got.every((g, i) => s[i] === g)); [...bank.children].find(y => y.textContent === w[n])?.classList.add('show'); } return; }
          fx(bank.children.length > 1 ? 'tap' : 'right'); got.push(p); wrong = 0; line.append(h('span', {}, p)); b.remove(); [...bank.children].forEach(y => y.classList.remove('show')); msg.textContent = '';
          if (!bank.children.length) { msg.className = 'wg-msg ok'; msg.textContent = t.right; line.classList.add('ok'); line.replaceChildren(h('span', {}, x.full)); say(x.full); await wait(1500); if (ok()) { box.remove(); done(clean); } }
        } }, p));
        const box = h('div', { class: 'wg-build' }, line, bank); ask.after(box); keys = null;
      });
    }
  }

  /* ---------- pairs ---------- */
  async function pairs(ws, all) {
    const six = apart(ws, 6); if (six.length < 6) for (const y of shuffle(all)) { if (six.length === 6) break; if (!six.some(z => clash(z, y))) six.push(y); }
    let open = [], left = six.length, turns = 0, busy = false; const bad = new Map(), count = h('span', { class: 'wg-stage' }), msg = h('p', { class: 'wg-msg', role: 'status' });
    const cards = shuffle(six.flatMap(x => [[x, 0], [x, 1]])).map(([x, side], i) => {
      const face = side ? h('span', {}, brief(x.m)) : word(x, 'span'), b = h('button', { type: 'button', class: 'wg-card', 'aria-label': `${t.closed} ${i + 1}` }, h('i', {}), face);
      b.onclick = async () => {
        if (busy || open.includes(b) || b.done) return; fx('page'); b.classList.add('open'); b.removeAttribute('aria-label'); b.x = x; open.push(b); if (open.length === 2) open[0].x === x ? fx('right') : fx('wrong', .5); if (!side) say(x.w); if (open.length < 2) return;
        turns++; count.textContent = t.moves(turns); const [p, q] = open; if (p.x === q.x) { p.done = q.done = true; p.classList.add('ok'); q.classList.add('ok'); open = []; msg.textContent = `${x.w}: ${brief(x.m)}`; if (!--left) { await wait(1100); if (me === live) end(t.pairsDone, t.moves(turns), [...bad].filter(([, n]) => n > 2).map(([y]) => y), pairs); } return; }
        for (const y of [p, q]) bad.set(y.x, (bad.get(y.x) || 0) + 1); busy = true; await wait(1150); if (me !== live) return; for (const y of [p, q]) { y.classList.remove('open'); y.setAttribute('aria-label', t.closed); } open = []; busy = false;
      };
      return b;
    });
    const me = begin(top(count), h('p', { class: 'wg-task' }, t.pairsT), h('div', { class: 'wg-cards' }, ...cards), msg); count.textContent = t.moves(0);
  }

  /* ---------- words from the sky ---------- */
  async function rain(ws, all) {
    const queue = deal(ws, 12).map(x => [x, true]), missed = [], total = queue.length, count = h('span', { class: 'wg-stage' }), sky = h('div', { class: 'wg-sky' }), opts = h('div', { class: 'wg-opts' }), msg = h('p', { class: 'wg-msg', role: 'status' }), hears = o.voice();
    const me = begin(top(count), h('p', { class: 'wg-task' }, t.rainT), sky, opts, msg); let first = 0, n = 0;
    while (queue.length) {
      const [x, fresh] = queue.shift(); if (fresh) n++; count.textContent = t.of(n, total);
      const good = await new Promise(done => {
        const drop = h('div', { class: 'wg-drop', style: `left:${12 + Math.random() * 46}%` }, h('i', {}), word(x)), B = shuffle([[x, true], ...wrongs(x, all, 3).map(y => [y, false])]).map(([y, g]) => { const b = h('button', { type: 'button' }, brief(y.m)); b.good = g; return b; });
        sky.replaceChildren(drop); opts.replaceChildren(...B); msg.textContent = ''; msg.className = 'wg-msg'; if (hears) say(x.w); let over = false;
        const fall = drop.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${sky.clientHeight - drop.offsetHeight}px)` }], { duration: Math.max(6500, 12000 - n * 420), fill: 'forwards' }); if (calm.matches) fall.effect.updateTiming({ easing: 'steps(6)' });
        const fin = async b => { if (over || me !== live) return; over = true; keys = null; fall.pause(); const g = !!b?.good; fx(g ? 'right' : 'wrong'); B.forEach(y => { y.disabled = true; if (y.good) y.classList.add('ok'); }); if (b && !g) b.classList.add('bad'); drop.classList.add(g ? 'up' : 'down'); msg.className = 'wg-msg ' + (g ? 'ok' : 'no'); msg.textContent = g ? t.right : `${t.was}${x.w}: ${brief(x.m)}`; await wait(g ? 750 : 2100); if (me === live) done(g); };
        fall.onfinish = () => fin(); timers.push(() => fall.cancel()); B.forEach(b => b.onclick = () => fin(b)); keys = e => { const b = B[+e.key - 1]; if (b) fin(b); };
        const hide = () => { if (!over) document.hidden ? fall.pause() : fall.play(); }; document.addEventListener('visibilitychange', hide); timers.push(() => document.removeEventListener('visibilitychange', hide));
      });
      if (me !== live) return; if (good && fresh) first++; if (!good) { missed.push(x); if (fresh) queue.push([x, false]); }
    }
    end(t.rainDone, t.first(first, total), missed, rain);
  }

  /* ---------- spelling (English) ---------- */
  async function spell(ws, all) {
    const fit = x => /^[a-z’']{3,11}$/i.test(x.w); let own = ws.filter(fit); if (own.length < 4) own = all.filter(fit);
    const list = deal(own, Math.min(8, own.length)), missed = [], count = h('span', { class: 'wg-stage' }), hears = o.voice(); let first = 0;
    const box = h('div', { class: 'wg-spell' }), msg = h('p', { class: 'wg-msg', role: 'status' }), me = begin(top(count), h('p', { class: 'wg-task' }, hears ? t.spellT : t.spellR), box, msg);
    for (let n = 0; n < list.length; n++) {
      const x = list[n], W = [...x.w]; count.textContent = t.of(n + 1, list.length); msg.textContent = ''; msg.className = 'wg-msg';
      const clean = await new Promise(done => {
        let i = 0, slips = 0; const slots = W.map(() => h('span', {})), line = h('div', { class: 'wg-slots', lang: 'en', 'aria-label': t.spell }, ...slots); let mix = shuffle(W); if (mix.join('') === x.w) mix = [...W].reverse();
        const bank = h('div', { class: 'wg-letters', lang: 'en' }, ...mix.map(c => h('button', { type: 'button', onclick: e => tap(e.currentTarget) }, c)));
        const tap = async b => {
          if (i >= W.length || !b) return; if (b.textContent !== W[i]) { fx('wrong', .6); slips++; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
          fx(i === W.length - 1 ? 'right' : 'tap'); slots[i++].textContent = b.textContent; b.disabled = true; b.classList.remove('show'); if (i === W.length) { keys = null; line.classList.add('ok'); msg.className = 'wg-msg ok'; msg.textContent = `${x.w} /${x.r}/: ${x.m}`; say(x.w); await wait(1700); if (me === live) done(slips < 2); }
        };
        const free = c => [...bank.children].find(b => !b.disabled && b.textContent.toLowerCase() === c.toLowerCase()), hint = btn(t.hint, () => { slips += 2; const b = free(W[i]); if (b) b.classList.add('show'); }, 1);
        box.replaceChildren(h('p', { class: 'wg-ask' }, h('b', {}, x.m)), line, bank, h('div', { class: 'wg-row' }, hears ? speaker(x.w, 1) : null, hint)); if (hears) say(x.w);
        keys = e => { if (e.key.length !== 1 || !/[a-z’']/i.test(e.key)) return; const c = e.key === "'" ? '’' : e.key; tap(W[i] && W[i].toLowerCase() === c.toLowerCase() ? free(W[i]) : free(c)); };
      });
      if (me !== live) return; if (clean) first++; else missed.push(x);
    }
    end(t.spellDone, t.first(first, list.length), missed, spell);
  }

  /* ---------- tones (Chinese) ---------- */
  async function tones(ws, all) {
    const fit = a => a.map(x => [x, toneWord(x)]).filter(y => y[1]); let own = fit(ws); if (own.length < 4) own = fit(all);
    const queue = deal(own, Math.min(8, own.length)).map(y => [...y, true]), total = queue.length, missed = [], count = h('span', { class: 'wg-stage' }), box = h('div', { class: 'wg-tones' }), msg = h('p', { class: 'wg-msg', role: 'status' }), hears = o.voice();
    const me = begin(top(count), h('p', { class: 'wg-task' }, hears ? t.tonesT : t.tonesR), box, msg); let first = 0, n = 0;
    while (queue.length) {
      const [x, syl, fresh] = queue.shift(); if (fresh) n++; count.textContent = t.of(n, total); msg.textContent = ''; msg.className = 'wg-msg';
      const good = await new Promise(done => {
        const pick = syl.map(() => null), go = btn(t.check, () => check()); go.disabled = true;
        const rows = syl.map((s, i) => { const B = [1, 2, 3, 4, 0].map(k => { const b = h('button', { type: 'button', html: contour(k) + `<small>${t.tone[k]}</small>`, 'aria-pressed': 'false' }); b.onclick = () => { fx('tap'); pick[i] = k; B.forEach(y => y.setAttribute('aria-pressed', y === b)); go.disabled = pick.includes(null); }; b.k = k; return b; }); return h('div', { class: 'wg-syl', role: 'group', 'aria-label': `${t.syl} ${i + 1}: ${s.s}` }, h('b', { lang: 'zh-Latn' }, s.s), h('div', {}, ...B)); });
        const check = async () => { go.disabled = true; const g = pick.every((k, i) => k === syl[i].t); rows.forEach((r, i) => r.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.k === syl[i].t) b.classList.add('ok'); else if (b.k === pick[i]) b.classList.add('bad'); })); fx(g ? 'right' : 'wrong'); say(x.w); msg.className = 'wg-msg ' + (g ? 'ok' : 'no'); msg.textContent = `${g ? t.right : t.was.replace(': ', ':')} ${x.w} ${x.r}: ${x.m}`; go.replaceWith(btn(t.next, () => done(g))); root.querySelector('.wg-tones .wg-row .wg-btn:last-child').focus({ preventScroll: true }); };
        box.replaceChildren(h('div', { class: 'wg-ask' }, h('b', { lang: 'zh', class: 'wg-big' }, x.w), h('span', {}, brief(x.m))), ...rows, h('div', { class: 'wg-row' }, hears ? speaker(x.w, 1) : null, go)); if (hears) say(x.w);
      });
      if (me !== live) return; if (good && fresh) first++; if (!good) { missed.push(x); if (fresh) queue.push([x, syl, false]); }
    }
    end(t.tonesDone, t.first(first, total), missed, tones);
  }

  menu(); if (o.play) play({ road, pairs, rain, spell, tones }[o.play] || road);
  return { stop() { live = -1; clearTimeout(soon); timers.forEach(f => f()); timers = []; sound.music(null); document.removeEventListener('keydown', onKey); root.removeEventListener('pointerdown', sound.wake, true); root.removeEventListener('keydown', sound.wake, true); root.classList.remove('wg', 'wg-brush', 'wg-pen'); root.removeAttribute('translate'); }, menu };
};
window.WordGames.test = { syllables, toneWord, brief, clash, wrongs, SYL };
}
