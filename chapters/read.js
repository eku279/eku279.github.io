/* Every reading and topic page loads this: <script src="/chapters/read.js" defer></script>
   1. The moving picture of the book: <img class="art" data-scene="john">. Browsers don't pass "reduce motion" on to a picture, so its movement is taken out here.
   2. The two languages are two addresses (/chapters/john-3/ and /chapters/john-3/en/). Tapping the other one is a choice for the whole site, so it is saved like everywhere else. */
{
for (const img of document.querySelectorAll('img[data-scene]')) {
  const u = `/scenes/${img.dataset.scene}.svg`;
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) img.src = u;
  else fetch(u).then(r => (r.ok ? r.text() : Promise.reject())).then(x => { img.src = 'data:image/svg+xml,' + encodeURIComponent(x.replace(/\(prefers-reduced-motion:\s*no-preference\)/, 'not all')); }).catch(() => {});
}
for (const a of document.querySelectorAll('.lang a')) a.addEventListener('click', () => { try { localStorage.setItem('site-lang', a.lang); } catch {} });
const q = document.querySelector('.lang a:not([aria-current])');
if (q && location.search) q.search = location.search;   // stay on the same reading path in the other language
}
