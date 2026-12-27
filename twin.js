/* For pages whose English and Ukrainian versions have two addresses (tools/twins.mjs):
   <script src="/twin.js" data-lang="uk" data-other="/klub/en/"></script> in the head.
   Opens the other version if the reader picked that language on another page of this site, or if the address says ?l=en or ?l=uk. A shared link always opens as it is.
   A tap on the switch (<a class="twin">) is remembered for the other pages. */
{
  const { lang, other } = document.currentScript.dataset, to = lang === 'uk' ? 'en' : 'uk';
  let want = (location.search.match(/[?&]l=(\w+)/) || [])[1], near = false;
  try { near = document.referrer.startsWith(location.origin) && new URL(document.referrer).pathname !== other; } catch {}
  if (!want && near) try { want = localStorage.getItem('site-lang'); } catch {}
  if (navigator.onLine !== false && want && want !== lang && (want === to || to === 'en')) location.replace(other + location.hash);
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a.twin'); if (!a) return;
    try { localStorage.setItem('site-lang', to); } catch {}
    if (location.hash) a.hash = location.hash;
  }, true);
}
