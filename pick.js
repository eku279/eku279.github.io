/* The reading tools of today/, chapters/, sections/ and start/: <script src="/pick.js" defer></script>, and window.sitePick?.() after each time the page draws itself.
     <div data-pick></div>            "Choose what to read": book, chapter, then the whole chapter or one passage of it.
                                      data-pick="john 3" or "john 3-1" opens the menus on that reading, and tells the tools which reading is open;
                                      data-top on the same element: the menus already stand at the top of the page.
     <a href="#pick" data-topick></a> a button in the header that jumps to them (hidden when data-top is set)
     <div data-resume hidden></div>   "Continue": the last reading, or the next one if the end was reached. Kept only in the reader's own browser ("read-last").
     <p data-way hidden></p>          "John in 21 days, reading 3 of 21", when the address has #path=john. The paths are in start/paths.json.
     <div data-share></div>           the share buttons, for the address of this page (data-share="#day-2": and a place on it)
   The names and titles are read from chapters/data/index.json and sections/data/index.json, so new readings appear here by themselves. */
{
const T = {
  uk: { h: 'Обери, що читати', p: 'Книга, розділ, а тоді весь розділ або один уривок із нього.', book: 'Книга', ch: 'Розділ', part: 'Уривок', all: 'Увесь розділ', ps: 'Псалом', pss: 'Псалми', allps: 'Увесь псалом', none: 'Обери книгу', go: 'Читати', to: 'Обрати уривок', ot: 'Старий Заповіт', nt: 'Новий Заповіт', fail: 'Не вдалося завантажити список. Онови сторінку.',
    first: 'Вперше відкриваєш Біблію? Ось із чого почати', on: 'Продовжити', kept: 'Збережено лише на цьому пристрої.', drop: 'Прибрати', of: (i, n) => `читання ${i} із ${n}`, next: 'Далі', nextb: 'Наступне читання', prev: 'Попереднє читання', last: 'Це останнє читання на цьому шляху.', ways: 'Усі шляхи', share: 'Поділитися цим читанням', send: 'Надіслати', copy: 'Скопіювати посилання', copied: 'Посилання скопійовано.', tg: 'Надіслати в Telegram' },
  en: { h: 'Choose what to read', p: 'Pick a book and a chapter, then the whole chapter or one passage from it.', book: 'Book', ch: 'Chapter', part: 'Passage', all: 'The whole chapter', ps: 'Psalm', pss: 'Psalms', allps: 'The whole psalm', none: 'Choose a book', go: 'Read', to: 'Choose a passage', ot: 'Old Testament', nt: 'New Testament', fail: 'The list could not be loaded. Please refresh the page.',
    first: 'New to the Bible? Here is where to start', on: 'Continue', kept: 'Saved only on this device.', drop: 'Remove', of: (i, n) => `reading ${i} of ${n}`, next: 'Next', nextb: 'Next reading', prev: 'Previous reading', last: 'This is the last reading on this path.', ways: 'All paths', share: 'Share this reading', send: 'Send', copy: 'Copy the link', copied: 'The link is copied.', tg: 'Send on Telegram' },
};
document.head.insertAdjacentHTML('beforeend', `<style>
.pick{display:grid;gap:14px}.pick form{display:grid;gap:14px;margin:0}.pick label{display:grid;gap:4px;font-size:15px;font-weight:600}
.pick select{font:inherit;font-size:17px;font-weight:400;width:100%;min-height:52px;padding:8px 14px;border:2px solid var(--line);border-radius:14px;background:var(--bg);color:var(--ink);text-overflow:ellipsis}
.pick select:disabled{opacity:.55}.pick .btn{width:100%}.pick .btn:not([href]){opacity:.5}
.choose{background:var(--pale)}
@media(min-width:640px){.pick form{grid-template-columns:1fr 1fr}.pick .wide{grid-column:1/-1}.pick .btn{width:auto}}
[data-resume]{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;font-size:15px}[data-resume][hidden]{display:none}[data-resume] a{display:inline-flex;align-items:center;min-height:48px;padding:6px 20px;border-radius:999px;background:var(--gold);color:#13281b;font-weight:600;font-size:16px;text-decoration:none}[data-resume] button{border:0;background:none;color:inherit;text-decoration:underline;text-underline-offset:3px;min-height:44px;padding:0 4px;font-size:15px}
.head [data-way]{font-size:15px}[data-way] a{color:inherit;display:inline-block;padding:8px 0}[data-way][hidden]{display:none}
.share{display:grid;gap:8px}.share div{display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center}.share div a{min-height:44px;display:inline-flex;align-items:center}.share .btn{border:0}.share [role=status]:empty{display:none}.pick>p>a{display:inline-block;padding:10px 0}
[data-topick]{display:inline-flex;align-items:center;justify-self:start;min-height:44px;padding:4px 18px;border-radius:999px;border:2px solid #fff;color:#fff;text-decoration:none;font-weight:600;font-size:16px}[data-topick][hidden]{display:none}
</style>`);
const lang = () => (document.documentElement.lang === 'uk' ? 'uk' : 'en');
const get = f => fetch(`/${f}/data/index.json`).then(r => { if (!r.ok) throw 0; return r.json(); });
let books, wait, from, cur = {};

/* The path somebody is on, such as #path=john or #path=grief. It stands after #, because a browser never sends that part to anybody,
   and it is taken out of the address at once, so that a copied link doesn't tell what someone is going through. The tab itself remembers it.
   Older links have ?path=. */
const PATH = (/^#path=([\w-]+)$/.exec(location.hash) || /[?&]path=([\w-]+)/.exec(location.search) || [])[1] || history.state?.path || '';
if (PATH && document.querySelector('[data-way]')) try { history.replaceState({ ...history.state, path: PATH }, '', location.pathname); } catch {}

/* One list from both files: [{ id, n, en, uk, ch: Map(3 → { t: [label, title] of the whole chapter or null, parts: [[id, label, title]] }) }], label and title as { uk, en } */
const load = () => (wait ||= Promise.allSettled([get('chapters'), get('sections')]).then(([c, s]) => {
  if (!c.value && !s.value) { wait = null; throw 0; }
  const all = new Map(), at = (b, n) => {
    if (!all.has(b.id)) all.set(b.id, { id: b.id, n: b.n, en: b.en, uk: b.uk, ch: new Map() });
    const m = all.get(b.id).ch;
    if (!m.has(n)) m.set(n, { whole: null, lu: '' + n, parts: [] });
    return m.get(n);
  };
  for (const b of c.value || []) for (const [n, uk, en, lu] of b.ch) Object.assign(at(b, n), { whole: { uk, en }, lu: lu || '' + n });
  for (const b of s.value || []) for (const [id, lu, le, uk, en, whole] of b.ch) if (!whole) at(b, parseInt(id)).parts.push({ id, l: { uk: lu, en: le }, t: { uk, en } });
  books = [...all.values()].sort((a, b) => a.n - b.n);
  for (const b of books) b.ch = new Map([...b.ch].sort((x, y) => x[0] - y[0]));
}));

/* A reading is written "john 3" (a chapter) or "john 3-22" (a passage). */
const cut = r => { const [b, c = ''] = r.split(' '); return { b, c: parseInt(c), p: c.includes('-') ? c : '' }; };
const link = (r, way) => { const x = cut(r); return `/${x.p ? 'sections' : 'chapters'}/${r.replace(' ', '-')}/${lang() === 'uk' ? '' : 'en/'}${way ? '#path=' + way : ''}`; };   // the pages that tools/readings.py writes
const look = r => {   // its name and title in the page's language, or nothing if there is no such reading
  const x = cut(r), l = lang(), b = books.find(y => y.id === x.b), c = b?.ch.get(x.c), p = x.p && c?.parts.find(y => y.id === x.p);
  return x.p ? p && { name: `${b[l]} ${p.l[l]}`, title: p.t[l] } : c?.whole && { name: `${b[l]} ${l === 'uk' ? c.lu : x.c}`, title: c.whole[l] };
};
let list; const paths = () => (list ||= fetch('/start/paths.json').then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { list = null; return {}; }));
window.siteReadings = { load, look, link, paths };
// The other language of the same reading stays on the path.
if (PATH) for (const a of document.querySelectorAll('.lang a:not([aria-current])')) a.hash = 'path=' + PATH;

/* ---------- Continue ---------- */
const mem = v => { try { if (v === undefined) return JSON.parse(localStorage.getItem('read-last')); v ? localStorage.setItem('read-last', JSON.stringify(v)) : localStorage.removeItem('read-last'); } catch {} };
const after = (r, way) => {   // the reading that follows: on the path, or in the Bible
  if (way) return way.items[way.items.indexOf(r) + 1];
  const p = cut(r).p, all = books.flatMap(b => [...b.ch].flatMap(([n, c]) => (p ? c.parts.map(x => `${b.id} ${x.id}`) : c.whole ? [`${b.id} ${n}`] : [])));
  return all[all.indexOf(r) + 1];
};
async function resume(box) {
  const m = mem(); box.hidden = true;
  if (!m?.r) return;
  try {
    const [P] = await Promise.all([paths(), load()]), way = P.paths?.find(x => x.id === m.p && x.items.includes(m.r)), r = m.done ? after(m.r, way) : m.r, x = r && look(r), t = T[lang()];
    if (!x || !box.isConnected || !mem()) return;
    box.innerHTML = `<a href="${link(r, way?.id)}">${t.on}: ${x.name}</a><span>${t.kept} <button type="button">${t.drop}</button></span>`;
    box.querySelector('button').onclick = () => { mem(null); box.hidden = true; };
    box.hidden = false;
  } catch {}
}
let seen;
function keepPlace(r, end) {
  const p = PATH, old = mem();
  seen?.disconnect();
  paths().then(P => {
    if (document.querySelector('[data-pick]')?.dataset.pick !== r) return;
    const save = { r, p: P.paths?.some(x => x.id === p && x.items.includes(r)) ? p : '' };   // what someone is going through is never kept
    mem({ ...save, done: old?.r === r && old.done });
    if (end) { seen = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting)) { seen.disconnect(); mem({ ...save, done: true }); } }); seen.observe(end); }
  });
}

