/* Questions and answers come from ../../catechism/*.json, so corrections there reach the game by themselves.
   The words of the question that an answer repeats are left out while guessing ("…"), because they would give it away; the whole answer is shown afterwards. */
{
const { tr, el, btn, shuffle, fx, page, screen, ROOT } = Shelf;
/* Questions 42 and 43 of the Baptist Catechism (death and judgment of the wicked) are not in the game: out of context they are hard on people who grieve. They are on the catechism's own page. */
const BOOKS = {
  b: { f: 'baptist-catechism-1695.uk', t: ['Baptist Catechism, 1695', 'Баптистський катехизис, 1695'], parts: [[1, 14], [15, 23], [24, 31], [32, 41], [44, 89], [90, 104], [105, 114]] },
  w: { f: 'westminster-shorter-catechism.uk', t: ['Westminster Shorter Catechism, 1647', 'Вестмінстерський короткий катехизис, 1647'], parts: [[1, 11], [12, 20], [21, 28], [29, 38], [39, 84], [85, 97], [98, 107]] } };
const PARTS = [['God and His Word', 'Бог і Його Слово'], ['Sin and misery', 'Гріх і нещастя'], ['Jesus Christ', 'Ісус Христос'], ['Salvation', 'Спасіння'], ['God’s commandments', 'Божі заповіді'], ['Faith, the Word, baptism and the Lord’s Supper', 'Віра, Слово, хрещення й Вечеря'], ['Prayer', 'Молитва']];
const W = { again: ['Another four', 'Ще чотири'], topics: ['Choose a topic', 'Обрати тему'], say: ['Which answer belongs to this question?', 'Яка відповідь підходить до цього запитання?'], no: ['That is the answer to another question. Read this one once more.', 'Це відповідь на інше запитання. Прочитай це ще раз.'], hint: ['Look at the answer with the gold border.', 'Подивись на відповідь у золотій рамці.'], next: ['Next question', 'Наступне запитання'], done: ['Four questions and their answers. Say one of them aloud to someone today.', 'Чотири запитання з відповідями. Розкажи сьогодні комусь одну з них.'], q: ['Question', 'Запитання'], all: ['The whole catechism', 'Увесь катехизис'], fail: ['The questions could not be loaded. Please refresh the page.', 'Не вдалося завантажити запитання. Онови сторінку.'], which: ['Which catechism?', 'Який катехизис?'] };
const data = {}; let book = 'b', state = null;
const load = b => (data[b] ||= fetch(ROOT + 'catechism/' + BOOKS[b].f + '.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => d.questions));
const Q = x => (Shelf.uk ? x.question : x.question_en), A = x => (Shelf.uk ? x.answer : x.answer_en);
const stem = w => w.toLowerCase().replace(/[^\p{L}]/gu, '').slice(0, 4), SKIP = /^(is|are|was|the|a|an|of|to|in|that|consisted|consisteth|це|є|у|в|до|що|тому|полягає|полягає|полягала|полягало)$/i;
function cut(x) { const q = new Set(Q(x).split(/\s+/).map(stem)), w = A(x).split(/\s+/); let i = 0; while (i < w.length && (q.has(stem(w[i])) || SKIP.test(w[i].replace(/[^\p{L}]/gu, '')) || /^[—–,-]+$/.test(w[i]))) i++; while (i && /^(й|і|та|and)$/i.test(w[i]) && /\p{L}$/u.test(w[i - 1])) i--; /* not “…й нещастя” for «гріха й нещастя» */ return i && w.length - i >= 2 ? '…' + w.slice(i).join(' ') : A(x); }
const fit = x => cut(x).length < 190;
async function menu() { state = null; const part = (n, i) => el('button', { type: 'button', onclick: () => { fx('page'); round(i); } }, el('b', { textContent: tr(PARTS[i]) }));
  const row = el('div', { className: 'row' }, ...Object.keys(BOOKS).map(k => { const b = btn(BOOKS[k].t, () => { book = k; menu(); }); b.setAttribute('aria-pressed', k === book); return b; }));
  /* The menu opens on the first question as a card from a library drawer (Catalogue Card in the Style Library). */
  const card = el('div', { className: 'menu-art card', hidden: true }); load(book).then(([q]) => { card.replaceChildren(el('p', { className: 'no1' }, el('span', { textContent: `${tr(W.q)} 1` }), el('span', { textContent: BOOKS[book].t[0].match(/\d+$/)[0] })), el('p', { className: 'ask', textContent: Q(q) }), el('p', { className: 'ans', textContent: A(q) })); card.hidden = false; }).catch(() => {});
  screen(card, el('h2', { textContent: tr(W.which) }), row, el('h2', { textContent: tr(W.topics) }), el('div', { className: 'pick' }, ...PARTS.map(part))); load(book).catch(() => {}); }
async function round(i) { let all; try { all = await load(book); } catch { screen(el('p', { textContent: tr(W.fail) })); return; } const [a, z] = BOOKS[book].parts[i], here = all.filter(x => x.number >= a && x.number <= z).sort((p, q) => cut(p).length - cut(q).length), pool = here.slice(0, Math.max(7, here.filter(fit).length)); /* short answers, but never fewer than seven to draw from */
  state = { i, set: shuffle(pool).slice(0, 4).sort((p, q) => p.number - q.number), at: 0, right: [] }; state.mix = shuffle(state.set); draw(); }
function draw() {
  if (!state) return menu(); const s = state, x = s.set[s.at], done = s.right.map(n => s.set[n]);
  if (!x) { screen(el('p', { className: 'say', role: 'status', textContent: tr(W.done) }), el('ol', { className: 'cards' }, ...s.set.map(y => el('li', {}, el('div', { className: 'set soft' }, el('span', { textContent: `${tr(W.q)} ${y.number}` }), el('b', { textContent: Q(y) }), el('span', { textContent: A(y) }))))), el('div', { className: 'acts' }, btn(W.again, () => round(s.i), true), btn(W.topics, menu), el('a', { href: `${ROOT}catechism/#${book}${s.set[0].number}`, textContent: tr(W.all) }))); return; }
  let miss = 0; const say = el('p', { className: 'say', role: 'status', textContent: tr(W.say) }), list = el('ul', { className: 'cards' });
  for (const y of s.mix.filter(y => !done.includes(y))) { const b = el('button', { type: 'button', onclick: () => {
    if (s.open) return; if (y !== x) { fx('wrong'); b.classList.add('no'); say.textContent = tr(++miss > 1 ? W.hint : W.no); if (miss > 1) list.querySelector('[data-r]').classList.add('gold'); return; }
    s.open = true; fx('right'); s.right.push(s.at); const go = btn(W.next, () => { s.open = false; s.at++; fx(s.at < s.set.length ? 'page' : 'done'); draw(); }, true); say.textContent = ''; list.replaceChildren(el('li', {}, el('div', { className: 'set soft' }, el('b', { textContent: A(x) })))); list.after(el('div', { className: 'acts' }, go)); go.focus({ preventScroll: true });
  } }, el('b', { style: 'font-weight:400', textContent: cut(y) })); if (y === x) b.dataset.r = 1; list.append(el('li', {}, b)); }
  screen(el('div', { className: 'q soft' }, el('p', { style: 'color:var(--soft)', textContent: `${tr(W.q)} ${x.number}. ${tr([`${s.at + 1} of 4`, `${s.at + 1} з 4`])}` }), el('p', { className: 'big', textContent: Q(x) })), say, list); s.open = false;
}
page({ title: ['Questions and answers', 'Запитання й відповіді'], lead: ['Christians have learned the basics of the faith through short questions for centuries. Match each one with its answer.', 'Християни віками вчать основи віри через короткі запитання. Добери до кожного відповідь.'],
  foot: [['The Ukrainian translation of both catechisms was made with AI. No pastor has checked it yet. A catechism explains the Bible; it doesn’t replace it.', 'Український переклад обох катехизисів зроблено за допомогою ШІ. Пастори його ще не перевіряли. Катехизис пояснює Біблію, а не заміняє її.']], draw });
}
