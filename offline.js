/* For the pages that must open in a power cut: saves the page (sw.js does the work) and says so in one line under the header.
   It says "saved" only after checking that the copy is there, with every script the page needs. Nothing is sent anywhere. */
{
const PAGE = location.pathname.replace(/index\.html$/, ''), R = document.documentElement, ua = navigator.userAgent;
const IOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const INSIDE = /Instagram|FBAN|FBAV|Telegram|MicroMessenger|; wv\)/.test(ua);   // a browser inside another app keeps its own copy, which is no help later
const T = {
  saved: { uk: 'Цю сторінку збережено в браузері: вона відкриється й без інтернету.', en: 'This page is saved in your browser: it will open without internet too.', zh: '本页已保存在这个浏览器里，没有网络也能打开。' },
  ios: { uk: 'На iPhone чи iPad відкривайте її та торкайтеся чогось хоча б раз на тиждень, бо інакше копія може зникнути.', en: 'On an iPhone or iPad, open it and tap something at least once a week, or the copy may be deleted.', zh: '用iPhone或iPad的话，请每周至少打开一次并点一下，否则保存的版本可能会被删除。' },
  old: { uk: 'Інтернету немає або він дуже повільний. Це копія, збережена $. Посилання на інші сторінки можуть не відкритися.', en: 'The internet is off or very slow. This is a copy saved on $. Links to other pages may not open.', zh: '没有网络，或者网络很慢。这是$保存的版本，其他页面的链接可能打不开。' },
  other: { uk: 'Щоб сторінка відкривалася й без інтернету, відкрийте її заздалегідь у Chrome або Safari.', en: 'To have this page without internet too, open it in Chrome or Safari ahead of time.', zh: '想在没有网络时也能看，请提前用Chrome或Safari打开本页。' },
};
let state = '', date = '';
const box = document.createElement('div'), css = document.createElement('style');
css.textContent = '#offline{font-size:15px;line-height:1.45;padding-block:10px}#offline p{margin:0;max-width:80ch}@media print{#offline{display:none!important}}';
box.id = 'offline'; box.hidden = true; box.setAttribute('role', 'status');
box.className = document.querySelector('.wrap') ? 'wrap' : 'in';
const draw = () => {
  const l = /^zh/.test(R.lang) ? 'zh' : R.lang === 'uk' ? 'uk' : 'en';
  box.hidden = !state; if (!state) return;
  const when = date && new Date(date).toLocaleString({ uk: 'uk-UA', en: 'en-GB', zh: 'zh-CN' }[l], { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const p = document.createElement('p');
  p.textContent = T[state][l].replace('$', when || '…') + (state === 'saved' && IOS ? (l === 'zh' ? '' : ' ') + T.ios[l] : '');
  box.replaceChildren(p);
};
document.head.append(css); document.querySelector('header').after(box);
new MutationObserver(draw).observe(R, { attributes: true, attributeFilter: ['lang'] });

(async () => {
  if (INSIDE || !('serviceWorker' in navigator) || !window.caches) { if (location.protocol === 'https:') { state = 'other'; draw(); } return; }
  try {
    const ask = navigator.serviceWorker.controller;   // set only if the saved copy's keeper handled this visit
    const how = ask ? await new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = m => ok(m.data); ask.postMessage('which copy?', [c.port2]); setTimeout(ok, 2000, 'new'); }) : 'new';
    if (how !== 'saved') navigator.serviceWorker.register('/sw.js', { scope: PAGE, updateViaCache: 'none' }).catch(() => {});
    await navigator.serviceWorker.ready;
    const copy = await (await caches.open('offline ' + PAGE)).match(PAGE);
    if (!copy) return;
    const kept = await caches.open('offline ' + PAGE), parts = [...(await copy.clone().text()).matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)].map(m => new URL(m[1], location.origin + PAGE).pathname);
    if (how !== 'saved' && !(await Promise.all(parts.map(p => kept.match(p)))).every(Boolean)) return;   // half a copy is no promise
    date = copy.headers.get('date'); state = how === 'saved' ? 'old' : 'saved'; draw();
  } catch {}
})();
}