/* ---------- Paths ---------- */
async function way(r) {
  const box = document.querySelector('[data-way]'), id = PATH;
  if (!box) return;
  box.hidden = true;
  if (!r || !id) return;
  try {
    const [P] = await Promise.all([paths(), load()]), w = [...P.paths || [], ...P.needs || []].find(x => x.id === id), i = w ? w.items.indexOf(r) : -1, end = document.querySelector('.end .in');
    if (i < 0 || document.querySelector('[data-pick]')?.dataset.pick !== r) return;
    const l = lang(), t = T[l], a = w.items[i - 1], z = w.items[i + 1], x = z && look(z);
    box.innerHTML = `<a href="/start/#${id}">${w[l][0]}</a>, ${t.of(i + 1, w.items.length)}`; box.hidden = false;
    // On a path, "next" means the next reading of the path
    end.firstElementChild.outerHTML = `<div class="nx">${x ? `<h3>${t.next}: ${x.name}</h3><p>${x.title}</p>` : `<p>${t.last}</p>`}<div class="nav">${x ? `<a class="btn" href="${link(z, id)}">${t.nextb}</a>` : ''}${a ? `<a href="${link(a, id)}">${t.prev}</a>` : ''}<a href="/start/">${t.ways}</a></div></div>`;
  } catch {}
}

