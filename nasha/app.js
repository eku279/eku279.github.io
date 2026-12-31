/* The church's name and its list stand only in the link, after #. A browser doesn't send that part to anybody, and nothing is saved.
   Form of the link: /nasha/#<name|town in base64url>.<two letters for each page>      #edit=<the same> opens it for changes */
{
const HOME = 'https://eku279.github.io/nasha/', MAX = 8, $ = i => document.getElementById(i), R = document.documentElement;
const ALL = SHELF.flatMap(g => g[1]), BY = Object.fromEntries(ALL.map(p => [p[0], p]));
const en = () => R.dataset.lang === 'en', T = (u, e) => en() ? e : u, esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
const both = (u, e) => `<u-a>${u}</u-a><e-n>${e}</e-n>`;

/* A name only: this page stands on Edison's address, so nobody may use it to spread links, phone numbers or bank details. */
const tidy = (s, n) => s.normalize('NFC').replace(/\p{Cf}/gu, '').replace(/[\p{C}\p{Z}|]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const SAME = Object.fromEntries([...'авекмнорстухіјѕ'].map((c, i) => [c, 'abekmhopctyxijs'[i]]));   // Cyrillic letters that look like Latin ones
const bad = raw => {
  const s = raw.normalize('NFKC').toLowerCase(), latin = s.replace(/./gu, c => SAME[c] || c);
  if (/[^\p{Script=Cyrillic}a-z0-9 «»“”„"'’ʼ().,:;№&!?+/–—-]/u.test(raw.normalize('NFC').toLowerCase()) || /\p{M}/u.test(raw.normalize('NFC'))) return true;   // only letters, digits and the usual signs
  if (s.split(/[^\p{L}]+/u).some(w => /[a-z]/.test(w) && /\p{Script=Cyrillic}/u.test(w))) return true;   // one word in two alphabets
  if (/www|https?|\/\/|(?<!\b(?:st|mt))\.\s?[a-z]{2,}|\.\s?(?:рф|укр|бел|орг|ком)(?!\p{L})/u.test(s) || /[\p{L}\d]\s?\.\s?(?:com|me|co|cc|ee|be|top|xyz|app|bio|pro)(?!\p{L})/u.test(latin)) return true;   // addresses
  let years = 0;
  if (s.replace(/(?<!\d)(?:1[89]|20)\d\d(?!\d)/g, y => (++years > 2 ? y : '')).replace(/\D/g, '').length > 6) return true;   // phone, card and account numbers; one or two years are fine
  return /грош|гривн|грн|переказ|перекаж|картк|рахун|донат|пожертв|надішл|надсил|скиньте|реквізит|монобанк|приват|біткоїн|крипт|деньг|перевод|money|donat|paypal|zelle|iban|\bpay|\bcard|\bbank|bitcoin|crypto|usdt|\bsend\b|telegram|телеграм|whatsapp|ватсап|viber|вайбер|instagram|інстаграм|подзвон|зателефон/u.test(s);
};
const pack = (n, c, ids) => btoa(String.fromCharCode(...new TextEncoder().encode(c ? n + '|' + c : n))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + '.' + ids.join('');
const unpack = h => {
  const m = h.match(/^([\w-]*)\.((?:[a-z][a-z0-9])+)$/);
  if (!m) return null;
  let n = '', c = '';
  try { [n = '', c = ''] = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt())).split('|'); } catch {}
  n = tidy(n, 50); c = tidy(c, 30);
  if (bad(n) || bad(c)) n = c = '';
  const ids = [...new Set(m[2].match(/../g))].filter(i => BY[i]).slice(0, MAX);
  return ids.length ? { n, c, ids } : null;
};
/* The address of a page in the reader's language. Pages with an English version of their own have it under en/, and /books/ has its Ukrainian one under uk/. */
const TWINS = ['/topics/', '/koly/', '/catechism/', '/chytannia/', '/english/'];
const go = p => p[1] === '/books/' ? T('/books/uk/', '/books/') : p[1] + T('', TWINS.includes(p[1]) ? 'en/' : '?l=en');
const share = (key, printed) => HOME + (printed ? '?qr' + T('', '&l=en') : T('', '?l=en')) + '#' + key;
const leaf = p => `<b>${both(p[4], p[5])}</b><span>${both(p[6], p[7])}</span><small>${both(p[8], p[9])}</small>`, look = p => `style="--c:${p[2]};--l:${p[3]}"`;
const qr = t => { const q = qrcode(0, 'M'); q.addData(t, 'Byte'); q.make(); return q; };
const svg = t => { const q = qr(t), n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`; return `<svg viewBox="0 0 ${n + 8} ${n + 8}" role="img" aria-label="QR" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n + 8}v${n + 8}H0z"/><path d="${d}"/></svg>`; };

let ids = [], mode = '', data = null;
$('sets').innerHTML = SETS.map((s, i) => `<button type="button" data-set="${i}">${both(...s[0])}</button>`).join('');
$('shelf').innerHTML = SHELF.map(([h, ps]) => `<h3 class="group">${both(...h)}</h3><ul class="leaves">${ps.map(p => `<li><button type="button" class="leaf" data-id="${p[0]}" aria-pressed="false" ${look(p)}>${leaf(p)}</button><a class="see" href="${p[1]}" target="_blank" rel="noopener" data-see="${p[0]}">${both(`Прочитати<span class="vh">: ${p[6]}</span>`, `Read it<span class="vh">: ${p[7]}</span>`)}</a></li>`).join('')}</ul>`).join('');

const link = () => { const n = tidy($('n').value, 50), c = tidy($('c').value, 30); return n && ids.length && !bad(n) && !bad(c) ? pack(n, c, ids) : ''; };
const sheet = (n, c, list, url) => {
  const size = Math.max(n.length, c.length + 6), long = size > 32 ? ' long xl' : size > 16 ? ' long' : '', name = esc(n) || T('Безкоштовні сторінки', 'Free pages'), q = svg(url), at = c ? `<p>${esc(c)}</p>` : '';
  $('sheet').innerHTML = `<div class="a4${long}"><h2>${name}</h2><p class="t">${c ? esc(c) + '. ' : ''}${T('Безкоштовні сторінки, які ми радимо:', 'Free pages we recommend:')}</p><ul class="${list.length < 7 ? 'few' : ''}">${list.map(i => `<li style="--c:${BY[i][2]}">${T(BY[i][4], BY[i][5])}</li>`).join('')}</ul><div class="q"><div>${q}</div><p>${T('Наведіть камеру телефону на код', 'Point your phone’s camera at the code')}</p></div><p class="f">${T('Безкоштовно, без реєстрації. Сторінки веде Едісон Ву, християнський місіонер в Одесі. Тексти створено за допомогою ШІ.', 'Free, without signing up. The pages are run by Edison Wu, a Christian missionary in Odesa. The texts were made with the help of AI.')}</p></div>
<div class="cards">${`<div class="card${long}"><div>${q}</div><div><b>${name}</b>${at}<p>${T('Біблія, підтримка й допомога. Безкоштовно.', 'The Bible, support and help. Free.')}</p></div></div>`.repeat(10)}</div>`;
};
const draw = () => {
  document.querySelectorAll('[data-id]').forEach(b => { const k = ids.indexOf(b.dataset.id); b.setAttribute('aria-pressed', k >= 0); b.querySelector('.num')?.remove(); if (k >= 0) b.insertAdjacentHTML('beforeend', `<i class="num" style="font-style:normal">${k + 1}</i>`); });
  const n = tidy($('n').value, 50), c = tidy($('c').value, 30), key = link();
  $('err').hidden = !(bad(n) || bad(c));
  $('count').textContent = T(`Обрано ${ids.length} з ${MAX}`, `${ids.length} of ${MAX} chosen`);
  $('out').hidden = !key; $('none').hidden = !!key;
  $('say').textContent = '';
  if (key) { $('code').innerHTML = svg(share(key, true)); $('open').href = location.pathname + T('', '?l=en') + '#' + key; $('url').textContent = share(key); sheet(n, c, ids, share(key, true)); }
};
const words = () => {
  const v = mode === 'view';
  document.title = v ? T('Сторінки, які радить церква', 'Pages a church recommends') : T('Сторінка вашої церкви: одне посилання й один плакат', 'A page for your church: one link and one poster');
  $('h').textContent = v ? (data.n || T('Сторінки для тебе', 'Pages for you')) : T('Сторінка вашої церкви', 'A page for your church');
  $('lead').textContent = v ? (data.c ? data.c + '. ' : '') + T('Безкоштовні сторінки, які радить ця церква. Обери, що зараз потрібно.', 'Free pages this church recommends. Choose what you need now.') : T('Оберіть кілька безкоштовних сторінок для людей вашої церкви. Вийде одна проста сторінка з назвою церкви, посилання на неї й плакат із QR-кодом. Реєструватися не треба, і ніхто не бачить, що ви обрали.', 'Choose a few free pages for your people. You get one simple page with your church’s name, a link to it and a poster with a QR code. There is no sign-up, and nobody sees what you chose.');
  $('who').textContent = v ? T('Цю добірку склали за допомогою безкоштовного інструмента. Самі сторінки веде Едісон Ву, християнський місіонер в Одесі. Реєструватися чи платити ніде не треба. Тексти створено за допомогою ШІ.', 'This list was put together with a free tool. The pages themselves are run by Edison Wu, a Christian missionary in Odesa. You never need to sign up or pay. The texts were made with the help of AI.') : T('Едісон Ву, християнський місіонер в Одесі. Назва церкви й ваш вибір є тільки в самому посиланні: сайт їх не зберігає й не отримує. Кожен, хто має посилання, бачить назву, тож не пишіть того, чого не варто показувати. Тексти сторінок створено за допомогою ШІ.', 'Edison Wu, a Christian missionary in Odesa. The church’s name and your choice are only in the link itself: the site doesn’t save or receive them. Anyone with the link sees the name, so don’t write anything you wouldn’t show. The texts of the pages were made with the help of AI.');
  $('from').hidden = !v || !data.n;
  document.querySelectorAll('[data-go]').forEach(e => { e.href = go(BY[e.dataset.go]); }); document.querySelectorAll('[data-see]').forEach(e => { e.href = go(BY[e.dataset.see]); });
  $('lang').textContent = en() ? 'Українська' : 'English';
  if (v) sheet(data.n, data.c, data.ids, share(pack(data.n, data.c, data.ids), true)); else draw();
};
const lang = l => { R.dataset.lang = R.lang = l; words(); };
const open = () => {
  const h = location.hash.slice(1), edit = h.startsWith('edit='), d = unpack(edit ? h.slice(5) : h);
  if (h === 'done' && mode === 'make') return;
  data = d; mode = d && !edit ? 'view' : 'make';
  $('make').hidden = mode !== 'make'; $('view').hidden = $('again').hidden = mode !== 'view';
  if (mode === 'view') { $('list').innerHTML = d.ids.map(i => `<li><a class="leaf" data-go="${i}" href="${BY[i][1]}" ${look(BY[i])}>${leaf(BY[i])}</a></li>`).join(''); $('edit').href = '#edit=' + h; }
  else { ids = d ? d.ids : []; $('n').value = d ? d.n : ''; $('c').value = d ? d.c : ''; }
  words();
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-id]'), s = e.target.closest('[data-set]');
  if (b) { const k = ids.indexOf(b.dataset.id); if (k >= 0) ids.splice(k, 1); else if (ids.length < MAX) ids.push(b.dataset.id); else { draw(); $('count').textContent = T('Вісім уже обрано. Приберіть одну, щоб додати іншу.', 'Eight are chosen. Remove one to add another.'); return; } draw(); }
  if (s) { const x = SETS[s.dataset.set]; ids = [...x[1]]; draw(); $('count').textContent = T(`«${x[0][0]}»: ${ids.length} з ${MAX}`, `“${x[0][1]}”: ${ids.length} of ${MAX}`); }
  if (e.target.closest('[data-go]') && en()) try { localStorage.setItem('site-lang', 'en'); } catch {}
});
$('n').oninput = $('c').oninput = draw;
$('next').onclick = e => { e.preventDefault(); $('done').scrollIntoView(); $('done').focus({ preventScroll: true }); };
$('lang').onclick = () => { const l = en() ? 'uk' : 'en'; try { localStorage.setItem('site-lang', l); } catch {} lang(l); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('url').textContent); $('say').textContent = T('Скопійовано.', 'Copied.'); } catch { getSelection().selectAllChildren($('url')); $('say').textContent = T('Скопіюйте посилання внизу вручну.', 'Copy the link below by hand.'); } };
$('print').onclick = () => window.print();
$('png').onclick = () => {
  const q = qr(share(link(), true)), n = q.getModuleCount(), k = Math.ceil(1200 / (n + 8)), c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = c.height = k * (n + 8); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.width); x.fillStyle = '#000';
  for (let y = 0; y < n; y++) for (let i = 0; i < n; i++) if (q.isDark(y, i)) x.fillRect((i + 4) * k, (y + 4) * k, k, k);
  const a = document.createElement('a'); a.download = 'qr-tserkva.png'; a.href = c.toDataURL('image/png'); a.click();
};
addEventListener('hashchange', () => { open(); scrollTo(0, 0); });
let l; try { l = localStorage.getItem('site-lang'); } catch {} if (/[?&]l=en\b/.test(location.search) || l === 'en') R.dataset.lang = R.lang = 'en';
open();
/* On the church's own page no "Where to go next": it shows only what the church chose. The visit counter gets the address without the part after #. */
const more = Object.assign(document.createElement('script'), { src: mode === 'view' ? '/count.js' : '/next.js' });
more.dataset.page = 'nasha'; document.head.append(more);
}
