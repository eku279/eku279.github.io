/* Small games for the chapter devotionals, in Ukrainian and English. Used by chapters/ and games/road/.
     <div data-remember="ruth 1"></div>   two buttons under the verses: build the verse, fading verse
     <div data-lamp="ruth 1"></div>       the lamp for this chapter, and the two games on its whole book
     <script src="/chapters/games.js" defer></script>, and window.siteGames?.() after each time the page draws itself.
   The games read data/<book>.json, so new chapters need no work here. Verses are shown word for word.
   Rules to keep: no points, no streaks, nothing is lost by a wrong tap. A chapter about grief or violence makes no sound (QUIET),
   and the chapters in HARD are left out of the two games on a whole book.
   Lit lamps stay in the reader's own browser: localStorage "chapters-lit" = { ruth: [1, 2] }. */
{
const ROOT = new URL('..', document.currentScript.src).href; // the site's own address, also in a copy that lives somewhere else
const T = {
  uk: { remember: 'Запам’ятай вірш', rememberP: 'Дві короткі гри з віршами цього розділу.', build: 'Склади вірш', fade: 'Вірш, що зникає', order: 'Що було спочатку?', which: 'З якого це розділу?',
    light: 'Засвітити лампу цього розділу', lit: 'Лампа світиться', litP: 'Її видно на твоїй дорозі.', lampP: 'Розділ прочитано? Засвіти його лампу. Її видно тільки в цьому браузері.', off: 'Погасити', road: 'Подивитися на дорогу', bookGames: b => `Ігри: ${b}`, psGames: 'Гра до Псалмів',
    close: 'Закрити', pickV: 'Який вірш?', verse: 'Вірш',
    buildP: 'Торкайся частин вірша по черзі, від першої до останньої.', notYet: 'Ще не ця частина. Прочитай уголос те, що вже є.', hint: 'Подивись на частину в золотій рамці.', undo: 'Крок назад',
    built: 'Вірш складено. Прочитай його вголос ще раз.', again: 'Ще раз', other: 'Інший вірш', toFade: 'Тепер напам’ять', done: 'Готово',
    fadeP: ['Прочитай вірш уголос. Потім сховай кілька слів.', 'Прочитай ще раз і назви також сховані слова. Забулося слово? Торкнися лінії.', 'Сховано половину. Читай уголос.', 'Залишилося кілька слів.', 'Тепер скажи весь вірш напам’ять. А тоді відкрий його й порівняй.'],
    hide: 'Сховати кілька слів', hideAll: 'Сховати решту', show: 'Відкрити вірш', shown: 'Порівняй із тим, що вдалося пригадати. Можна повернутися до цього вірша завтра.', hidden: 'сховане слово',
    orderP: 'Торкнися того, що сталося найраніше, а потім наступного.', later: 'Це було пізніше. Що сталося раніше?', ordered: 'Усе в правильному порядку.', more: 'Інші розділи', read: 'Читати розділ',
    whichP: 'Прочитай вірш і вибери розділ, з якого він узятий.', help: 'Підказка', no: 'Цей розділ про інше:', yes: 'Так, це', nxt: 'Далі', whichDone: 'Кінець гри. Який із цих розділів хочеться прочитати?', of: (a, b) => `${a} з ${b}`, wait: 'Завантаження…', fail: 'Не вдалося завантажити текст. Спробуй ще раз.', ver: 'переклад Огієнка' },
  en: { remember: 'Remember this verse', rememberP: 'Two short games with the verses of this chapter.', build: 'Build the verse', fade: 'Fading verse', order: 'What came first?', which: 'Which chapter?',
    light: 'Light a lamp for this chapter', lit: 'The lamp is lit', litP: 'You can see it on your road.', lampP: 'Have you read the chapter? Light a lamp for it. Only this browser shows it.', off: 'Put it out', road: 'See the road', bookGames: b => `Games on ${b}`, psGames: 'A game on the Psalms',
    close: 'Close', pickV: 'Which verse?', verse: 'Verse',
    buildP: 'Tap the parts of the verse in order, from first to last.', notYet: 'Not that part yet. Read aloud what you have so far.', hint: 'Look at the part with the gold border.', undo: 'One step back',
    built: 'The verse is whole. Read it aloud once more.', again: 'Again', other: 'Another verse', toFade: 'Now from memory', done: 'Done',
    fadeP: ['Read the verse aloud. Then hide a few words.', 'Read it again and say the hidden words too. Forgot one? Tap the line.', 'Half of it is hidden. Read aloud.', 'Only a few words are left.', 'Now say the whole verse from memory. Then open it and compare.'],
    hide: 'Hide a few words', hideAll: 'Hide the rest', show: 'Open the verse', shown: 'Compare it with what you remembered. You can come back to this verse tomorrow.', hidden: 'hidden word',
    orderP: 'Tap what happened first, then what came next.', later: 'That came later. What happened before it?', ordered: 'Everything is in order.', more: 'Other chapters', read: 'Read chapter',
    whichP: 'Read the verse and choose the chapter it comes from.', help: 'Hint', no: 'That chapter is about something else:', yes: 'Yes, this is', nxt: 'Next', whichDone: 'That was the last one. Which of these chapters would you like to read?', of: (a, b) => `${a} of ${b}`, wait: 'Loading…', fail: 'The text could not be loaded. Please try again.', ver: 'Berean Standard Bible' },
};
/* Books that tell a story, with the chapters that follow one another in time. */
const STORY = { genesis: [1, 50], exodus: [1, 19], numbers: [10, 24], joshua: [1, 11], judges: [2, 16], ruth: [1, 4], '1-samuel': [1, 30], '2-samuel': [1, 20], '1-kings': [1, 22], '2-kings': [1, 25], ezra: [1, 10], nehemiah: [1, 8], esther: [1, 8], daniel: [1, 6], jonah: [1, 4], matthew: [1, 28], mark: [1, 16], luke: [1, 24], john: [1, 21], acts: [1, 28] };
const HARD = { genesis: [4, 6, 7, 19, 34, 38], numbers: [16, 25, 31], judges: [9, 11, 19, 20, 21], '1-samuel': [15, 22, 31], '2-samuel': [11, 12, 13, 18], '2-kings': [6, 10, 25], '2-chronicles': [21, 28, 36], psalms: [88, 109, 137], ezekiel: [16, 23], hosea: [1], esther: [9], jeremiah: [20, 38, 39, 52] };
const QUIET = /\b(kill|murder|rape|dead|die[sd]?\b|dying|death|grie[fv]|mourn|weep|wept|tears|slaughter|violen|siege|bur(y|ied)|crucif|suffer|lament|blood|war\b|battle|army|despair|widow)/i;
const NONE = ['job', 'lamentations']; // no games on the whole book

const lang = () => (document.documentElement.lang === 'uk' ? 'uk' : 'en'), t = () => T[lang()];
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids.filter(k => k != null && k !== false)); return e; };
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const kept = {}, get = f => (kept[f] ||= fetch(ROOT + 'chapters/data/' + f + '.json').then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { delete kept[f]; throw e; }));
const num = c => (lang() === 'uk' && c.lu) || c.c, name = (B, c) => `${B[lang()]} ${num(c)}`;
/* One verse: Ohienko's psalms can be a range (“146–147”, “9:1–21”), and some of his verses stand in another chapter and bring its number along (“4:14”). */
const ref = (B, c, v) => `${B[lang()]} ${`${v}`.includes(':') ? v : `${`${num(c)}`.split(/[:–]/)[0]}:${v}`}`;
const first = s => (s.match(/^.+?[.!?]["”»]?(?= |$)/) || [s])[0];

/* ---------- lamps ---------- */
const KEY = 'chapters-lit';
const lamps = {
  all() { try { const x = JSON.parse(localStorage.getItem(KEY)); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch { return {}; } },
  has: (b, c) => (lamps.all()[b] || []).includes(c),
  set(b, c, on) { const x = lamps.all(), s = new Set(x[b] || []); on ? s.add(c) : s.delete(c); if (s.size) x[b] = [...s].sort((p, q) => p - q); else delete x[b]; try { localStorage.setItem(KEY, JSON.stringify(x)); } catch {} },
  clear() { try { localStorage.removeItem(KEY); } catch {} },
};
const lampArt = on => `<svg viewBox="0 0 48 64" width="48" height="64" aria-hidden="true">${on ? '<circle cx="24" cy="36" r="23" fill="#f4c443" opacity=".22"/>' : ''}<path d="M17 14a7 7 0 0 1 14 0" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 22l5-7h14l5 7z" fill="currentColor"/><path d="M14 24h20v24H14z" fill="${on ? '#f4c443' : 'none'}" stroke="currentColor" stroke-width="3"/>${on ? '<path d="M24 29c5 6 5 13 0 15-5-2-5-9 0-15z" fill="#fff6d8"/>' : ''}<path d="M10 48h28v6H10z" fill="currentColor"/></svg>`;

/* ---------- soft sounds, from /sounds.js, only if the reader keeps them on ---------- */
if (!window.Sounds) document.head.append(el('script', { src: ROOT + 'sounds.js' }));
const fx = (n, quiet) => { if (!quiet) window.Sounds?.play(n); };
const still = q => body.toggleAttribute('data-still', !!q);   // chapters without sounds get no tick on iPhones either (/buzz.js)
const quietOf = (B, c) => NONE.includes(B.id) || (HARD[B.id] || []).includes(c.c) || QUIET.test([c.en.title, c.en.story, c.en.main].join(' '));

/* ---------- the window the games open in ---------- */
let box, body, head, back;
function shell() {
  if (box) return;
  document.head.append(el('style', { textContent: `
.cg{border:0;padding:0;margin:auto;width:min(720px,100%);max-width:100%;height:min(860px,100%);height:min(860px,100dvh);max-height:100%;background:#0b2a1b;color:#eef5e9;font:400 17px/1.55 Geologica,system-ui,sans-serif;color-scheme:dark}
.cg::backdrop{background:#06170ee6}@media(min-width:760px) and (min-height:760px){.cg{border-radius:26px}}
.cg>div{height:100%;display:flex;flex-direction:column}.cg header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;border-bottom:1px solid #2b4c35}
.cg header h2{font-size:19px;line-height:1.2;margin:0}.cg header p{margin:0;font-size:15px;color:#a9bfae}
.cg button{font:inherit;color:inherit;cursor:pointer}.cg :focus-visible{outline:3px solid #f4c443;outline-offset:3px}
.cg .x{flex:none;border:2px solid #a9bfae;background:none;border-radius:999px;min-height:44px;padding:0 16px;font-size:15px}
.cg main{flex:1;overflow:auto;padding:18px;display:flex;flex-direction:column;gap:16px;overscroll-behavior:contain}
.cg footer{padding:10px 18px;border-top:1px solid #2b4c35;color:#a9bfae}.cg main p{margin:0}.cg .say{min-height:3.1em;color:#cfe0d2}.cg .big{font-size:clamp(20px,5.4vw,25px);line-height:1.5;margin:0;text-wrap:pretty}
.cg .slot{min-height:4.2em;border-bottom:2px solid #2b4c35;padding-bottom:14px}.cg .ref{color:#a9bfae;font-size:15px}
.cg .chips{display:flex;flex-wrap:wrap;gap:10px}.cg .chips button{border:2px solid #4b7359;background:#17452e;border-radius:14px;min-height:48px;padding:9px 15px;font-size:18px;line-height:1.3;text-align:start}
.cg .chips .no{border-style:dashed;border-color:#a9bfae;opacity:.7}.cg .chips .gold,.cg .cards .gold{border-color:#f4c443;opacity:1}
.cg .acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:auto;padding-top:10px}.cg .acts>*,.cg .go{display:inline-flex;align-items:center;justify-content:center;border:2px solid #a9bfae;background:none;color:#eef5e9;text-decoration:none;border-radius:999px;min-height:50px;padding:8px 20px;font-weight:600;font-size:16px;line-height:1.2}
.cg .acts .go{background:#f4c443;border-color:#f4c443;color:#13281b}
.cg .hid{border:0;background:none;padding:0;border-radius:0;color:transparent;border-bottom:3px solid #6f9a7c;line-height:1.1;font-size:1em}.cg .hid.peek{color:#f4c443}
.cg .cards{display:grid;gap:10px;margin:0;padding:0;list-style:none}.cg .cards button,.cg .cards .set{width:100%;text-align:start;border:2px solid #4b7359;background:#17452e;border-radius:16px;padding:12px 16px;display:grid;gap:3px;line-height:1.4}
.cg .cards b{font-weight:600;font-size:18px}.cg .cards span{font-size:16px;color:#cfe0d2}.cg .cards .set{background:none;border-color:#f4c443}.cg .cards .no{border-style:dashed;opacity:.7}.cg .cards a{color:#f4c443}
.cg .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.cg .row button{border:2px solid #4b7359;background:none;border-radius:999px;min-height:44px;padding:0 15px;font-size:16px}.cg .row [aria-pressed=true]{background:#eef5e9;color:#13281b;border-color:#eef5e9;font-weight:600}
.cgb{display:grid;gap:12px;margin-top:26px;padding-top:22px;border-top:1px solid var(--line,#cfdfc6)}.cgb[data-lamp]{border:0;margin:0;padding:0}.cgb p{margin:0;font-size:17px!important;line-height:1.5!important}.cgb h3{margin:0}.cgb .two{display:flex;flex-wrap:wrap;gap:10px}
.cgb button,.cgb .two a{display:inline-flex;align-items:center;font:600 16px/1.2 Geologica,system-ui,sans-serif;min-height:50px;padding:8px 20px;border-radius:999px;border:2px solid var(--link,#14482c);background:none;color:var(--link,#14482c);cursor:pointer;text-decoration:none}
.cgb .gold{background:#f4c443;border-color:#f4c443;color:#13281b}.cgb .lamp{display:flex;gap:16px;align-items:center;color:var(--link,#14482c)}.cgb .lamp>div{display:grid;gap:10px;color:var(--ink,#13281b)}.cgb .lamp svg{flex:none}
@media(prefers-reduced-motion:no-preference){.cg .soft{animation:cgin .35s ease-out}@keyframes cgin{from{opacity:0;transform:translateY(6px)}}}` }));
  head = el('div'); body = el('main');
  const x = el('button', { className: 'x', type: 'button', onclick: () => box.close() });
  box = el('dialog', { className: 'cg' }, el('div', {}, el('header', {}, head, x), body));
  box.x = x; box.addEventListener('close', () => { if (box.open) return; body.replaceChildren(); back?.focus?.({ preventScroll: true }); box.after_?.(); });
  document.body.append(box);
}
const screen = (...kids) => { body.replaceChildren(...kids.filter(Boolean)); body.scrollTop = 0; };
const title = (h, p) => { head.replaceChildren(el('h2', { textContent: h, id: 'cg-h' }), el('p', { textContent: p })); box.setAttribute('aria-labelledby', 'cg-h'); };
const acts = (...b) => el('div', { className: 'acts' }, ...b.filter(Boolean));
const btn = (text, fn, go) => el('button', { type: 'button', textContent: text, className: go ? 'go' : '', onclick: fn });
const note = text => el('p', { className: 'say', textContent: text, role: 'status' });

async function open(book, chapter, game, after) {
  shell(); window.Sounds?.warm(); if (window.Sounds && !box.sfx) { box.sfx = Sounds.button(); body.after(el('footer', {}, box.sfx)); } back = document.activeElement; box.after_ = after; box.x.textContent = t().close; title(t()[game], '');
  screen(el('p', { textContent: t().wait })); if (!box.open) box.showModal();
  try { const B = await get(book); if (!box.open) return; if (game === 'order') order(B); else if (game === 'which') which(B); else { const c = B.ch.find(c => c.c === +chapter); if (!c) throw 0; (game === 'fade' ? fade : build)(B, c, 0); } }
  catch { screen(el('p', { textContent: t().fail }), acts(btn(t().again, () => open(book, chapter, game, after), true))); }
}

/* ---------- build the verse ---------- */
/* A short verse is cut into words, a long one into at most ten parts, at commas where possible. */
const SMALL = /^(і|й|та|а|в|у|з|із|зо|зі|до|на|не|що|як|бо|за|від|по|над|під|при|про|щоб|the|a|an|of|to|in|and|or|for|with|my|your|his|he|is|are|be|on|from|not|that|by|at|i|you|will|who|when)$/i;
function cut(text) {
  const w = text.trim().split(/\s+/).reduce((a, x) => (/^[—–-]+$/.test(x) && a.length ? a[a.length - 1] += ' ' + x : a.push(x), a), []), n = w.length;
  if (n <= 9) return w;
  const k = Math.min(10, Math.max(6, Math.round(n / 2.6))), aim = n / k, INF = 1e9, D = Array.from({ length: k + 1 }, () => Array(n + 1).fill(INF)), F = D.map(r => r.map(() => 0)); D[0][0] = 0;
  const end = i => (i === n ? 0 : /[,.;:!?—”»…]$/.test(w[i - 1]) ? -aim : SMALL.test(w[i - 1]) ? aim * 1.6 : aim * .4);
  for (let j = 1; j <= k; j++) for (let i = j; i <= n; i++) for (let p = j - 1; p < i; p++) { const v = D[j - 1][p] + (i - p - aim) ** 2 + end(i); if (v < D[j][i]) { D[j][i] = v; F[j][i] = p; } }
  const out = []; for (let j = k, i = n; j; i = F[j][i], j--) out.unshift(w.slice(F[j][i], i).join(' '));
  return out;
}
const verses = c => c[lang()].v;
function choose(B, c, i, game) { const v = verses(c); return v.length > 1 && el('div', { className: 'row' }, el('span', { textContent: t().pickV }), ...v.map((x, k) => { const b = el('button', { type: 'button', textContent: x[0], onclick: () => game(B, c, k) }); b.setAttribute('aria-pressed', k === i); b.setAttribute('aria-label', `${t().verse} ${x[0]}`); return b; })); }
function build(B, c, i) {
  const [n, text] = verses(c)[i], parts = cut(text), got = [], q = quietOf(B, c); let miss = 0, left = shuffle(parts.map((p, k) => k)); if (parts.length > 2 && left.every((x, k) => x === k)) left = left.reverse();
  still(q); title(t().build, ref(B, c, n));
  const say = note(t().buildP), slot = el('p', { className: 'big slot', lang: lang() }), chips = el('div', { className: 'chips' }), undo = btn(t().undo, () => { left.push(got.pop()); miss = 0; draw(); });
  const draw = () => {
    slot.textContent = got.map(k => parts[k]).join(' ') || ' '; undo.hidden = !got.length; undo.style.display = got.length ? '' : 'none';
    chips.replaceChildren(...left.map(k => el('button', { type: 'button', textContent: parts[k], onclick: e => tap(k, e.currentTarget) })));
  };
  const tap = (k, b) => {
    const want = got.length;
    if (parts[k] !== parts[want]) { fx('wrong', q); b.classList.add('no'); say.textContent = ++miss > 1 ? t().hint : t().notYet; if (miss > 1) chips.children[left.findIndex(x => parts[x] === parts[want])].classList.add('gold'); return; }
    if (k !== want) left[left.indexOf(want)] = k; // the same word stands twice in the verse
    left.splice(left.indexOf(k), 1); got.push(want); miss = 0; say.textContent = t().buildP; draw(); fx(left.length ? 'tap' : 'right', q);
    if (left.length) (chips.children[0]).focus({ preventScroll: true });
    else { const go = btn(t().toFade, () => fade(B, c, i), true); screen(el('p', { className: 'big soft', textContent: text }), el('p', { className: 'ref', textContent: `${ref(B, c, n)}, ${t().ver}` }), note(t().built), choose(B, c, i, build), acts(go, btn(t().again, () => build(B, c, i)), btn(t().done, () => box.close()))); go.focus({ preventScroll: true }); }
  };
  draw(); screen(choose(B, c, i, build), say, slot, chips, acts(undo));
}

/* ---------- fading verse ---------- */
function fade(B, c, i) {
  const [n, text] = verses(c)[i], w = text.split(/(\s+)/), at = shuffle(w.map((x, k) => k).filter(k => /[\p{L}\p{N}]/u.test(w[k]))); let step = 0, all = false;
  still(quietOf(B, c)); title(t().fade, ref(B, c, n));
  const say = note(''), p = el('p', { className: 'big', lang: lang() }), row = el('div', { className: 'acts' });
  const draw = () => {
    const gone = new Set(all ? [] : at.slice(0, Math.round(at.length * step / 4)));
    p.replaceChildren(...w.map((x, k) => { if (!gone.has(k)) return x; const b = el('button', { type: 'button', className: 'hid', textContent: x, onclick: () => { const on = b.classList.toggle('peek'); b.setAttribute('aria-label', on ? x : t().hidden); } }); b.setAttribute('aria-label', t().hidden); return b; }));
    say.textContent = all ? t().shown : t().fadeP[step];
    const go = all ? btn(t().again, () => { all = false; step = 0; draw(); }, true) : step < 4 ? btn(step < 3 ? t().hide : t().hideAll, () => { step++; fx('page', quietOf(B, c)); draw(); }, true) : btn(t().show, () => { all = true; fx('right', quietOf(B, c)); draw(); }, true);
    row.replaceChildren(go, ...(all ? [btn(t().build, () => build(B, c, i)), btn(t().done, () => box.close())] : [])); if (body.contains(row)) go.focus({ preventScroll: true });
  };
  draw(); screen(choose(B, c, i, fade), say, p, el('p', { className: 'ref', textContent: `${ref(B, c, n)}, ${t().ver}` }), row);
}

/* ---------- what came first? ---------- */
const soft = B => B.ch.filter(c => !(HARD[B.id] || []).includes(c.c));
const inStory = B => { const r = STORY[B.id]; return r ? soft(B).filter(c => c.c >= r[0] && c.c <= r[1]) : []; };
const link = (B, c) => el('a', { href: `${ROOT}chapters/${B.id}-${c.c}/${lang() === 'uk' ? '' : 'en/'}`, textContent: `${t().read} ${num(c)}`, onclick: () => box.close() });
function order(B) {
  const pool = inStory(B), wide = Math.min(pool.length, 8), from = Math.random() * (pool.length - wide + 1) | 0, set = shuffle(pool.slice(from, from + wide)).slice(0, 4).sort((a, b) => a.c - b.c), L = lang(), q = set.some(c => quietOf(B, c)); let k = 0, miss = 0;
  still(q); title(t().order, B[L === 'uk' ? 'titleUk' : 'titleEn']);
  const say = note(t().orderP), done = el('ol', { className: 'cards' }), wait = el('ul', { className: 'cards' });
  const words = c => [el('b', { textContent: c[L].title }), el('span', { textContent: first(c[L].story) })];
  let mix = shuffle(set); if (mix.every((c, i) => c === set[i])) mix = mix.reverse();
  for (const c of mix) { const b = el('button', { type: 'button', onclick: () => {
    if (c !== set[k]) { fx('wrong', q); b.classList.add('no'); say.textContent = ++miss > 1 ? t().hint : t().later; if (miss > 1) wait.querySelector(`[data-c="${set[k].c}"]`).classList.add('gold'); return; }
    k++; miss = 0; fx(k < set.length ? 'tap' : 'right', q); b.parentNode.remove(); for (const x of wait.querySelectorAll('.no,.gold')) x.classList.remove('no', 'gold');
    done.append(el('li', { className: 'soft' }, el('div', { className: 'set' }, el('span', { textContent: name(B, c) }), ...words(c)))); say.textContent = t().orderP;
    if (k < set.length) { wait.querySelector('button').focus({ preventScroll: true }); return; }
    [...done.children].forEach((li, i) => li.firstChild.append(link(B, set[i]))); say.textContent = t().ordered; const go = btn(t().more, () => order(B), true); screen(say, done, acts(pool.length > 4 ? go : btn(t().again, () => order(B), true), btn(t().done, () => box.close())));
  } }, ...words(c)); b.dataset.c = c.c; wait.append(el('li', {}, b)); }
  screen(say, done, wait);
}

/* ---------- which chapter? ---------- */
function which(B) {
  const pool = soft(B).filter(c => c.en.v.length), L = lang(), set = shuffle(pool).slice(0, 5); let r = 0;
  const round = () => {
    const c = set[r], long = c[L].v.filter(v => v[1].split(/\s+/).length > 7), v = shuffle(long.length ? long : c[L].v)[0];
    const near = shuffle(pool.filter(x => x !== c && !x[L].v.some(w => w[1] === v[1]))).slice(0, 2), say = note(t().whichP), list = el('ul', { className: 'cards' }), row = acts(); let open_ = true;
    still(quietOf(B, c)); title(t().which, `${B[L === 'uk' ? 'titleUk' : 'titleEn']}, ${t().of(r + 1, set.length)}`);
    const help = btn(t().help, () => { say.textContent = c[L].story; });
    for (const x of [c, ...near].sort((a, b) => a.c - b.c)) { const b = el('button', { type: 'button', onclick: () => {
      if (!open_) return; if (x !== c) { fx('wrong', quietOf(B, c)); b.classList.add('no'); say.textContent = `${t().no} ${first(x[L].story)}`; return; }
      open_ = false; fx('right', quietOf(B, c)); b.classList.add('gold'); say.textContent = `${t().yes} ${ref(B, c, v[0])}.`; const go = btn(t().nxt, () => (++r < set.length ? round() : end()), true); row.replaceChildren(go); go.focus({ preventScroll: true });
    } }, el('b', { textContent: x[L].title }), el('span', { textContent: name(B, x) })); list.append(el('li', {}, b)); }
    row.append(help); screen(el('p', { className: 'big soft', textContent: v[1] }), say, list, row);
  };
  const end = () => { fx('done', set.some(c => quietOf(B, c))); title(t().which, B[L === 'uk' ? 'titleUk' : 'titleEn']); screen(note(t().whichDone), el('ul', { className: 'cards' }, ...set.sort((a, b) => a.c - b.c).map(c => el('li', {}, el('div', { className: 'set' }, el('b', { textContent: c[L].title }), link(B, c))))), acts(btn(t().again, () => which(B), true), btn(t().done, () => box.close()))); };
  round();
}

/* ---------- what a book offers, for the buttons ---------- */
/* chs: the chapter numbers that are ready */
const offers = (id, chs) => { if (NONE.includes(id)) return []; const ok = chs.filter(n => !(HARD[id] || []).includes(n)), s = STORY[id]; return [s && ok.filter(n => n >= s[0] && n <= s[1]).length > 2 && 'order', ok.length > 1 && 'which'].filter(Boolean); };

function lampBox(e) {
  const [id, n] = e.dataset.lamp.split(' '), c = +n, on = lamps.has(id, c), x = t();
  const flip = v => { lamps.set(id, c, v); if (v) get(id).then(B => { const x = B.ch.find(x => x.c === c); if (x) fx('flame', quietOf(B, x)); }).catch(() => {}); lampBox(e); e.querySelector('button').focus({ preventScroll: true }); };
  const kit = el('div', { className: 'lamp' }); kit.innerHTML = lampArt(on);
  kit.append(el('div', {}, el('h3', { textContent: on ? x.lit : x.light }), el('p', { textContent: on ? x.litP : x.lampP }), el('div', { className: 'two' }, el('button', { type: 'button', className: on ? '' : 'gold', textContent: on ? x.off : x.light.split(' ').slice(0, lang() === 'uk' ? 2 : 3).join(' '), onclick: () => flip(!on) }), el('a', { href: ROOT + 'games/road/', textContent: x.road }))));
  const books = el('div', { className: 'two' }); e.className = 'cgb'; e.replaceChildren(kit, books);
  get(id).then(B => { const o = offers(id, B.ch.map(c => c.c)); if (!o.length || !books.isConnected) return; books.before(el('h3', { textContent: id === 'psalms' ? x.psGames : x.bookGames(B[lang() === 'uk' ? 'titleUk' : 'titleEn']) })); books.append(...o.map(g => el('button', { type: 'button', textContent: x[g], onclick: () => open(id, null, g) }))); }).catch(() => {});
}
window.siteGames = () => {
  for (const e of document.querySelectorAll('[data-remember]:empty')) { shell(); const [id, n] = e.dataset.remember.split(' '), x = t(); e.className = 'cgb'; e.append(el('h3', { textContent: x.remember }), el('p', { textContent: x.rememberP }), el('div', { className: 'two' }, el('button', { type: 'button', textContent: x.build, onclick: () => open(id, n, 'build') }), el('button', { type: 'button', textContent: x.fade, onclick: () => open(id, n, 'fade') }))); }
  for (const e of document.querySelectorAll('[data-lamp]:empty')) { shell(); lampBox(e); }
};
/* on the road only the titles are known: a book of grief, a hard chapter or a sad title lights up in silence */
const flame = (id, n, title) => fx('flame', NONE.includes(id) || (HARD[id] || []).includes(n) || QUIET.test(title));
window.ChapterGames = { open, lamps, flame, offers, words: T, cut, ROOT };
window.siteGames();
}
