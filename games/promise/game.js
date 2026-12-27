/* Promise and fulfilment: four promises a round. The player finds the moment at which the New Testament takes the promise up again; a gold thread then joins the two verses.
   The part about the cross makes no sound. No points, no clock. */
{
const { tr, el, btn, shuffle, fx, page, screen, ROOT } = Shelf;
const W = { pick: ['Choose a part', 'Обери частину'], ask: ['Where does the New Testament come back to this promise?', 'Де Новий Заповіт повертається до цієї обітниці?'], no: ['Another promise belongs there. Read the verse once more.', 'Сюди підходить інша обітниця. Прочитай вірш іще раз.'], hint: ['Look at the card with the gold border.', 'Подивись на картку в золотій рамці.'],
  next: ['Next promise', 'Наступна обітниця'], end: ['See all four', 'Подивитися всі чотири'], read: ['Read', 'Читати'], again: ['Play this part again', 'Ще раз цю частину'], parts: ['Choose another part', 'Інша частина'],
  done: ['Four promises, and all four lead to Jesus. “All the prophets testify about Him that everyone who believes in Him receives forgiveness of sins through His name” (Acts 10:43).', 'Чотири обітниці, і всі ведуть до Ісуса. «Усі пророки свідкують про Нього, що кожен, хто вірує в Нього, одержить прощення гріхів Його Йменням» (Дії 10:43).'],
  gospel: ['Jesus died for sinners and rose again, just as God had promised. Whoever turns from sin and trusts Him receives forgiveness and eternal life. You can take Him at His word today.', 'Ісус помер за грішників і воскрес, як Бог і обіцяв. Кожен, хто відвертається від гріха й довіряється Йому, отримує прощення та вічне життя. Покластися на Його слово можна вже сьогодні.'] };
/* a verse that has quotation marks of its own gets no second pair around it */
const quote = v => { const t = tr(v.q).replace(/[,;:]$/, ''); return el('blockquote', {}, Shelf.uk ? `«${t}»` : t.includes('“') ? t : `“${t}”`, el('cite', { textContent: tr(v.r) })); };
const link = v => el('a', { href: `${ROOT}chapters/#${v.h}`, textContent: `${tr(W.read)}: ${tr(v.r).replace(/\d+:\d+$/, v.h.match(/\d+$/)[0])}` });
let s = null; const ring = n => { if (s.i !== 2) fx(n); };
/* The menu opens on two arches (Canon Tables in the Style Library), as old Gospel books set matching passages side by side: the first pair of each part. */
const canon = () => { const first = PARTS.map(p => p.pairs[0]), side = (head, k) => el('ol', {}, el('li', { textContent: tr(head) }), ...first.map(x => el('li', { textContent: tr(x[k].r) }))); return el('div', { className: 'menu-art canon' }, side(['Promised', 'Обіцяно'], 'p'), el('div', { ariaHidden: 'true' }, ...first.map(() => el('i'))), side(['Fulfilled', 'Сповнено'], 'n')); };
const menu = () => { s = null; document.querySelector('main').removeAttribute('data-still'); screen(canon(), el('h2', { textContent: tr(W.pick) }), el('div', { className: 'pick' }, ...PARTS.map((p, i) => el('button', { type: 'button', onclick: () => { start(i); ring('page'); } }, el('b', { textContent: tr(p.t) }), el('span', { textContent: tr(p.l) }))))); };
function start(i) { const all = PARTS[i].pairs, set = shuffle(all).slice(0, 4).sort((a, b) => all.indexOf(a) - all.indexOf(b)); s = { i, set, mix: shuffle(set), at: 0, open: false }; draw(); }
const joined = x => el('div', { className: 'pair' }, el('div', { className: 'old' }, el('p', { className: 'who', textContent: tr(x.w) }), quote(x.p)), el('i', { className: 'thread', ariaHidden: 'true' }), el('div', { className: 'new' }, el('p', { className: 'who', textContent: tr(x.f) }), quote(x.n)));
function draw() {
  document.querySelector('main').toggleAttribute('data-still', s?.i === 2);   // no tick on iPhones either
  if (!s) return menu(); const x = s.set[s.at];
  if (!x) { screen(el('h2', { textContent: tr(PARTS[s.i].t) }), el('p', { className: 'say', role: 'status', textContent: tr(W.done) }), el('ol', { className: 'cards' }, ...s.set.map(y => el('li', {}, el('div', { className: 'set line' }, el('b', { textContent: `${tr(y.p.r)} → ${tr(y.n.r)}` }), el('span', { textContent: tr(y.f) }))))), el('p', { textContent: tr(W.gospel) }), el('div', { className: 'acts' }, btn(W.parts, menu, true), btn(W.again, () => start(s.i)))); scrollTo(0, 0); return; }
  const count = el('p', { className: 'who', textContent: tr([`${tr(PARTS[s.i].t)}: ${s.at + 1} of 4`, `${tr(PARTS[s.i].t)}: ${s.at + 1} з 4`]) });
  if (s.open) { const go = btn(s.at < 3 ? W.next : W.end, () => { s.open = false; s.at++; ring(s.at < 4 ? 'page' : 'done'); draw(); }, true); screen(count, joined(x), el('p', { role: 'status', textContent: tr(x.s) }), el('div', { className: 'acts' }, go, link(x.p), link(x.n))); go.focus({ preventScroll: true }); return; }
  let miss = 0; const say = el('p', { className: 'say', role: 'status', textContent: tr(W.ask) }), list = el('ul', { className: 'cards' });
  for (const y of s.mix.filter(y => s.set.indexOf(y) >= s.at)) { const b = el('button', { type: 'button', onclick: () => {
    if (y !== x) { ring('wrong'); b.classList.add('no'); say.textContent = tr(++miss > 1 ? W.hint : W.no); if (miss > 1) list.querySelector('[data-r]').classList.add('gold'); return; }
    ring('right'); s.open = true; draw(); document.querySelector('.pair').scrollIntoView({ block: 'nearest' });
  } }, el('b', { textContent: tr(y.f) })); if (y === x) b.dataset.r = 1; list.append(el('li', {}, b)); }
  screen(count, el('div', { className: 'old soft' }, el('p', { className: 'who', textContent: tr(x.w) }), quote(x.p)), say, list);
}
page({ title: ['Promise and fulfilment', 'Обіцяно і сповнено'], lead: ['Find out where the New Testament takes up a promise from the Old.', 'Знайди, де Новий Заповіт повертається до обітниці зі Старого.'],
  foot: [['Every pair comes from the New Testament itself: it quotes the promise or repeats its words. English verses: Berean Standard Bible, public domain. Ukrainian verses: Ivan Ohienko’s translation. In some books his verse numbers differ from the English ones.', 'Кожну пару взято із самого Нового Заповіту: він наводить обітницю або повторює її слова. Вірші: переклад Івана Огієнка. Англійські вірші: Berean Standard Bible, суспільне надбання. Нумерація віршів подекуди відрізняється від англійської.'], ['The years are rounded.', 'Роки приблизні.']], draw });
}
