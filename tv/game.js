/* Big Screen Games. The TV shows the phone (cable, AirPlay or cast), so nothing here is secret: in "Back to the Screen" the guesser simply looks away.
   Each game is a function in PLAY. It draws the stage with show() and its buttons with acts(); the first button with "big" is also the space bar.
   The address says which game is open (#back, #riddles…), so the phone's own Back leads to the menu. */
const $ = id => document.getElementById(id), R = document.documentElement;
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch { return null; } };
let lang = (location.search.match(/[?&]l=(en|uk|zh)/) || [])[1]; try { lang ||= localStorage.getItem('site-lang'); } catch {}
if (!UI[lang]) lang = /^zh/.test(navigator.language) ? 'zh' : /^(uk|ru)/.test(navigator.language) ? 'uk' : 'en';
const ui = k => UI[lang][k], pic = (e, c = '') => `<i class="e ${c}">${e}</i>`;
const tri = (t, c = '') => `<div class="tri ${c}"><b lang="en">${t[0]}</b><span lang="uk">${t[1]}</span><span lang="zh">${t[2]}</span></div>`;
const line = t => `<span lang="en">${t[0]}</span> · <span lang="uk">${t[1]}</span> · <span lang="zh">${t[2]}</span>`;
const sound = (n, v) => window.Sounds?.play(n, v);

/* a new order each time, and nothing comes twice before everything has been seen, also on another evening */
const deck = (name, list) => () => {
  let left = store('tv-' + name); if (!Array.isArray(left) || !left.length || left.some(i => !(i < list.length))) left = shuffle(list.map((_, i) => i));
  const i = left.pop(); store('tv-' + name, left); return list[i];
};
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const next = { word: deck('words', [...THINGS, ...PEOPLE]), thing: deck('things', THINGS), riddle: deck('riddles', RIDDLES), pair: deck('pairs', PAIRS), line: deck('lines', LINEUPS), talk: deck('talks', TALKS) };

let score = store('tv-score'); if (!Array.isArray(score) || score.length !== 2 || !score.every(Number.isInteger)) score = [0, 0];
let timers = [], open = null;
const every = (ms, f) => { const t = setInterval(f, ms); timers.push(t); return t; }, later = (ms, f) => { const t = setTimeout(f, ms); timers.push(t); return t; };
const quiet = () => { timers.forEach(t => { clearInterval(t); clearTimeout(t); }); timers = []; };
const point = (t, n) => { score[t] = Math.max(0, score[t] + n); store('tv-score', score); document.querySelectorAll('[data-score="' + t + '"]').forEach(o => { o.textContent = score[t]; }); };

const show = html => { $('stage').className = 'stage'; $('stage').innerHTML = html; };
const button = (text, f, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.append(text); b.onclick = f; return b; };
const acts = (...list) => { const box = document.querySelector('.acts'); box.replaceChildren(...list.map(([text, f, cls]) => button(ui(text), f, cls))); };
const side = (scores, extra) => {
  const out = [button('☰ ' + ui('menu'), leave, 'home')];
  if (scores) SAY.team.forEach((t, i) => {
    const d = document.createElement('div'), o = document.createElement('output'), name = t[{ en: 0, uk: 1, zh: 2 }[lang]]; d.className = 'score t' + i; o.dataset.score = i; o.textContent = score[i];
    const less = button('−', () => point(i, -1)), more = button('+', () => { point(i, 1); sound('right'); });
    less.setAttribute('aria-label', ui('minus') + name); more.setAttribute('aria-label', ui('plus') + name); d.append(less, o, more); out.push(d);
  });
  if (extra) out.push(extra);
  out.push(Object.assign(document.createElement('div'), { className: 'acts' })); $('side').replaceChildren(...out);
};

const cards = (take, html) => {
  const seen = []; let at = -1;
  const draw = () => { show(html(seen[at])); acts(...(at ? [['prev', () => { at--; draw(); }]] : []), ['next', go, 'big']); };
  const go = () => { if (++at === seen.length) seen.push(take()); sound('page'); draw(); };
  go();
};

