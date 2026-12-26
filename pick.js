/* "Choose what to read": book, chapter, then the whole chapter or one passage of it. Used by today/, chapters/ and sections/.
     <div data-pick></div>            the three menus. data-pick="john 3" or "john 3-1" opens them on that reading;
                                      data-top on the same element: the menus already stand at the top of the page.
     <a href="#pick" data-topick></a> a button in the header that jumps to them (hidden when data-top is set)
     <script src="/pick.js" defer></script>, and window.sitePick?.() after each time the page draws itself.
   The menus are read from chapters/data/index.json and sections/data/index.json, so new readings appear here by themselves. */
{
const T = {
  uk: { h: 'Обери, що читати', p: 'Книга, розділ, а тоді весь розділ або один уривок із нього.', book: 'Книга', ch: 'Розділ', part: 'Уривок', all: 'Увесь розділ', ps: 'Псалом', pss: 'Псалми', allps: 'Увесь псалом', none: 'Обери книгу', go: 'Читати', to: 'Обрати уривок', ot: 'Старий Заповіт', nt: 'Новий Заповіт', fail: 'Не вдалося завантажити список. Онови сторінку.' },
  en: { h: 'Choose what to read', p: 'Pick a book and a chapter, then the whole chapter or one passage from it.', book: 'Book', ch: 'Chapter', part: 'Passage', all: 'The whole chapter', ps: 'Psalm', pss: 'Psalms', allps: 'The whole psalm', none: 'Choose a book', go: 'Read', to: 'Choose a passage', ot: 'Old Testament', nt: 'New Testament', fail: 'The list could not be loaded. Please refresh the page.' },
};
document.head.insertAdjacentHTML('beforeend', `<style>
.pick{display:grid;gap:14px}.pick form{display:grid;gap:14px;margin:0}.pick label{display:grid;gap:4px;font-size:15px;font-weight:600}
.pick select{font:inherit;font-size:17px;font-weight:400;width:100%;min-height:52px;padding:8px 14px;border:2px solid var(--line);border-radius:14px;background:var(--bg);color:var(--ink);text-overflow:ellipsis}
.pick select:disabled{opacity:.55}.pick .btn{width:100%}.pick .btn:not([href]){opacity:.5}
.choose{background:var(--pale)}
@media(min-width:640px){.pick form{grid-template-columns:1fr 1fr}.pick .wide{grid-column:1/-1}.pick .btn{width:auto}}
[data-topick]{display:inline-flex;align-items:center;justify-self:start;min-height:44px;padding:4px 18px;border-radius:999px;border:2px solid #fff;color:#fff;text-decoration:none;font-weight:600;font-size:16px}[data-topick][hidden]{display:none}
</style>`);
const lang = () => (document.documentElement.lang === 'uk' ? 'uk' : 'en');
const get = f => fetch(`/${f}/data/index.json`).then(r => { if (!r.ok) throw 0; return r.json(); });
let books, wait, from, cur = {};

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
  go.href = cur.p ? `/sections/#${b.id}-${cur.p}` : `/chapters/#${b.id}-${cur.c}`;
}
const ready = el => load().then(() => el.isConnected && fill(el)).catch(() => { el.querySelector('[role=status]').textContent = T[lang()].fail; });

window.sitePick = () => {
  const t = T[lang()], el = document.querySelector('[data-pick]');
  for (const a of document.querySelectorAll('[data-topick]')) { a.textContent = t.to; a.hidden = !el || 'top' in el.dataset; }
  if (!el || el.firstChild) return;
  if (el.dataset.pick !== from) {   // the same reading in the other language keeps what was chosen
    from = el.dataset.pick;
    const [b, c = ''] = from.split(' ');
    cur = { b, c: parseInt(c), p: c.includes('-') ? c : '' };
  }
  el.className = 'pick';
  el.innerHTML = `<h2>${t.h}</h2><p>${t.p}</p><form><label>${t.book}<select autocomplete="off"></select></label><label><span data-l="ch">${t.ch}</span><select autocomplete="off" disabled></select></label><label class="wide">${t.part}<select autocomplete="off" disabled></select></label><a class="btn">${t.go}</a></form><p role="status"></p>`;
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
