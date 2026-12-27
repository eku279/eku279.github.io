/* Shared by paul, timeline and catechism: two languages, one soft sound, small helpers.
   Shelf.page({ title: [en, uk], lead: [en, uk], foot: [[en, uk]…], draw }) draws the page again after a change of language. */
const Shelf = (() => {
  const ROOT = new URL('..', document.currentScript.src).href, $ = s => document.querySelector(s); let L = 'uk', P;
  try { const s = localStorage.getItem('site-lang'); if (s) L = s === 'uk' ? 'uk' : 'en'; } catch {}
  const tr = x => (typeof x === 'string' ? x : x[L === 'uk' ? 1 : 0]);
  const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids.filter(k => k != null && k !== false)); return e; };
  const btn = (t, fn, go) => el('button', { type: 'button', textContent: tr(t), className: go ? 'go' : '', onclick: fn });
  const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const verse = v => el('blockquote', {}, L === 'uk' ? `«${v.q[1]}»` : `“${v.q[0]}”`, el('cite', { textContent: tr(v.r) }));
  const TUNED = /\/(paul|timeline|catechism)\//.test(location.pathname);   // these have a tune in /music.js; promise has none on purpose
  let AC, bell; addEventListener('pointerdown', () => { try { AC ||= new AudioContext(); if (AC.state !== 'running') AC.resume().catch(() => {}); bell ||= fetch(ROOT + 'games/audio/right.mp3').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).catch(() => null); } catch {} }, true);
  { const s = document.createElement('script'); s.src = '/buzz.js'; s.onload = () => { if (TUNED) Buzz.taps(); }; document.head.append(s); }   // vibration on Android phones; promise has only the one for a found pair, and none at the cross
  const chime = () => { window.Buzz?.('good'); try { if (JSON.parse(localStorage.getItem('game-sound') || '{}').s === false) return; } catch {} bell?.then(b => { if (!b) return; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = .2; s.connect(g).connect(AC.destination); s.start(); }); };
  function show() {
    document.documentElement.lang = L; document.title = tr(P.title); $('#h1').textContent = tr(P.title); $('#lead').textContent = tr(P.lead); $('#back').textContent = tr(['All games', 'Усі ігри']);
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.lang === L)); $('#foot').innerHTML = [['Made with AI (Claude). Nothing you do here is sent anywhere.', 'Створено за допомогою ШІ (Claude). Нікому нічого не надсилається.'], ...(TUNED ? [['The music comes from Suno, and only if you open the player.', 'Музика надходить із Suno, лише якщо відкрити плеєр.']] : []), ...P.foot].map(x => `<p>${tr(x)}</p>`).join('');
    P.draw();
  }
  const page = p => { P = p; document.querySelectorAll('.lang button').forEach(b => { b.onclick = () => { L = b.lang; try { localStorage.setItem('site-lang', L); } catch {} show(); }; }); show(); };
  /* a picture from /scenes; for people who reduce motion it is taken in without its movement, like in chapters/read.js */
  const scene = id => {
    const img = el('img', { alt: '' }), u = `${ROOT}scenes/${id}.svg`;
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) img.src = u;
    else fetch(u).then(r => (r.ok ? r.text() : Promise.reject())).then(x => { img.src = 'data:image/svg+xml,' + encodeURIComponent(x.replace(/\(prefers-reduced-motion:\s*no-preference\)/, 'not all')); }).catch(() => {});
    return img;
  };
  const screen = (...k) => $('main').replaceChildren(...k.filter(Boolean));
  return { ROOT, tr, el, btn, shuffle, verse, scene, chime, page, screen, get uk() { return L === 'uk'; } };
})();
