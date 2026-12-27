/* Short vibrations for the games and exercises, on phones that let a web page vibrate: Android with Chrome, Edge, Opera or Samsung Internet.
   Safari has no vibration for web pages. On an iPhone each tap on a button gives one light tick instead, in a roundabout way: see APPLE.
     Buzz('good')                      one vibration, by its name in P
     Buzz.on(sounds, { yes: 'good' })  the object's sound functions vibrate too, also while the sound is off
     Buzz.taps(when)                   a light tick for every button on the page, but not for those a player holds down (touch-action: none);
                                       when() can say no, for a quiet scene
   Other scripts call it as window.Buzz?.(…), so a page still works if this file does not load.
   The reader's choice is one for the whole site: localStorage "site-buzz", 1 or 0. Without a choice it is on, but off for people who reduce motion.
   Keep every pattern under half a second. No vibration on pages about grief, and none in the quiet parts of games (see MAINTAINING.md). */
window.Buzz ||= (() => {
  // name: [rank, pattern in milliseconds: on, off, on…]. A weaker one never cuts off a stronger one.
  const P = {
    tap: [0, [10]], soft: [1, [16]], pick: [1, [18]], knock: [2, [28]], hit: [2, [32]], block: [2, [16, 26, 16]],
    good: [3, [20, 55, 32]], bad: [3, [55, 60, 55]], hurt: [3, [75]], thud: [3, [50]], start: [3, [24, 45, 45]], big: [4, [130]], win: [5, [24, 60, 24, 60, 80]],
  };
  const can = typeof navigator.vibrate === 'function' && matchMedia('(any-pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)');
  /* iPhones: Safari plays one light tick when a finger flips its own on/off switch, and since iOS 26.5 only a real finger counts. So each button gets a
     see-through label for a hidden switch: the tap flips the switch, then the button is clicked as usual. Always the same tick, so it can't tell right from
     wrong. Left out: buttons that are held down (touch-action: none), speakers and music, and everything inside data-still (quiet scenes).
     To end it, should Apple close this way too: APPLE = false. The idea is from ios-haptics (MIT). */
  const APPLE = true, probe = document.createElement('input'); probe.type = 'checkbox'; probe.setAttribute('switch', ''); let quiet = null;
  const apple = APPLE && !can && probe.switch === true && (/iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const NOT = '.sfx,.tune button,.wg-say,.wg-btn.two,.say,[data-say]', WHERE = [   // on pages that are more than a game: only the buttons that answer
    [/^\/(chapters|sections)\//, '.cg button'], [/^\/english\//, '.q button,.wg button'], [/^\/chinese\//, '.q button,.wg button'],
    [/^\/line\//, '.opts button,.cut button,[data-c]'], [/^\/shahrai\//, '.btns button'], [/^\/chytannia\//, '.opt button'],
  ].find(x => x[0].test(location.pathname))?.[1] || 'button';
  const holds = b => getComputedStyle(b).touchAction === 'none';
  const lay = b => {
    if (b.querySelector(':scope>.tick') || b.matches(NOT) || holds(b)) return;
    const l = document.createElement('label'), i = probe.cloneNode(); l.className = 'tick'; l.setAttribute('aria-hidden', 'true'); i.addEventListener('click', e => e.stopPropagation());
    l.addEventListener('click', e => {
      if (e.target !== l) return; e.stopPropagation(); if (b.disabled || !on() || b.closest('[data-still]') || quiet && !quiet()) e.preventDefault();
      const { detail, clientX, clientY } = e; window.Sounds?.warm();
      setTimeout(() => {
        const now = b.isConnected ? b : document.elementFromPoint(clientX, clientY)?.closest('button'); if (!now || now.disabled || now.textContent !== b.textContent) return;   // it may have been drawn again meanwhile
        now.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, view: window, detail, clientX, clientY }));
      });   // the button may remove itself, so the switch goes first
    });
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';   // otherwise the label would cover the page
    l.append(i); b.prepend(l);
  };
  const ticks = () => {
    document.head.append(Object.assign(document.createElement('style'), { textContent: ':where(button:has(>.tick)){position:relative}button>label.tick{all:unset;position:absolute;inset:0;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none}.tick>input{position:absolute;width:1px;height:1px;min-width:0;min-height:0;margin:0;padding:0;border:0;visibility:hidden}' }));
    const all = () => document.querySelectorAll(WHERE).forEach(lay); all(); new MutationObserver(all).observe(document.body, { childList: true, subtree: true });
  };
  const last = {}; let until = 0, rank = -1, ticking = false, held = 0;
  const on = () => { let v = null; try { v = localStorage.getItem('site-buzz'); } catch {} return v == null ? !calm.matches : v === '1'; };
  const Buzz = (name, gap = 60) => {   // gap: the same name again only after so many milliseconds
    const p = P[name], now = performance.now(); if (!can || !p || document.hidden || !on()) return;
    if (now < until && p[0] < rank || now - (last[name] ?? -1e9) < gap) return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;   // browsers allow it only after a first tap
    last[name] = now; rank = p[0]; until = now + p[1].reduce((a, b) => a + b, 0); try { navigator.vibrate(p[1]); } catch {}
  };
  Buzz.on = (o, map, gap) => { for (const [k, name] of Object.entries(map)) { const f = o[k]; if (typeof f === 'function') o[k] = function (...a) { Buzz(name, gap); return f.apply(this, a); }; } };
  Buzz.taps = when => {
    quiet = when || quiet; if (ticking || !can) return; ticking = true; addEventListener('pointerdown', () => { held = performance.now(); }, true);
    document.addEventListener('click', e => { const b = e.isTrusted && e.target.closest?.('button,[role=button]'); if (b && !holds(b) && performance.now() - held < 350 && (!when || when())) Buzz('tap'); }, true);
  };

  /* the switch: into <p data-buzz>, or a new line at the end of the footer. The silly games run in a frame: their switch is on the menu */
  const T = { uk: ['Вібрація: увімкнено', 'Вібрація: вимкнено'], en: ['Vibration: on', 'Vibration: off'], zh: ['振动：开', '振动：关'] }, R = document.documentElement;
  const place = () => {
    const own = document.querySelector('[data-buzz]'), foot = document.querySelector('footer'); if (!own && !foot || document.querySelector('.buzz')) return;
    const b = document.createElement('button'), box = own || document.createElement('div'); b.type = 'button';
    b.style.cssText = 'all:revert;justify-self:start;-webkit-tap-highlight-color:transparent;font:inherit;color:inherit;background:none;border:1px solid currentColor;border-radius:999px;min-height:44px;padding:0 16px;cursor:pointer';
    const draw = () => { b.textContent = (T[/^zh/.test(R.lang) ? 'zh' : R.lang === 'uk' ? 'uk' : 'en'])[on() ? 0 : 1]; b.setAttribute('aria-pressed', on()); };
    b.onclick = () => { const v = !on(); try { localStorage.setItem('site-buzz', v ? '1' : '0'); } catch {} if (!v) navigator.vibrate?.(0); draw(); if (v) { delete last.good; Buzz('good'); } };
    box.classList.add('buzz'); if (own) own.hidden = false; else { const c = ['wrap', 'in'].find(x => foot.querySelector(':scope>.' + x)); if (c) box.classList.add(c); box.style.marginTop = '14px'; foot.append(box); }
    box.append(b); draw(); new MutationObserver(draw).observe(R, { attributes: true, attributeFilter: ['lang'] });
  };
  if (apple) document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', ticks) : ticks();
  if ((can || apple) && self === top) document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', place) : place();
  return Buzz;
})();