const PLAY = {
  back() {
    let team = 0;
    const ready = () => { quiet(); show(`<div class="fill">${pic('🙈', 'pic')}<div class="badge t${team}">${line(SAY.team[team])}</div>${tri(SAY.turn, 'small')}</div>`); acts(['next2', () => { team = 1 - team; ready(); }], ['start', run, 'big']); };
    const run = () => {
      const LONG = 60000, end = performance.now() + LONG; let n = 0;
      show(`<div class="clock"><i></i></div><div class="secs">60</div><div class="fill"></div>`);
      const box = document.querySelector('.fill'), bar = document.querySelector('.clock i'), secs = document.querySelector('.secs');
      const word = () => { const w = next.word(); box.innerHTML = pic(w[0], 'pic') + tri(w.slice(1)); };
      word(); acts(['skip', () => { sound('page'); word(); }], ['got', () => { n++; point(team, 1); sound('right'); word(); }, 'big']);
      every(100, () => {
        const left = Math.max(0, end - performance.now()); bar.style.transform = `scaleX(${left / LONG})`; secs.textContent = Math.ceil(left / 1000); if (left) return;
        quiet(); sound('done'); show(`<div class="fill">${tri(SAY.time)}<div class="badge t${team}">${line(SAY.team[team])}</div><div class="big-time">+${n}</div></div>`);
        team = 1 - team; acts();
        later(1200, () => acts(['next2', ready, 'big']));   // so that a late tap on "Got it" doesn't skip the result
      });
    };
    ready();
  },
  riddles() {
    const go = () => {
      const [k, p, ...t] = next.riddle(), n = [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(p)].length;
      show(`<div class="fill"><div class="kind">${line(KIND[k])}</div>${pic(p, 'rid')}<div class="slot"></div></div>`); document.querySelector('.rid').style.setProperty('--n', n * 1.32);
      acts(['skip', go], ['show', () => { document.querySelector('.slot').innerHTML = tri(t, 'small'); sound('flame'); acts(['next', go, 'big']); }, 'big']);
    };
    go();
  },
  hiding() {
    const COL = ['#D9381E', '#0B7A70', '#2F7FD0', '#FFC93C'];
    const go = () => {
      quiet(); const w = next.thing(); show(`<div class="hide">${pic(w[0])}<div class="sq">${Array.from({ length: 24 }, (_, i) => `<i style="background:${COL[(i + Math.floor(i / 6) * 2) % 4]}"></i>`).join('')}</div></div>`);
      const left = shuffle([...document.querySelectorAll('.sq i')]);
      const run = () => { every(1700, () => { left.pop()?.classList.add('o'); if (!left.length) quiet(); else sound('tap', .7); }); acts(['show', end], ['stop', () => { quiet(); acts(['show', end], ['go', run, 'big']); }, 'big']); };
      const end = () => { quiet(); left.splice(0).forEach(x => x.classList.add('o')); $('stage').classList.add('ans'); $('stage').insertAdjacentHTML('beforeend', `<div class="cap">${tri(w.slice(1), 'small')}</div>`); sound('flame'); acts(['next', go, 'big']); };
      later(500, () => left.pop().classList.add('o')); run();
    };
    go();
  },
  missing() {
    let round = 0;
    const draw = list => { const k = innerWidth > innerHeight ? Math.ceil(list.length / (list.length > 10 ? 3 : 2)) : 3; return `<div class="grid" style="--k:${k};--r:${Math.ceil(list.length / k) + .7}">${list.map(w => pic(w[0])).join('')}</div>`; };
    const go = () => {
      quiet(); const size = [6, 8, 10, 12][Math.min(3, Math.floor(round / 2))], list = shuffle(THINGS).slice(0, size), LONG = 6000 + size * 500, end = performance.now() + LONG; round++;
      show(`<div class="clock"><i></i></div><div class="fill"><div class="kind">${line(SAY.look)}</div>${draw(list)}</div>`); acts();
      every(100, () => {
        const left = Math.max(0, end - performance.now()); document.querySelector('.clock i').style.transform = `scaleX(${left / LONG})`; if (left) return;
        quiet(); const [gone, ...rest] = list; sound('page'); show(`<div class="fill"><div class="kind">${line(SAY.miss)}</div></div>`);
        later(1300, () => {
          show(`<div class="fill"><div class="kind">${line(SAY.miss)}</div>${draw(shuffle(rest))}</div>`);
          acts(['show', () => { show(`<div class="fill">${pic(gone[0], 'pic')}${tri(gone.slice(1))}</div>`); sound('flame'); acts(['next', go, 'big']); }, 'big']);
        });
      });
    };
    go();
  },
  either() {
    cards(next.pair, ([a, b]) => {
      const half = (x, c, arrow) => `<div class="${c}">${pic(x[0])}${tri(x.slice(1))}<div class="ar" aria-hidden="true">${arrow}</div></div>`;
      return `<div class="halves">${half(a, 'l', '←')}${half(b, 'r', '→')}</div>`;
    });
  },
  /* one screen after another, with a way back */
  lineup() { cards(next.line, ([e, t, ends]) => `<div class="fill">${pic(e, 'pic')}${tri(t, 'small')}<div class="kind">${line(ends)}</div></div>`); },
  talk() { cards(next.talk, ([e, ...t]) => `<div class="fill">${pic(e, 'pic')}${tri(t, 'small long')}</div>`); },
  newyear() {
    let city = store('tv-city'); if (!CITIES.some(c => c[0] === city)) city = 'dubai'; let test = 0, party = false;
    const box = document.createElement('div'); box.className = 'set';
    CITIES.forEach(([id, , t]) => { const b = button(t[{ en: 0, uk: 1, zh: 2 }[lang]], () => { city = id; test = 0; store('tv-city', id); mark(); start(); }); b.dataset.c = id; box.append(b); });
    const mark = () => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === city));
    side(false, box); mark();
    const moment = () => {   // the New Year of that city that comes next; for an hour after midnight, the one that has just come
      const [, h] = CITIES.find(c => c[0] === city), y = new Date(Date.now() + h * 36e5).getUTCFullYear(), just = Date.UTC(y, 0, 1) - h * 36e5;
      return Date.now() - just < 36e5 ? just : Date.UTC(y + 1, 0, 1) - h * 36e5;
    };
    const start = () => {
      quiet(); party = false; acts(['tryit', () => { test = Date.now() + 10400; start(); }]);
      const at = test || moment(), t = CITIES.find(c => c[0] === city)[2]; let old = null;
      const tick = () => {
        const s = Math.ceil((at - Date.now()) / 1000); if (s === old) return; old = s;
        if (s <= 0) { if (!party) { party = true; sound('done', s > -3 ? 1 : 0); cheer(); } return; }
        const p = n => String(n).padStart(2, '0'), h = Math.floor(s / 3600);
        if (s <= 10) { show(`<div class="big-time last">${s}</div>`); sound('tap', 1.5); return; }
        show(`<div class="fill">${tri(SAY.ny.map((x, i) => x.replace('$', t[i])), 'small')}<div class="big-time">${p(h)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}</div></div>`);
      };
      tick(); every(100, tick);
    };
    const cheer = () => {
      const c = ['#FFC93C', '#D9381E', '#8CC4FF', '#FFF9EC', '#25A898'], r = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
      show(Array.from({ length: 70 }, (_, i) => `<i class="bit" style="left:${i % 2 ? r(0, 13) : r(84, 97)}%;background:${c[i % 5]};--d:${r(4, 8)}s;--w:${r(0, 5)}s;--x:${r(-2, 2)}cqw;--a:${r(200, 900)}deg"></i>`).join('') + `<div class="fill">${pic('🎉', 'pic')}${tri(SAY.happy)}</div>`);
      if (test) acts(['go', () => { test = 0; start(); }, 'big']); else acts();
    };
    start();
  },
};