/* ---------- Share ---------- */
function share(box) {
  const t = T[lang()], url = location.origin + location.pathname + box.dataset.share, text = () => document.querySelector('#day').textContent + '. ' + document.querySelector('#title').textContent;
  const can = !!navigator.share;
  box.className = 'share';
  box.innerHTML = `<h3>${t.share}</h3><div><button type="button" class="btn">${can ? t.send : t.copy}</button><a href="https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text())}" target="_blank" rel="noopener">${t.tg}</a></div><p role="status"></p>`;
  box.querySelector('button').onclick = async () => {
    if (can) return navigator.share({ title: text(), text: text(), url }).catch(() => {});
    try { await navigator.clipboard.writeText(url); box.querySelector('[role]').textContent = t.copied; } catch { box.querySelector('[role]').textContent = url; }
  };
}

const opt = (value, text, on) => new Option(text, value, on, on);
function fill(el) {
  const l = lang(), t = T[l], [B, C, P] = el.querySelectorAll('select'), go = el.querySelector('.btn');
  const b = books.find(x => x.id === cur.b), ps = b?.id === 'psalms';
  B.replaceChildren(...(b ? [] : [opt('', t.none, true)]), ...[[t.ot, x => x.n < 40], [t.nt, x => x.n > 39]].map(([label, f]) => {
    const g = document.createElement('optgroup'); g.label = label;
    g.append(...books.filter(f).map(x => opt(x.id, x.id === 'psalms' ? t.pss : x[l], x === b)));
    return g;
  }));
  el.querySelector('[data-l=ch]').textContent = ps ? t.ps : t.ch;
  C.disabled = P.disabled = !b;
  if (!b) { C.replaceChildren(); P.replaceChildren(); go.removeAttribute('href'); return; }
  if (!b.ch.has(cur.c)) cur.c = b.ch.keys().next().value;
  const c = b.ch.get(cur.c);
  C.replaceChildren(...[...b.ch].map(([n, x]) => opt(n, (l === 'uk' ? x.lu : n) + (x.whole ? `. ${x.whole[l]}` : ''), n === cur.c)));
  if (!c.parts.some(p => p.id === cur.p)) cur.p = c.whole ? '' : c.parts[0].id;
  P.replaceChildren(...(c.whole ? [opt('', ps ? t.allps : t.all, !cur.p)] : []), ...c.parts.map(p => opt(p.id, `${p.l[l]}. ${p.t[l]}`, p.id === cur.p)));
  P.disabled = P.length < 2;
  go.href = link(`${b.id} ${cur.p || cur.c}`);
}
const ready = el => load().then(() => el.isConnected && fill(el)).catch(() => { el.querySelector('[role=status]').textContent = T[lang()].fail; });

