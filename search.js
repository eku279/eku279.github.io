/* The search box of the home page, "All pages" and "Page not found": <form class="sq" data-search> with an <input type="search">, and <div class="sr" role="status"> after it.
   It looks through search.json (written by tools/search.py) with the same rules as "Find by topic" (topics/find.js), and understands Bible references such as «Івана 3» or "Romans 8".
   Everything happens in the browser: what people type is never stored, sent or put in the address.
   Someone who writes that they don't want to live, or that they are being hurt at home, sees a phone number before anything else. */
{
const form = document.querySelector('[data-search]'), q = form.querySelector('input'), out = document.querySelector('.sr'), R = document.documentElement;
const lang = () => (R.lang === 'uk' ? 'uk' : 'en');
const T = {
  uk: { hint: 'Наприклад: не можу заснути', kind: { topic: 'Тема', talk: 'Запитання', lesson: 'Урок', help: 'Порада', doctrine: 'Вчення Біблії', game: 'Гра' }, all: 'Усе про цей розділ', allp: 'Читання, уроки, запитання й відео',
    none: 'За цими словами нічого не знайшлося. Спробуй одне слово або переглянь <a href="/vsi/">усі сторінки</a>.', fail: 'Пошук не завантажився. Перевір інтернет або переглянь <a href="/vsi/">усі сторінки</a>.',
    life: 'Якщо ти в небезпеці, дзвони 112. Поговорити з кимось просто зараз: «Людина в біді», цілодобово й безкоштовно.<br><a href="tel:0800210160">0&nbsp;800&nbsp;210&nbsp;160</a><a href="tel:112">112</a>',
    home: 'Якщо тебе б’ють, кривдять або тобі погрожують, ти в цьому не винен і не винна. У небезпеці дзвони 112. Лінія допомоги при домашньому насильстві: 15-47, цілодобово й безкоштовно.<br><a href="tel:1547">15-47</a><a href="tel:112">112</a>' },
  en: { hint: 'For example: I can’t sleep', kind: { topic: 'Topic', talk: 'Question', lesson: 'Lesson', help: 'Advice', doctrine: 'Bible teaching', game: 'Game' }, all: 'Everything on this chapter', allp: 'Readings, lessons, questions and videos',
    none: 'Nothing matched these words. Try a single word, or look through <a href="/vsi/">all the pages</a>.', fail: 'The search didn’t load. Check your internet, or look through <a href="/vsi/">all the pages</a>.',
    life: 'If you are in danger, call your local emergency number (112 in Ukraine). To talk to someone right now in Ukraine: «Людина в біді», free, day and night.<br><a href="tel:0800210160">0&nbsp;800&nbsp;210&nbsp;160</a><a href="tel:112">112</a>',
    home: 'If someone hits you, hurts you or threatens you, it is not your fault. In danger, call your local emergency number (112 in Ukraine). Ukraine’s helpline for violence at home: 15-47, free, day and night.<br><a href="tel:1547">15-47</a><a href="tel:112">112</a>' },
};
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const fold = s => s.toLowerCase().replace(/[ʼ'`´‘]/g, '’').replace(/\s+/g, ' ').trim();
let ready, find, list, books, want = 0;
const json = u => fetch(u).then(r => (r.ok ? r.json() : Promise.reject()));
const load = () => (ready ||= Promise.all([json('/search.json'), window.makeFind || new Promise((yes, no) => document.head.append(Object.assign(document.createElement('script'), { src: '/topics/find.js', onload: yes, onerror: no })))])
  .then(([d]) => { list = new Map(d.map(x => [x.id, x])); find = makeFind(d.map(x => ({ id: x.id, name: x.uk[0] + ' ' + x.en[0], line: x.uk[1] + ' ' + x.en[1], find: x.find, say: x.say }))); })
  .catch(e => { ready = null; throw e; }));

/* «Івана 3», "1 Cor 13:4", «Псалом 22»: a link to the reading on that chapter. Ukrainian psalm numbers are Ohienko's, as everywhere on the site. */
const REF = /^((?:[1-3] ?)?[\p{L}’][\p{L}’ .-]*?)\.? ?(\d{1,3})(?: ?[:.,] ?\d.*)?$/u;
const bible = async text => {
  const m = REF.exec(fold(text)); if (!m) return [];
  books ||= await json('/chapters/data/index.json').catch(() => null); if (!books) return [];
  const name = m[1].replace(/^([1-3]) ?/, '$1 '), l = lang(), names = b => [b.uk, b.titleUk, b.en, b.titleEn].map(fold), hits = books.filter(b => names(b).includes(name));
  return (hits.length ? hits : name.length > 1 ? books.filter(b => names(b).some(n => n.startsWith(name))) : []).slice(0, 3).flatMap(b => {
    const c = (l === 'uk' && b.ch.find(x => '' + (x[3] || x[0]) === m[2])) || b.ch.find(x => x[0] === +m[2]); if (!c) return [];
    return [[`/chapters/${b.id}-${c[0]}/${l === 'uk' ? '' : 'en/'}`, `${b[l]} ${l === 'uk' ? c[3] || c[0] : c[0]}`, c[l === 'uk' ? 1 : 2]], [`/bible/${l === 'uk' ? '' : '?l=en'}#${b.id}-${c[0]}`, T[l].all, T[l].allp]];
  });
};
const look = async () => {
  const text = q.value, my = ++want, l = lang(), t = T[l];
  if (!text.trim()) return void out.replaceChildren();
  try { await load(); } catch { if (my === want) out.innerHTML = `<p class="none">${t.fail}</p>`; return; }
  const { ids, alarm } = find(text), refs = await bible(text); if (my !== want) return;   // a newer letter has been typed
  const rows = refs.length ? refs.slice(0, 6) : [...(ids || []).map(i => list.get(i)).filter(Boolean).map(x => [l === 'en' && x.at || x.to, x[l][0], [t.kind[x.kind], x[l][1]].filter(Boolean).join(' · ')])];
  out.innerHTML = (alarm ? `<p class="sos">${t[alarm]}</p>` : '') + (rows.length ? `<ul>${rows.map(([to, a, b]) => `<li><a href="${esc(to)}"><b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}</a></li>`).join('')}</ul>` : ids ? `<p class="none">${t.none}</p>` : '');
};
const hint = () => { q.placeholder = T[lang()].hint; if (q.value) look(); };
q.addEventListener('focus', () => load().catch(() => {}), { once: true });
q.addEventListener('input', look);
form.addEventListener('submit', async e => { e.preventDefault(); await look(); out.querySelector('a')?.focus(); });
new MutationObserver(hint).observe(R, { attributes: true, attributeFilter: ['lang'] });
hint();
}