/* the phone must not go dark in the middle of a game */
let lock = null; const awake = async () => { try { if (open && !document.hidden && (!lock || lock.released)) lock = await navigator.wakeLock.request('screen'); } catch {} };
document.addEventListener('visibilitychange', awake);

const enter = g => {
  quiet(); open = g[0]; const [id, e, , name, rule] = g; $('head').hidden = $('menu').hidden = true; $('play').hidden = false; awake();
  if (!rule) return PLAY[id]();
  side(!['either', 'lineup', 'talk'].includes(id)); show(`<div class="fill intro"><div class="name">${pic(e)}${tri(name, 'small')}</div><div class="rule"><span lang="en">${rule[0]}</span><span lang="uk">${rule[1]}</span><span lang="zh">${rule[2]}</span></div></div>`);
  acts(['start', () => { sound('page'); full(); PLAY[id](); }, 'big']);
};
const leave = () => { location.hash = ''; };
const full = () => { if (matchMedia('(pointer:coarse)').matches && !document.fullscreenElement) R.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {}); };   // Android; an iPhone has it only for videos
const route = () => {
  const g = GAMES.find(x => '#' + x[0] === location.hash); if (g) return enter(g);
  quiet(); open = null; lock?.release?.().catch(() => {}); lock = null; $('play').hidden = true; $('head').hidden = $('menu').hidden = false; $('stage').textContent = ''; $('side').textContent = ''; draw();
};
const draw = () => {
  R.lang = lang; document.title = ui('title'); $('h').textContent = ui('title'); $('lead').textContent = ui('lead'); $('turn').textContent = ui('turn');
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.lang === lang));
  const first = { en: 0, uk: 1, zh: 2 }[lang], L = ['en', 'uk', 'zh'];
  $('board').innerHTML = GAMES.map(([id, e, c, n]) => `<li><button type="button" class="${c}" data-g="${id}">${pic(e)}<div><b>${n[first]}</b>${n.map((x, i) => (i === first ? '' : `<span lang="${L[i]}">${x}</span>`)).join('')}</div></button></li>`).join('');
  $('h-tv').textContent = ui('tv'); $('h-more').textContent = ui('more');
  $('more').innerHTML = MORE.map(([to, e, n, t]) => `<li><a href="${to.replace('$', lang === 'uk' ? 'uk/' : '?l=en')}">${pic(e)}<div><b>${n[first]}</b><span>${t[first]}</span></div></a></li>`).join('');
  $('sum').innerHTML = SAY.team.map((t, i) => `<span class="t${i}">${t[first]}: <output data-score="${i}">${score[i]}</output></span>`).join('');
  $('reset').textContent = ui('reset'); $('how').firstElementChild.textContent = ui('how'); $('how').lastElementChild.innerHTML = ui('help').map(x => `<li>${x}</li>`).join(''); $('foot').textContent = ui('foot');
};
$('board').onclick = e => { const b = e.target.closest('[data-g]'); if (b) location.hash = b.dataset.g; };
$('reset').onclick = () => { score = [0, 0]; store('tv-score', score); draw(); };
document.querySelector('.lang').onclick = e => { const b = e.target.closest('button'); if (!b) return; lang = b.lang; try { localStorage.setItem('site-lang', lang); } catch {} draw(); };
addEventListener('keydown', e => { if (!open || e.repeat || e.target.closest?.('button') && e.key !== ' ' || ![' ', 'ArrowRight', 'Enter', 'PageDown'].includes(e.key)) return; const b = document.querySelector('.acts .big') || document.querySelector('.acts button'); if (b) { e.preventDefault(); b.click(); } });
addEventListener('hashchange', () => { scrollTo(0, 0); route(); });
if (window.Sounds) $('snd').replaceWith(Sounds.button());
route();