window.sitePick = () => {
  const t = T[lang()], el = document.querySelector('[data-pick]');
  for (const a of document.querySelectorAll('[data-topick]')) { a.textContent = t.to; a.hidden = !el || 'top' in el.dataset; }
  const now = el?.dataset.pick || '';
  for (const b of document.querySelectorAll('[data-share]:empty')) share(b);
  for (const b of document.querySelectorAll('[data-resume]')) now ? b.hidden = true : resume(b);
  if (!el || el.firstChild) return;
  if (now) keepPlace(now, document.querySelector('.end'));
  way(now);
  if (el.dataset.pick !== from) {   // the same reading in the other language keeps what was chosen
    from = el.dataset.pick;
    cur = cut(from);
  }
  el.className = 'pick';
  el.innerHTML = `<h2>${t.h}</h2><p>${t.p}</p><form><label>${t.book}<select autocomplete="off"></select></label><label><span data-l="ch">${t.ch}</span><select autocomplete="off" disabled></select></label><label class="wide">${t.part}<select autocomplete="off" disabled></select></label><a class="btn">${t.go}</a></form><p role="status"></p>${location.pathname === '/start/' ? '' : `<p><a href="/start/">${t.first}</a></p>`}`;
  const [B, C, P] = el.querySelectorAll('select');
  B.add(opt('', t.none, true));
  B.onchange = () => { cur = { b: B.value }; fill(el); };
  C.onchange = () => { cur = { b: cur.b, c: +C.value }; fill(el); };
  P.onchange = () => { cur.p = P.value; fill(el); };
  el.querySelector('form').onsubmit = e => e.preventDefault();
  el.querySelector('.btn').onclick = e => { if (e.currentTarget.href === location.href) { e.preventDefault(); scrollTo(0, 0); } };
  if (books) return fill(el);
  // The two lists are about 120 KB, so they load only when the reader comes near the menus.
  const near = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting)) { near.disconnect(); ready(el); } }, { rootMargin: '1200px' });
  near.observe(el);
};
const jump = () => { const el = document.querySelector('[data-pick]'); if (!el) return; el.scrollIntoView({ block: 'start' }); el.querySelector('select')?.focus({ preventScroll: true }); };
document.addEventListener('click', e => { if (e.target.closest?.('[data-topick]')) { e.preventDefault(); jump(); } });
window.sitePick();
}
