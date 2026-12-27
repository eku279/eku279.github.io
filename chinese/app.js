// Chinese from zero: a static course. data/index.json has titles and words, data/a0.json … the lessons (built from lessons/*.txt).
const T = {
  uk: {
    name: 'Китайська з нуля', lead: 'Безкоштовні уроки: граматика, слова, ієрогліфи й культура. Усі рівні від A0 до C2: 150 уроків.',
    start: 'Почати з першого уроку', go: 'Продовжити', trace: 'Напиши 学 («вчитися») пальцем або мишкою', again: 'Показати ще раз',
    nav: { home: 'Уроки', words: 'Слова', mistakes: 'Помилки', games: 'Ігри', characters: 'Ієрогліфи', review: 'Повторення', plan: 'План', about: 'Про курс' },
    a0: 'Звуки, тони, перші ієрогліфи й речення', a1: 'Усі 300 слів і основна граматика HSK 1', a2: 'Ще 700 слів і граматика HSK 2 і 3', b1: 'Ще 1000 слів і граматика HSK 4', b2: 'Ще 1600 слів і граматика HSK 5', c1: 'Ще 1800 слів і граматика HSK 6', c2: 'Понад 900 найважливіших слів HSK 7–9, стиль, література й переклад', lessons: 'уроків', done: 'пройдено', test: 'Перевірка рівня',
    draft: 'Тексти написав ШІ (Claude), і їх ще не перевіряв носій китайської мови. Знайдеш помилку — напиши @edi2730 в Instagram.',
    dlg: 'Діалог', words: 'Слова', gram: 'Граматика', mis: 'Типові помилки', misNo: 'Неправильно', misYes: 'Правильно', misAll: 'Усі помилки рівня', misTry: 'Перевір себе', misLead: 'Помилки, яких часто припускаються ті, хто говорить українською або англійською. Обери рівень, прочитай і перевір себе. Деякі речення з позначкою ✗ можливі, але означають інше: про це сказано в поясненні.', pick: 'Як правильно?', chars: 'Ієрогліфи', cult: 'Китай і китайці', say: 'Прислів’я', verse: 'Вірш із Біблії', prac: 'Вправи', playL: 'Пограти зі словами уроку', gAll: 'усі слова', gLesson: 'урок',
    py: 'Піньїнь', tr: 'Переклад', all: 'Слухати все', slow: 'Повільно', tap: 'Торкнися слова, щоб побачити переклад.', extra: 'поза списком HSK', rest: 'C2 · слова поза уроками', showMore: 'Показати ще', addC2: 'Додати слова HSK 7–9 поза уроками', dropC2: 'Прибрати слова HSK 7–9 поза уроками',
    show: 'Порядок рисок', write: 'Написати', lit: 'Дослівно', next: 'Далі', prev: 'Назад', finish: 'Урок пройдено', finished: 'Пройдено ✓',
    listen: 'Послухай і вибери', mean: 'Що це означає?', find: 'Вибери китайською', fill: 'Встав слово', order: 'Склади речення', check: 'Перевірити', clear: 'Очистити',
    right: 'Правильно!', wrong: 'Правильна відповідь: ', score: 'Результат', more: 'Нові запитання', search: 'Слово, піньїнь або переклад', every: 'Усі уроки', found: 'слів',
    chLead: 'Ієрогліфи зі слів кожного рівня. Натисни на ієрогліф, щоб побачити порядок рисок і написати його.', inw: 'У словах', close: 'Закрити', well: 'Чудово написано!',
    rev: 'Картки', revLead: 'Картки беруться з пройдених уроків. Що краще знаєш слово, то рідше воно повертається.', none: 'На сьогодні все. Пройди новий урок або повернися завтра.', noless: 'Познач хоча б один урок як пройдений, і тут з’являться його слова.', flip: 'Показати відповідь', know: 'Знаю', dont: 'Ще ні', left: 'Залишилося',
    lvQ: 'Який у мене рівень?', lvT: 'З якого рівня почати?', lvLead: 'Дай відповідь на кілька запитань. Вони стають легшими або важчими залежно від твоїх відповідей. Зазвичай їх 10–20, це приблизно 5 хвилин.', lvZh: 'Речення написано ієрогліфами, без піньїню. Якщо розмовляєш китайською, але ще не читаєш ієрогліфів, починай з A0 або A1.',
    lvAsk: 'Що ти вже вмієш китайською?', lvOpt: ['Поки нічого, починаю з нуля', 'Знаю піньїнь і кілька слів', 'Можу прочитати прості речення про себе й свій день', 'Спілкуюся й читаю на повсякденні теми, хоч і з помилками', 'Вільно розмовляю й читаю статті'],
    lvN: 'Запитання', lvIdk: 'Не знаю', lvGo: 'Почати рівень', lvRes: 'Починай з рівня', lvAll: 'Тобі вдалися завдання всіх рівнів, навіть C2. Подивись уроки C2 й вибирай те, що цікаво.', lvWhy: (a, b) => `Завдання рівня ${a} тобі вдалися, а на ${b} вже є чого навчитися.`,
    lvNote: 'Це приблизна оцінка: запитання перевіряють граматику, слова й читання, а не вимову, слухання чи розмову.', lvUp: 'Якщо перші уроки будуть залегкі, перейди на', lvDown: 'Якщо перші уроки будуть заважкі, повернися на', lvMine: (r, n) => `Мої відповіді: правильно ${r} з ${n}`, lvYou: 'Твоя відповідь', lvAgain: 'Пройти ще раз', lvStill: 'Усе-таки відповісти на запитання',
    plan: 'Від A0 до C2', planLead: 'Кожен рівень має 20–24 уроки (A0 має 10). Проходити можна всі. На рівні C2 уроки подають понад 900 найважливіших слів, а решту переліку HSK 7–9 шукай у розділі «Слова» й учи картками.', ready: 'готово', soon: 'у плані', cum: 'слів загалом', gp: 'граматичних тем у переліку HSK',
    map: 'Відповідність між HSK і CEFR приблизна: її вибрали для цього курсу, офіційної таблиці тут немає.',
    novoice: 'На цьому пристрої не знайдено китайського голосу. Додай китайську (спрощену) в налаштуваннях озвучення тексту.', pass: 'Рівень пройдено! Можна йти далі.', fail: 'Повтори слова й спробуй ще раз. Для переходу далі потрібно 80%.',
    testLead: 'Двадцять запитань зі слів і граматики рівня. 80% — добрий знак, що можна йти далі.', noStrokes: 'Ієрогліф не завантажився. Натисни кнопку під ним, щоб спробувати ще раз.', load: 'Завантаження…', err: 'Не вдалося завантажити уроки. Онови сторінку.', saveNote: 'Поступ зберігається лише в цьому браузері.',
  },
  en: {
    name: 'Chinese from zero', lead: 'Free lessons in grammar, words, characters and culture. All levels from A0 to C2: 150 lessons.',
    start: 'Start with lesson one', go: 'Continue', trace: 'Write 学 ("to learn") with your finger or mouse', again: 'Show it again',
    nav: { home: 'Lessons', words: 'Words', mistakes: 'Mistakes', games: 'Games', characters: 'Characters', review: 'Review', plan: 'Plan', about: 'About' },
    a0: 'Sounds, tones, first characters and sentences', a1: 'All 300 words and the core grammar of HSK 1', a2: '700 more words and the grammar of HSK 2 and 3', b1: '1,000 more words and the grammar of HSK 4', b2: '1,600 more words and the grammar of HSK 5', c1: '1,800 more words and the grammar of HSK 6', c2: 'Over 900 key words of HSK 7–9, style, literature and translation', lessons: 'lessons', done: 'done', test: 'Level check',
    draft: 'The texts were written by AI (Claude), and no native speaker of Chinese has checked them yet. If you find a mistake, write to @edi2730 on Instagram.',
    dlg: 'Dialogue', words: 'Words', gram: 'Grammar', mis: 'Common mistakes', misNo: 'Wrong', misYes: 'Right', misAll: 'All mistakes for level', misTry: 'Test yourself', misLead: 'Mistakes that speakers of Ukrainian and English often make. Choose a level, read, then test yourself. Some sentences marked ✗ are possible but mean something else; the explanation tells you.', pick: 'Which one is right?', chars: 'Characters', cult: 'China and its people', say: 'Saying', verse: 'Bible verse', prac: 'Practice', playL: 'Play with the words of this lesson', gAll: 'all words', gLesson: 'lesson',
    py: 'Pinyin', tr: 'Translation', all: 'Play all', slow: 'Slow', tap: 'Tap a word to see what it means.', extra: 'not on the HSK list', rest: 'C2 · words outside the lessons', showMore: 'Show more', addC2: 'Add the HSK 7–9 words outside the lessons', dropC2: 'Remove the HSK 7–9 words outside the lessons',
    show: 'Stroke order', write: 'Write it', lit: 'Literally', next: 'Next', prev: 'Back', finish: 'Mark lesson as done', finished: 'Done ✓',
    listen: 'Listen and choose', mean: 'What does it mean?', find: 'Choose the Chinese', fill: 'Fill in the word', order: 'Build the sentence', check: 'Check', clear: 'Clear',
    right: 'Correct!', wrong: 'Correct answer: ', score: 'Score', more: 'New questions', search: 'Word, pinyin or meaning', every: 'All lessons', found: 'words',
    chLead: 'The characters in the words of each level. Tap a character to see its stroke order and write it.', inw: 'In words', close: 'Close', well: 'Well written!',
    rev: 'Flashcards', revLead: 'Cards come from the lessons you have marked as done. The better you know a word, the less often it returns.', none: 'That is all for today. Do a new lesson or come back tomorrow.', noless: 'Mark at least one lesson as done and its words will appear here.', flip: 'Show the answer', know: 'I know it', dont: 'Not yet', left: 'Left',
    lvQ: 'What is my level?', lvT: 'Which level should I start with?', lvLead: 'Answer a few questions. They get easier or harder depending on your answers. Most people get 10 to 20 questions, about 5 minutes.', lvZh: 'The sentences are in characters, without pinyin. If you speak Chinese but do not read characters yet, start with A0 or A1.',
    lvAsk: 'What can you already do in Chinese?', lvOpt: ['Nothing yet, I am starting from zero', 'I know pinyin and a few words', 'I can read simple sentences about myself and my day', 'I can talk and read about everyday topics, with some mistakes', 'I speak fluently and read articles'],
    lvN: 'Question', lvIdk: 'I don’t know', lvGo: 'Start level', lvRes: 'Start with level', lvAll: 'You passed every level, even C2. Look through the C2 lessons and pick what interests you.', lvWhy: (a, b) => `You passed the ${a} questions, and ${b} has new things for you to learn.`,
    lvNote: 'This is a rough estimate. The questions check grammar, words and reading, not pronunciation, listening or conversation.', lvUp: 'If the first lessons are too easy, move to', lvDown: 'If the first lessons are too hard, go back to', lvMine: (r, n) => `My answers: ${r} of ${n} correct`, lvYou: 'Your answer', lvAgain: 'Take it again', lvStill: 'Answer the questions anyway',
    plan: 'From A0 to C2', planLead: 'Each level has 20 to 24 lessons (A0 has 10). All of them are ready to study. At C2 the lessons teach over 900 key words; the rest of the HSK 7–9 list is under Words and in the flashcards.', ready: 'ready', soon: 'planned', cum: 'words in total', gp: 'grammar points on the HSK list',
    map: 'The match between HSK and CEFR is approximate. It was chosen for this course and is not an official table.',
    novoice: 'No Chinese voice was found on this device. Add Chinese (Simplified) in the text-to-speech settings.', pass: 'Level passed! You can move on.', fail: 'Review the words and try again. You need 80% to move on.',
    testLead: 'Twenty questions on the words and grammar of the level. A score of 80% is a good sign that you can move on.', noStrokes: 'The character didn’t load. Press the button under it to try again.', load: 'Loading…', err: 'The lessons could not be loaded. Please refresh the page.', saveNote: 'Your progress is saved only in this browser.',
  },
};
const LV = [['A0', 'HSK 1', 0], ['A1', 'HSK 1', 300], ['A2', 'HSK 2–3', 1000], ['B1', 'HSK 4', 2000], ['B2', 'HSK 5', 3600], ['C1', 'HSK 6', 5400], ['C2', 'HSK 7–9', 11000]];
const KEY = 'chinese-course';
let S = { lang: 'uk', py: 1, tr: 1, done: {}, srs: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
try { const s = new URLSearchParams(location.search).get('l') || localStorage.getItem('site-lang'); if (s) S.lang = s === 'uk' ? 'uk' : 'en'; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
let L = [], PLAN = [], STROKES = {}, D = {}, CH = [], WL = [];
let MORE; // the HSK 7–9 words that no lesson uses, loaded when a page needs them
const more = () => MORE = MORE || fetch('data/c2-more.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(a => a.map(w => [...w, 'c2-more'])).catch(e => { MORE = null; throw e; });
const BODY = {}; // lesson bodies by level
async function load(v) { if (!BODY[v]) { const r = await fetch(`data/${v.toLowerCase()}.json`); if (!r.ok) throw 0; BODY[v] = await r.json(); for (const l of L) if (l.lv === v) Object.assign(l, BODY[v][l.id]); } }
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const t = () => T[S.lang], ix = () => (S.lang === 'uk' ? 0 : 1);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Sound: the device's own Chinese voice */
const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
let slow = false;
const voices = () => (self.speechSynthesis ? speechSynthesis.getVoices() : []);
// natural voices first; Apple's Eddy, Flo and the like only if there is nothing else
const rank = v => (/Eddy|Flo\b|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley/i.test(v.name) ? 9 : /premium|enhanced|natural|siri/i.test(v.name) ? 0 : /ting-?ting|li-?li|xiaoxiao|yunxi/i.test(v.name) ? 1 : /google/i.test(v.name) ? 2 : 3) + (/CN|Hans/i.test(v.lang) ? 0 : 0.5);
const voice = () => voices().filter(x => /^(zh|cmn)/i.test(x.lang) && !/HK|TW|MO|yue/i.test(x.lang)).sort((a, b) => rank(a) - rank(b))[0];
let told = false;
function speak(list) {
  if (!self.speechSynthesis) return;
  speechSynthesis.cancel();
  if (!voice() && voices().length && !told) { told = true; toast(t().novoice); }
  for (const s of [].concat(list)) {
    const u = new SpeechSynthesisUtterance(s.replace(/[—“”]/g, ' ')); u.lang = 'zh-CN'; u.rate = slow ? 0.55 : 0.85;
    const v = voice(); if (v) u.voice = v; speechSynthesis.speak(u);
  }
}
if (self.speechSynthesis) speechSynthesis.getVoices();
const say = z => `<button class="say" data-say="${esc(z)}" aria-label="▶ ${esc(z)}">${ICON}</button>`;

/* Text helpers */
const plain = tk => tk.map(x => x[0]).join('');
const pin = tk => tk.map(x => x[1]).filter(Boolean).join(' ');
// <wbr> before each word, so that a line breaks between words and never inside one
// an opening quote or bracket stays with the word after it
const zh = tk => `<span lang="zh">` + tk.map(([z, p], i) => p ? `${i && /[“‘《（]$/.test(tk[i - 1][0]) ? '' : '<wbr>'}<ruby class="t" data-w="${esc(z)}" data-p="${esc(p)}">${esc(z)}<rt>${esc(p)}</rt></ruby>` : esc(z).replace(/([“‘《（]+)$/, '<wbr>$1')).join('') + '</span>';
const rich = s => esc(s).replace(/\{([^|{}]+)\|([^}]*)\}/g, (m, z, p) => p ? `<ruby lang="zh">${z}<rt>${p}</rt></ruby>` : `<span lang="zh">${z}</span>`);
function pop(el) {
  const w = el.dataset.w, i = ix(), P = $('#pop'), p0 = el.dataset.p, cur = lessonOf(location.hash.slice(1));
  // the meaning taught in this lesson, then the same reading, then any
  const g = (cur && cur.w.find(x => x[0] === w && x[1] === p0)) || WL.find(x => x[0] === w && x[1] === p0) || D[w];
  // compound numbers, weekdays and plurals are glossed part by part
  const parts = g ? [[w, el.dataset.p, g[2 + i]]] : split(w).map(x => [x, D[x] ? D[x][1] : '', D[x] ? D[x][2 + i] : '']);
  P.innerHTML = parts.map(([z, p, m]) => `<div><b lang="zh">${esc(z)}</b> ${esc(p || el.dataset.p)}<br>${esc(m || '')}</div>`).join('');
  P.style.display = 'block'; const r = el.getBoundingClientRect();
  P.style.left = Math.max(8, Math.min(innerWidth - P.offsetWidth - 8, r.left)) + 'px';
  P.style.top = (r.bottom + P.offsetHeight + 12 < innerHeight ? r.bottom + 6 : r.top - P.offsetHeight - 6) + 'px';
  speak(w);
}
function split(w) { const o = []; let i = 0; while (i < w.length) { let n = w.length - i; while (n > 1 && !D[w.slice(i, i + n)]) n--; o.push(w.slice(i, i + n)); i += n; } return o; }
let toastT; function toast(s) { const P = $('#pop'); P.textContent = s; P.style.cssText = 'display:block;left:16px;bottom:16px;top:auto'; clearTimeout(toastT); toastT = setTimeout(() => { P.style.cssText = ''; }, 5000); }

/* Characters */
const SF = {};
// One file for each level. A file that didn't arrive is asked for again the next time, not remembered as broken.
const grab = g => SF[g] ||= fetch(`data/strokes-${g}.json`).then(r => { if (!r.ok) throw Error(g); return r.json(); }).then(j => Object.assign(STROKES, j)).catch(e => { delete SF[g]; throw e; });
async function writer(el, c, auto, g = (CP[c] || ['', 'a1'])[1], then) {
  el._try = () => writer(el, c, auto, g, then);
  try { if (!STROKES[c]) { el.textContent = t().load; await grab(g); } } catch (e) { el.textContent = t().noStrokes; return null; } if (!STROKES[c] || !self.HanziWriter || !el.isConnected) return null;
  el.innerHTML = ''; const n = el.clientWidth;
  const w = HanziWriter.create(el, c, { width: n, height: n, padding: n * 0.06, strokeColor: '#1b1413', outlineColor: '#f3c9c2', radicalColor: '#c4231a', drawingColor: '#1b1413', drawingWidth: Math.max(6, n / 18), highlightColor: '#c4231a', strokeAnimationSpeed: 1.1, delayBetweenStrokes: 160, charDataLoader: (ch, cb) => cb(STROKES[ch]) });
  if (auto && !matchMedia('(prefers-reduced-motion:reduce)').matches) w.animateCharacter();
  el._w = w; then?.(w); return w;
}
async function charDialog(c) {
  const d = $('#dlg'), py = charPy(c), i = ix(); let ws = WL.filter(w => w[0].includes(c)).slice(0, 8);
  if (ws.length < 8) try { ws = [...ws, ...(await more()).filter(w => w[0].includes(c))].slice(0, 8); } catch (e) {}
  d.innerHTML = `<div class="grid" id="dg"></div><h2 style="text-align:center;margin:0"><span lang="zh">${c}</span> ${esc(py)} ${say(c)}</h2>
  <div class="row" style="justify-content:center"><button class="btn two" data-anim="dg">${t().show}</button><button class="btn" data-quiz="dg">${t().write}</button></div><p id="dgm" class="fb y" role="status" style="text-align:center"></p>
  <p style="margin-top:12px"><b>${t().inw}</b></p>${ws.map(w => `<div><span lang="zh">${w[0]}</span> ${esc(w[1])}: ${esc(w[2 + i])}</div>`).join('')}
  <form method="dialog" style="margin-top:16px"><button class="btn two">${t().close}</button></form>`;
  d.showModal(); writer($('#dg'), c, true);
}
const charPy = c => (CP[c] || [''])[0];
let CP = {};

/* Questions */
const pool = ws => { const seen = new Set(); return ws.filter(w => w[4] && !seen.has(w[0]) && seen.add(w[0])); };
function wordQ(ws, n, all) {
  const i = ix(); ws = pool(ws); all = pool(all);
  return shuffle(ws).slice(0, n).map((w, k) => {
    const kind = ['mean', 'find', 'listen'][k % 3];
    // never offer a wrong option that sounds the same or shares a meaning
    const mean = x => x[2 + i].split(/[;,(]/).map(s => s.trim()).filter(Boolean);
    const others = shuffle(all.filter(x => x[0] !== w[0] && x[1].toLowerCase() !== w[1].toLowerCase() && !mean(x).some(m => mean(w).includes(m)))).filter((x, j, a) => a.findIndex(y => y[2 + i] === x[2 + i]) === j).slice(0, 3);
    const o = shuffle([w, ...others]);
    if (kind === 'mean') return { k: kind, h: `<div class="zh">${zh([[w[0], w[1]]])} ${say(w[0])}</div>`, o: o.map(x => [x[2 + i], x === w]), a: w[2 + i] };
    return { k: kind, h: kind === 'find' ? `<div style="font-size:21px;font-weight:600">${esc(w[2 + i])}</div>` : `<button class="btn two" data-say="${w[0]}">${ICON.replace('<svg', '<svg width="22"')} ${t().listen}</button>`, o: o.map(x => [x[0], x === w, 1]), a: `${w[0]} ${w[1]}: ${w[2 + i]}`, s: w[0] };
  });
}
const fillQ = f => ({ k: 'fill', h: `<div class="zh" lang="zh">${esc(f.q[ix()])}</div>`, o: shuffle([[f.a, true, 1], ...f.w.map(x => [x, false, 1])]), a: f.a, tr: f.t[ix()], s: /[A-Za-zА-яІіЇїЄє=]/.test(f.q[1]) ? f.a : f.q[1].replace('___', f.a) });
const ordQ = o => ({ k: 'order', parts: o[0].filter(x => !/^[，。？！：；]$/.test(x)), full: o[0].join(''), also: o[4] || [], h: `<div style="font-size:19px;font-weight:600">${esc(o[1 + ix()])}</div>`, py: o[3] });
// common mistakes: the wrong and the right version, what it means and why
const misX = m => { const i = ix(); return m.y[i].some(x => x[1]) ? m.x[i].replace(/\s/g, '') : m.x[i]; };
const misRow = m => { const i = ix(), r = plain(m.y[i]), py = m.y[i].some(x => x[1]); return `<div class="mis"><p class="x"><b role="img" aria-label="${t().misNo}">✗</b><span lang="zh">${esc(misX(m))}</span></p><div class="v"><b role="img" aria-label="${t().misYes}">✓</b><div class="zh">${py ? zh(m.y[i]) : `<span lang="zh">${esc(r)}</span>`}</div>${py ? say(r) : ''}</div><p class="tr">${esc(m.t[i])}</p><p class="why">${rich(m.w[i])}</p></div>`; };
const misQ = m => { const i = ix(), r = plain(m.y[i]); return { k: 'pick', h: `<div style="font-size:19px;font-weight:600">${esc(m.t[i])}</div>`, o: shuffle([[r, true, 1], [misX(m), false, 1]]), a: r, tr: m.w[i].replace(/\{([^|{}]+)\|[^}]*\}/g, '$1'), s: m.y[i].some(x => x[1]) ? r : '' }; };
function quiz(el, qs, onEnd) {
  let good = 0, n = 0;
  el.innerHTML = qs.map((q, j) => `<div class="q" data-j="${j}"><div class="tr" style="display:block">${t()[q.k]}</div>${q.h}${q.k === 'order' ? `<div class="slot"></div><div class="opts">${shuffle(q.parts.map((p, k) => [p, k])).map(([p, k]) => `<button lang="zh" data-k="${k}">${esc(p)}</button>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn" data-ck>${t().check}</button><button class="btn two" data-cl>${t().clear}</button></div>` : `<div class="opts">${q.o.map(([x, r, z], k) => `<button data-k="${k}"${z ? ' lang="zh"' : ''}>${esc(x)}</button>`).join('')}</div>`}<p class="fb" role="status"></p></div>`).join('') + '<p class="fb" role="status" id="sc"></p>';
  if (window.Sounds) { const b = Sounds.button(); b.style.marginBottom = '14px'; el.prepend(b); }
  const end = (box, q, ok) => {
    n++; good += ok; const f = $('.fb', box); f.className = 'fb ' + (ok ? 'y' : 'n');
    const ans = q.k === 'order' ? q.full + ' ' + q.py : q.a;
    f.textContent = (ok ? t().right : t().wrong + ans) + (q.tr ? (ok || /[。！？]$/.test(ans) ? ' ' : '. ') + q.tr : q.k === 'order' && ok ? ' ' + q.py : q.k === 'listen' && ok ? ' ' + q.a : '');
    // the word waits until the chime is over; without a chime it comes at once
    const w = q.k === 'order' ? q.full : q.s, rings = window.Sounds?.play(ok ? 'right' : 'wrong') || 0; clearTimeout(quiz.soon);
    if (w) rings ? quiz.soon = setTimeout(() => { if (el.isConnected) speak(w); }, rings) : speak(w);
    if (n === qs.length) { const s = $('#sc', el); s.textContent = `${t().score}: ${good} / ${n}`; onEnd && onEnd(good, n, s); }
  };
  el.onclick = e => {
    const b = e.target.closest('button'), box = e.target.closest('.q'); if (!b || !box || b.dataset.say !== undefined) return; const q = qs[box.dataset.j];
    if (q.k !== 'order') { const o = q.o[b.dataset.k]; if (!o) return; $$('.opts button', box).forEach((x, k) => { x.disabled = true; if (q.o[k][1]) x.classList.add('good'); }); if (!o[1]) b.classList.add('bad'); return end(box, q, o[1]); }
    const slot = $('.slot', box), op = $('.opts', box);
    if ('cl' in b.dataset) $$('button', slot).forEach(x => op.append(x));
    else if ('ck' in b.dataset) { const got = $$('button', slot).map(x => x.textContent).join(''); if (!got) return; $$('button', box).forEach(x => { x.disabled = true; }); const w = q.also.find(x => x[0].join('') === got); if (w) { q.full = got + q.full.slice(-1); q.py = w[1]; } end(box, q, !!w || got === q.parts.join('')); }
    else (b.parentNode === slot ? op : slot).append(b);
  };
}

/* Pages */
const lessonOf = id => L.find(l => l.id === id);
const levels = () => [...new Set(L.map(l => l.lv))];
const nDone = lv => L.filter(l => l.lv === lv && S.done[l.id]).length;
const li = l => `<li><a href="#${l.id}"><span class="n">${+l.id.slice(3)}</span><span><b lang="zh">${esc(l.zh)}</b><small>${esc(l[S.lang])}</small></span><span class="ok">${S.done[l.id] ? '✓' : ''}</span></a></li>`;
const P = {
  home() {
    // after the placement questions, go on from the level they suggested
    const from = S.place ? L.findIndex(l => l.lv === S.place) : 0, nx = L.slice(Math.max(0, from)).find(l => !S.done[l.id]) || L.find(l => !S.done[l.id]) || L[0], any = Object.keys(S.done).length, fresh = S.place && nx.id === S.place.toLowerCase() + '-01';
    app.innerHTML = `<section class="hero"><div class="in"><div><h1>${t().name}</h1><p>${t().lead}</p><div class="row"><a class="btn" href="#${nx.id}">${fresh ? t().lvGo + ' ' + S.place : any ? t().go + ': ' + esc(nx[S.lang]) : t().start}</a><a class="btn two" href="#level">${t().lvQ}</a><a class="btn two" href="#plan">${t().nav.plan}</a></div></div>
      <figure><div class="grid" id="hero"></div><figcaption>${t().trace}<br><button class="lnk" style="color:#fff" data-anim="hero">${t().again}</button></figcaption></figure></div></section>
      ${levels().map(v => `<div class="in"><div class="lv"><b>${v}</b><span>${t()[v.toLowerCase()]} · ${t().done} ${nDone(v)} / ${L.filter(l => l.lv === v).length}</span></div><ul class="list">${L.filter(l => l.lv === v).map(li).join('')}</ul><p style="margin-top:18px"><a class="btn two" href="#test-${v.toLowerCase()}">${t().test} ${v}</a></p></div>`).join('')}
      <div class="in"><div class="note"><p>${t().draft}</p></div></div>`;
    // 学 has a small file of its own, so that the first page doesn't load a whole level
    writer($('#hero'), '学', false, 'hero', w => { const q = () => w.quiz({ showHintAfterMisses: 2 }); if (matchMedia('(prefers-reduced-motion:reduce)').matches) q(); else w.animateCharacter({ onComplete: q }); });
  },
  async lesson(l) {
    await load(l.lv); if (location.hash.slice(1) !== l.id) return;
    const i = ix(), k = L.indexOf(l), pv = L[k - 1], nx = L[k + 1];
    app.innerHTML = `<div class="in"><p class="tr" style="display:block">${l.lv} · ${+l.id.slice(3)}</p><h1 class="zh" style="font-size:clamp(34px,7vw,56px)">${zh(l.zt)} ${say(l.zh)}</h1><p style="font-size:21px;font-weight:600;margin:0">${esc(l[S.lang])}</p><p>${esc(l.g[i])}</p>
      <div class="tools"><button data-tg="py" aria-pressed="${!!S.py}">${t().py}</button><button data-tg="tr" aria-pressed="${!!S.tr}">${t().tr}</button><button data-tg="slow" aria-pressed="${slow}">${t().slow}</button></div></div>
      <section class="soft"><div class="in"><h2>${t().dlg}</h2><p class="tr" style="display:block">${t().tap}</p>${l.d.map(d => `<div class="line">${say(plain(d[1]))}<div><span class="who" lang="zh">${esc(d[0])}</span><div class="zh">${zh(d[1])}</div><p class="tr">${esc(d[2 + i])}</p></div></div>`).join('')}<button class="btn" id="all">${t().all}</button></div></section>
      <div class="in"><h2>${t().words}</h2><div class="words">${l.w.map(w => word(w)).join('')}</div><p style="margin:18px 0 0"><a class="btn two" href="#games-${l.id}">${t().playL}</a></p></div>
      <div class="in"><h2>${t().gram}</h2>${l.r.map(r => `<div class="g"><h3>${rich(r.t[i])}</h3><p>${rich(r.x[i])}</p>${r.p ? `<div class="pat">${rich(r.p[i])}</div>` : ''}${r.y.length ? `<div class="ys">${r.y.map(y => `<button data-say="${y[1]}">${y[0]}<span lang="zh">${y[1]}</span></button>`).join('')}</div>` : ''}<div class="two2" style="gap:0 40px">${r.e.map(e => `<div class="line ex">${say(plain(e[0]))}<div><div class="zh">${zh(e[0])}</div><p class="tr">${esc(e[1 + i])}</p></div></div>`).join('')}</div></div>`).join('')}</div>
      <div class="in" id="mistakes"><h2>${t().mis}</h2><div class="two2 miss">${l.m.map(misRow).join('')}</div><p style="margin:14px 0 0"><a class="btn two" href="#mistakes-${l.lv.toLowerCase()}">${t().misAll} ${l.lv}</a></p></div>
      <section class="soft"><div class="in"><h2>${t().chars}</h2><div class="two2">${l.c.map((c, j) => `<div class="ch"><div><div class="grid" id="c${j}" data-c="${c[0]}"></div></div><div><h3><span lang="zh">${c[0]}</span> ${esc(c[1])}</h3><p style="margin:0">${rich(c[2 + i])}</p><p style="margin:4px 0 0">${rich(c[4 + i])}</p><div class="row"><button class="lnk" data-anim="c${j}">${t().show}</button><button class="lnk" data-quiz="c${j}">${t().write}</button></div></div></div>`).join('')}</div></div></section>
      <div class="in two2 k"><div><h2>${esc(l.k[i])}</h2><p>${rich(l.k[2 + i])}</p></div>
      <div><h2>${t().say}</h2><div class="zh" lang="zh" style="line-height:1.4">${esc(l.s[0])} ${say(l.s[0])}</div><p style="margin:0;color:var(--quiet)">${esc(l.s[1])}</p><p style="margin:8px 0 4px"><b>${t().lit}:</b> ${rich(l.s[2 + i])}</p><p>${rich(l.s[4 + i])}</p></div></div>
      <section class="red"><div class="in"><h2>${t().verse}</h2><div class="big" lang="zh" style="line-height:1.4">${esc(l.b.z)} ${say(l.b.z)}</div><p style="margin:4px 0 10px;color:#ffdcd6">${esc(l.b.p)}</p><p style="margin:0;font-size:19px">${esc(l.b[S.lang])}</p><p style="margin:4px 0 0">${esc(i ? l.b.re : l.b.ru)} · <span lang="zh">${esc(l.b.rz)}</span></p><p data-verse="${esc(l.b.re)}" style="margin:12px 0 0" hidden></p></div></section>
      <div class="in"><h2>${t().prac}</h2><div id="qz"></div><p style="margin-top:14px"><button class="btn two" id="moreq">${t().more}</button></p></div>
      <div class="in pn">${pv ? `<a class="btn two" href="#${pv.id}">${t().prev}</a>` : '<span></span>'}<button class="btn${S.done[l.id] ? ' two' : ''}" id="done">${S.done[l.id] ? t().finished : t().finish}</button><a class="btn two" href="#${nx && nx.lv === l.lv ? nx.id : 'test-' + l.lv.toLowerCase()}">${t().next}</a></div>`;
    $$('.ch .grid').forEach(g => writer(g, g.dataset.c, false));
    const qz = () => quiz($('#qz'), [...wordQ(l.w, Math.min(6, l.w.length), L.slice(k > 29 ? k - 12 : 0, Math.max(k + 1, 4)).flatMap(x => x.w)), ...l.f.map(fillQ), ...l.m.map(misQ), ...l.o.map(ordQ)]);
    qz(); $('#moreq').onclick = () => { qz(); $('#qz').scrollIntoView(); };
    $('#all').onclick = () => speak(l.d.map(d => plain(d[1])));
    $('#done').onclick = e => { if (S.done[l.id]) delete S.done[l.id]; else { S.done[l.id] = 1; if (S.place && l.lv < S.place) S.place = l.lv; } save(); e.target.textContent = S.done[l.id] ? t().finished : t().finish; e.target.classList.toggle('two', !!S.done[l.id]); };
  },
  async words() {
    const all = [...WL, ...await more()]; if (location.hash.slice(1) !== 'words') return;
    app.innerHTML = `<div class="in"><h1>${t().words}</h1><div class="find"><input id="q" type="search" placeholder="${t().search}" aria-label="${t().search}"><select id="fl" aria-label="${t().every}"><option value="">${t().every}</option>${levels().map(v => `<option value="${v.toLowerCase()}">${v}</option>`).join('')}${L.map(l => `<option value="${l.id}">${l.lv} · ${+l.id.slice(3)} ${esc(l[S.lang])}</option>`).join('')}<option value="c2-more">${t().rest}</option></select></div><p id="n" class="tr" style="display:block" role="status"></p><div class="words" id="wl"></div><p style="margin-top:16px"><button class="btn two" id="mw">${t().showMore}</button></p></div>`;
    let top = 120;
    const bare = s => s.normalize('NFD').replace(/[\u0300-\u036f\s']/g, '').toLowerCase();
    const draw = () => { const q = $('#q').value.trim(), b = bare(q), f = $('#fl').value, i = ix(); const r = all.filter(w => (!f || w[5] === f || (f.length === 2 && w[5].startsWith(f))) && (!q || w[0].includes(q) || (b && bare(w[1]).startsWith(b)) || w[2 + i].toLowerCase().includes(q.toLowerCase()))); $('#n').textContent = r.length + ' ' + t().found; $('#wl').innerHTML = r.slice(0, top).map(w => word(w, 1)).join(''); $('#mw').style.display = r.length > top ? '' : 'none'; };
    const fresh = () => { top = 120; draw(); };
    $('#q').oninput = fresh; $('#fl').onchange = fresh; $('#mw').onclick = () => { top += 240; draw(); }; draw();
  },
  async mistakes() {
    const h = location.hash.slice(1), last = L.filter(l => S.done[l.id]).pop(), v = levels().find(x => h === 'mistakes-' + x.toLowerCase()) || S.place || (last ? last.lv : 'A0');
    await load(v); if (location.hash.slice(1) !== h) return;
    const ls = L.filter(l => l.lv === v);
    app.innerHTML = `<div class="in"><h1>${t().mis}</h1><p style="margin-top:12px">${t().misLead}</p><div class="tools" style="margin-top:16px">${levels().map(x => `<a href="#mistakes-${x.toLowerCase()}"${x === v ? ' aria-current="page"' : ''}>${x}</a>`).join('')}</div>
      <p><button class="btn" id="mt">${t().misTry}</button></p><div id="qz"></div>
      ${ls.map(l => `<h2 class="misl"><a href="#${l.id}">${v} · ${+l.id.slice(3)} <span lang="zh">${esc(l.zh)}</span></a></h2><div class="two2 miss">${l.m.map(misRow).join('')}</div>`).join('')}</div>`;
    $('#mt').onclick = e => { quiz($('#qz'), shuffle(ls.flatMap(l => l.m)).slice(0, 10).map(misQ)); e.target.textContent = t().more; };
  },
  characters() { app.innerHTML = `<div class="in"><h1>${t().chars}</h1><p style="margin-top:12px">${t().chLead}</p>${[...new Set(Object.values(CP).map(x => x[1]))].map(g => { const cs = CH.filter(c => CP[c][1] === g); return `<h2 style="margin-top:22px">${g === 'a1' ? 'A0–A1' : g === 'c2b' ? t().rest : g.toUpperCase()} · ${cs.length}</h2><div class="hz">${cs.map(c => `<button lang="zh" data-ch="${c}">${c}</button>`).join('')}</div>`; }).join('')}</div>`; },
  plan() {
    app.innerHTML = `<div class="in"><h1>${t().plan}</h1><p style="margin-top:12px">${t().planLead}</p><p>${t().map}</p>${LV.map(([v, h, n]) => { const own = L.filter(l => l.lv === v), pl = PLAN.find(p => p.lv === v); return `<details${v === PLAN[0]?.lv ? ' open' : ''}><summary><span class="lv" style="display:inline-flex"><b>${v}</b><span>${h}${n ? ` · ${n.toLocaleString(S.lang === 'uk' ? 'uk' : 'en')} ${t().cum}` : ''}${pl ? ` · ${pl.gp} ${t().gp}` : ''} · ${own.length ? t().ready : t().soon}</span></span></summary><ul class="list">${own.length ? own.map(li).join('') : pl.l.map((x, j) => `<li><div class="r" style="grid-template-columns:34px 1fr"><span class="n">${j + 1}</span><span><b lang="zh">${esc(x[0])}</b><small>${esc(x[1 + ix()])}</small><small lang="zh">${esc(x[3])}</small></span></div></li>`).join('')}</ul></details>`; }).join('')}</div>`;
  },
  async review() {
    const rest = S.c2 ? await more() : []; if (location.hash.slice(1) !== 'review') return;
    const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), i = ix(), gap = [0, 1, 3, 7, 16, 35];
    const ws = [...WL.filter(w => w[4] && L.some(l => S.done[l.id] && l.w.some(x => x[0] === w[0] && x[1] === w[1]))), ...rest];
    const key = w => (D[w[0]] && D[w[0]][1] === w[1] ? w[0] : w[0] + '|' + w[1]); // homographs such as 还 hái / huán keep their own card
    let due = shuffle(ws.filter(w => !S.srs[key(w)] || S.srs[key(w)][1] <= day)).sort((a, b) => !!S.srs[key(b)] - !!S.srs[key(a)]).slice(0, 25);
    const draw = open => {
      const w = due[0];
      app.innerHTML = `<div class="in"><h1>${t().rev}</h1><p style="margin-top:12px">${t().revLead}</p>${w ? `<p class="tr" style="display:block">${t().left}: ${due.length}</p><div class="card"><div class="zh" lang="zh">${w[0]}</div>${say(w[0])}${open ? `<p style="margin:6px auto;font-size:22px">${esc(w[1])}</p><p style="margin:0 auto 18px;font-size:20px;font-weight:600">${esc(w[2 + i])}</p><div class="row" style="justify-content:center"><button class="btn two" id="no">${t().dont}</button><button class="btn" id="yes">${t().know}</button></div>` : `<p style="margin:18px auto 0"><button class="btn" id="fl">${t().flip}</button></p>`}</div>` : `<div class="note"><p>${ws.length ? t().none : t().noless}</p></div>`}<p style="margin-top:22px;text-align:center"><button class="lnk" id="c2w">${S.c2 ? t().dropC2 : t().addC2}</button></p></div>`;
      $('#c2w').onclick = () => { S.c2 = S.c2 ? 0 : 1; save(); P.review().catch(() => toast(t().err)); };
      if (!w) return;
      if (!open) { $('#fl').onclick = () => { draw(true); speak(w[0]); }; $('#fl').focus({ preventScroll: true }); return; }
      const mark = ok => { const b = ok ? Math.min(5, ((S.srs[key(w)] || [0])[0]) + 1) : 0; S.srs[key(w)] = [b, day + gap[b]]; save(); due.shift(); if (!ok) due.push(w); draw(false); };
      $('#yes').onclick = () => mark(true); $('#no').onclick = () => mark(false);
    };
    draw(false);
  },
  async test(v) {
    await load(v); if (location.hash.slice(1) !== 'test-' + v.toLowerCase()) return;
    const ls = L.filter(l => l.lv === v);
    app.innerHTML = `<div class="in"><h1>${t().test} ${v}</h1><p style="margin-top:12px">${t().testLead}</p><div id="qz"></div><p style="margin-top:16px"><button class="btn two" id="moreq">${t().more}</button></p></div>`;
    const go = () => quiz($('#qz'), [...wordQ(ls.flatMap(l => l.w), 10, ls.flatMap(l => l.w)), ...shuffle(ls.flatMap(l => l.f)).slice(0, 6).map(fillQ), ...shuffle(ls.flatMap(l => l.o)).slice(0, 4).map(ordQ)], (g, n, s) => { s.textContent += '. ' + (g / n >= 0.8 ? t().pass : t().fail); });
    go(); $('#moreq').onclick = () => { go(); scrollTo(0, 0); };
  },
  // Up to five questions a level: four right answers lead a level up, two wrong ones a level down.
  // The course starts at the lowest level that was not passed.
  async level() {
    const bank = await placement(); if (location.hash.slice(1) !== 'level') return;
    const V = LV.map(x => x[0]), N = V.length, i = ix(), draw = () => { P.level().catch(() => toast(t().err)); scrollTo(0, 0); };
    const opts = list => `<div class="opts" style="flex-direction:column">${list.map(([x, k, z]) => `<button data-k="${k}"${z ? ' lang="zh" style="font-size:22px"' : ''}>${esc(x)}</button>`).join('')}</div>`;
    const again = x => `<p style="margin-top:18px"><button class="btn two" id="again">${x}</button></p>`;
    if (!PT) {
      app.innerHTML = `<div class="in"><h1>${t().lvT}</h1><p style="margin-top:14px">${t().lvLead}</p><p>${t().lvZh}</p><h2 style="margin-top:26px">${t().lvAsk}</h2>${opts(t().lvOpt.map((x, k) => [x, k]))}</div>`;
      $('.opts').onclick = e => { const k = e.target.dataset.k; if (k === undefined) return; PT = { lo: -1, hi: k === '0' ? 0 : N, cur: [0, 0, 1, 2, 4][k], r: 0, w: 0, log: [], pool: V.map(v => shuffle(bank[v]).map(q => ({ ...q, o: shuffle([q.a, ...q.w]) }))) }; draw(); };
    } else if (PT.hi - PT.lo > 1) {
      const q = PT.pool[PT.cur][0];
      app.innerHTML = `<div class="in"><h1 style="font-size:18px;font-weight:400;color:var(--quiet)" tabindex="-1" id="qh">${t().lvN} ${PT.log.length + 1}</h1><p class="big" style="margin-top:10px"${/[A-Za-zА-яІіЇїЄє]/.test(q.q[i]) ? '' : ' lang="zh"'}>${esc(q.q[i])}</p>${opts([...q.o.map((x, k) => [x, k, 1]), [t().lvIdk, -1]])}</div>`;
      $('#qh').focus({ preventScroll: true });
      $('.opts').onclick = e => {
        const k = e.target.dataset.k; if (k === undefined) return; const x = q.o[k] || '';
        PT.pool[PT.cur].shift(); PT.log.push([q, x]);
        if (x === q.a) PT.r++; else PT.w++;
        if (PT.r === 4) { PT.lo = PT.cur++; PT.r = PT.w = 0; } else if (PT.w === 2) { PT.hi = PT.cur--; PT.r = PT.w = 0; }
        if (PT.hi - PT.lo === 1) { S.place = V[Math.min(PT.hi, N - 1)]; save(); }
        draw();
      };
    } else {
      const n = Math.min(PT.hi, N - 1), v = V[n], g = PT.log, go = k => `<a href="#${V[k].toLowerCase()}-01">${V[k]}</a>`; S.place = v; save();
      app.innerHTML = `<div class="in"><h1>${t().lvRes} ${v}</h1><p style="margin-top:14px;font-size:20px">${t()[v.toLowerCase()]}.</p>${PT.hi === N ? `<p>${t().lvAll}</p>` : PT.lo >= 0 ? `<p>${t().lvWhy(V[PT.lo], v)}</p>` : ''}
        <div class="row" style="margin:18px 0"><a class="btn" href="#${v.toLowerCase()}-01">${t().lvGo} ${v}</a></div>
        <div class="note"><p>${g.length ? t().lvNote + ' ' : ''}${n < N - 1 ? `${t().lvUp} ${go(n + 1)}. ` : ''}${n ? `${t().lvDown} ${go(n - 1)}.` : ''}</p></div>
        ${g.length ? `<details style="margin-top:14px"><summary>${t().lvMine(g.filter(([q, x]) => x === q.a).length, g.length)}</summary><ol style="padding-left:28px">${g.map(([q, x]) => { const s = esc(q.q[i]), b = `<b lang="zh" style="color:var(--${x === q.a ? 'ok' : 'redtext'})">${esc(q.a)}</b>`; return `<li style="padding:8px 0"><span style="font-size:20px">${s.replace('___', b)}</span><small style="display:block;font-size:15px;color:var(--quiet)">${esc(q.t[i])}<br>${x === q.a ? t().right : `${t().lvYou}: ${x ? `<span lang="zh">${esc(x)}</span>` : t().lvIdk.toLowerCase()}`}</small></li>`; }).join('')}</ol></details>` : ''}${again(g.length ? t().lvAgain : t().lvStill)}</div>`;
      $('#again').onclick = () => { PT = null; draw(); };
    }
  },
  // The games come from /games/play.js, which the English course uses too.
  async games(from) {
    await play(); if (!location.hash.startsWith('#games')) return;
    const i = ix(), of = id => L.filter(l => l.id === id || l.lv.toLowerCase() === id), last = L.filter(l => S.done[l.id]).pop();
    const as = w => ({ w: w[0], r: w[1], m: w[2 + i] });
    const sets = levels().flatMap(v => [{ id: v.toLowerCase(), name: `${v}: ${t().gAll}`, group: v }, ...L.filter(l => l.lv === v).map(l => ({ id: l.id, name: `${v}, ${t().gLesson} ${+l.id.slice(3)}: ${l[S.lang]}`, group: v }))]);
    app.innerHTML = '<div class="in"><div id="games"></div></div>';
    GAME = WordGames($('#games'), {
      lang: 'zh', ui: S.lang, sets, start: from || (last ? last.id : S.place ? S.place.toLowerCase() + '-01' : 'a0'),
      words: id => { const ls = of(id), w = pool(ls.flatMap(l => l.w)); return (w.length >= 6 || ls.length > 1 ? w : pool([...ls[0].w, ...L.slice(Math.max(0, L.indexOf(ls[0]) - 2), L.indexOf(ls[0]) + 1).flatMap(l => l.w)])).map(as); },
      pool: id => pool(L.filter(l => l.lv === of(id)[0].lv).flatMap(l => l.w)).map(as),
      lines: async id => { const ls = of(id); await load(ls[0].lv); return ls.flatMap(l => l.o).map(o => ({ p: o[0].filter(x => !/^[，。？！：；]$/.test(x)), also: (o[4] || []).map(x => x[0]), full: o[0].join(''), m: o[1 + i] })); },
      verse: async id => { const l = shuffle(of(id))[0]; await load(l.lv); return { a: l.b.z, aRef: l.b.rz + ', 和合本', b: l.b[S.lang], bRef: i ? l.b.re + ', BSB' : l.b.ru + ', переклад Івана Огієнка' }; },
      speak, voice: () => !!voice(), cards: () => '#review', full: '/pilgrim/#' + S.lang, chosen: id => history.replaceState(null, '', '#games-' + id),
    });
  },
  about() { app.innerHTML = `<div class="in"><h1>${t().nav.about}</h1><div style="margin-top:14px">${ABOUT[S.lang]}</div></div>`; },
};
let GAME, PLAY; // the open game, and its script
const play = () => PLAY = PLAY || new Promise((ok, no) => {
  document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/games/play.css' }));
  document.head.append(Object.assign(document.createElement('script'), { src: '/games/play.js', onload: ok, onerror: () => { PLAY = null; no(); } }));
});
let PT = null, BANK; // the placement run, kept while the reader switches language
const placement = () => BANK = BANK || fetch('data/placement.json').then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { BANK = null; throw e; });
const word = (w, all) => `<div class="word">${say(w[0])}<div><span class="zh" lang="zh">${esc(w[0])}</span><i>${esc(w[1])}</i><small>${esc(w[2 + ix()])}</small>${w[4] ? '' : `<em>${t().extra}</em>`}</div></div>`;
const ABOUT = {
  uk: `<p>«Китайська з нуля» — безкоштовний курс стандартної китайської (普通话, спрощене письмо) для тих, хто говорить українською або англійською. Його упорядкував Едісон Ву в Одесі.</p>
<h2 style="margin-top:26px">Як учитися</h2><p>Один урок займає приблизно 30–45 хвилин. Спершу послухай діалог, потім прочитай його вголос, розбери граматику, напиши ієрогліфи й зроби вправи. Наступного дня почни з карток у розділі «Повторення».</p><p>Коли піньїнь уже не потрібен, вимкни його вгорі уроку: так ієрогліфи запам’ятовуються швидше.</p>
<h2 style="margin-top:26px">Вимова 不 та 一</h2><p>Піньїнь у реченнях показує, як ці слова звучать насправді: 不是 — bú shì, 一个 — yí gè. Зміну двох третіх тонів поспіль у записі не позначено, про неї йдеться в п’ятому уроці A0.</p>
<h2 style="margin-top:26px">Озвучення</h2><p>Говорить голос твого телефона або комп’ютера. Він добре передає тони, але часом помиляється в рідкісних словах. ${T.uk.novoice.split('. ')[1]}</p>
<h2 style="margin-top:26px">Джерела</h2><p>Слова й граматичні теми HSK — за офіційною програмою іспиту, опублікованою в листопаді 2025 року. Порядок рисок: <a href="https://hanziwriter.org/">Hanzi Writer</a> і <a href="https://github.com/skishore/makemeahanzi">Make Me a Hanzi</a> (Arphic Public License). Вірші: 和合本, переклад Івана Огієнка, Berean Standard Bible.</p>
<h2 style="margin-top:26px">Важливо</h2><p>${T.uk.draft}</p><p>${T.uk.saveNote}</p><p>Код і уроки відкриті, ліцензія MIT: <a href="https://github.com/eku279/eku279.github.io/tree/main/chinese">github.com/eku279</a>. Можна вільно брати їх для своїх уроків.</p>`,
  en: `<p>Chinese from zero is a free course in standard Mandarin (普通话, simplified characters) for people who speak Ukrainian or English. It was put together by Edison Wu in Odesa.</p>
<h2 style="margin-top:26px">How to study</h2><p>One lesson takes about 30 to 45 minutes. Listen to the dialogue, read it aloud, work through the grammar, write the characters and do the practice. The next day, start with the flashcards under Review.</p><p>When you no longer need pinyin, turn it off at the top of the lesson. You will remember the characters faster.</p>
<h2 style="margin-top:26px">How 不 and 一 are written</h2><p>In sentences the pinyin shows how these words really sound: 不是 is bú shì and 一个 is yí gè. The change of two third tones in a row is not marked; A0 lesson 5 explains it.</p>
<h2 style="margin-top:26px">Sound</h2><p>The voice comes from your phone or computer. It handles tones well but sometimes misreads rare words. ${T.en.novoice.split('. ')[1]}</p>
<h2 style="margin-top:26px">Sources</h2><p>HSK words and grammar points follow the official exam syllabus published in November 2025. Stroke order: <a href="https://hanziwriter.org/">Hanzi Writer</a> and <a href="https://github.com/skishore/makemeahanzi">Make Me a Hanzi</a> (Arphic Public License). Verses: 和合本, Ivan Ohienko's Ukrainian translation and the Berean Standard Bible.</p>
<h2 style="margin-top:26px">Please note</h2><p>${T.en.draft}</p><p>${T.en.saveNote}</p><p>The code and lessons are open under the MIT license: <a href="https://github.com/eku279/eku279.github.io/tree/main/chinese">github.com/eku279</a>. You are free to use them in your own classes.</p>`,
};

/* Router and shared clicks */
const app = $('#app');
function route() {
  const h = location.hash.slice(1) || 'home', l = lessonOf(h); $('#pop').style.cssText = ''; if (self.speechSynthesis) speechSynthesis.cancel();
  document.documentElement.lang = S.lang; document.title = (l ? l.zh + ' · ' : '') + t().name; $('#logo').textContent = t().name; $('#lang').textContent = S.lang === 'uk' ? 'EN' : 'УКР';
  $('#lang').setAttribute('aria-label', S.lang === 'uk' ? 'English' : 'Українська');
  document.body.classList.toggle('nopy', !S.py); document.body.classList.toggle('notr', !S.tr);
  if (GAME) { GAME.stop(); GAME = null; }
  const pg = l ? 'home' : h.startsWith('test') ? 'home' : h.startsWith('games') ? 'games' : h.startsWith('mistakes') ? 'mistakes' : P[h] ? h : 'home';
  $('#nav').innerHTML = Object.entries(t().nav).map(([k, v]) => `<a href="#${k}"${k === pg ? ' aria-current="page"' : ''}>${v}</a>`).join('');
  $('#foot').innerHTML = `<p>${t().draft}</p><p>© 2026 Edison Wu · MIT · <a href="#about">${t().nav.about}</a> · <a href="/">${S.lang === 'uk' ? 'Усі безкоштовні сторінки' : 'All free pages'}</a></p>`;
  const bad = () => { app.innerHTML = `<div class="in"><p>${t().err}</p></div>`; };
  if (l) P.lesson(l).then(() => window.siteVideos?.()).catch(bad); else if (h.startsWith('test-') && levels().includes(h.slice(5).toUpperCase())) P.test(h.slice(5).toUpperCase()).catch(bad); else Promise.resolve(P[pg](h.slice(6))).catch(bad);
}
addEventListener('hashchange', () => { route(); scrollTo(0, 0); });
$('#lang').onclick = () => { S.lang = S.lang === 'uk' ? 'en' : 'uk'; save(); route(); };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say],[data-w],[data-tg],[data-anim],[data-quiz],[data-ch]'); if (!b || !b.dataset.w) $('#pop').style.cssText = ''; if (!b) return; const d = b.dataset;
  if (d.say !== undefined) speak(d.say);
  else if (d.w) pop(b);
  else if (d.ch) charDialog(d.ch);
  else if (d.tg) { if (d.tg === 'slow') slow = !slow; else { S[d.tg] = S[d.tg] ? 0 : 1; save(); document.body.classList.toggle('no' + d.tg, !S[d.tg]); } b.setAttribute('aria-pressed', d.tg === 'slow' ? slow : !!S[d.tg]); }
  else if (d.anim) { const w = $('#' + d.anim)._w; if (!w) $('#' + d.anim)._try?.(); else { w.cancelQuiz(); w.showCharacter({ duration: 0 }); w.animateCharacter({ onComplete: () => { if (d.anim === 'hero') w.quiz({ showHintAfterMisses: 2 }); } }); } }
  else if (d.quiz) { const w = $('#' + d.quiz)._w; if (!w) $('#' + d.quiz)._try?.(); else w.quiz({ showHintAfterMisses: 2, onComplete: () => { const m = $('#dgm'); if (m && d.quiz === 'dg') m.textContent = t().well; } }); }
});
addEventListener('scroll', () => { const p = $('#pop'); if (p.style.top !== 'auto') p.style.cssText = ''; }, { passive: true });
Promise.all(['index', 'plan', 'chars'].map(f => fetch(`data/${f}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }))).then(([a, b, c]) => {
  L = a; PLAN = b; CH = Object.keys(c); CP = c;
  const seen = new Set();
  for (const l of L) for (const w of l.w) { if (!D[w[0]]) D[w[0]] = [...w, l.id]; const k = w[0] + '|' + w[1]; if (!seen.has(k)) { seen.add(k); WL.push([...w, l.id]); } }
  route();
}).catch(() => { app.innerHTML = `<div class="in"><p>${t().err}</p></div>`; });
