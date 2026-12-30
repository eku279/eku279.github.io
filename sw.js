/* Keeps the blackout pages working without internet. offline.js starts one copy of this file for each page listed in FILES,
   and each copy looks after its own folder only: the rest of the site never goes through it.
   The page: from the internet if it answers within 3 seconds, otherwise the saved copy. Scripts, PDFs and fonts: the saved copy first, refreshed for next time.
   The page and all its scripts are saved together or not at all, so a new copy never replaces a working one by halves.
   To add a page: a line in FILES and <script src="/offline.js" defer></script> in the page. To switch this off: see the README. */
const FILES = {
  '/dvi-khvylyny/': ['/dvi-khvylyny/app.js', '/dvi-khvylyny/codes.js', '/dvi-khvylyny/icon.png', '/dvi-khvylyny/fonts/rubik.woff2', '/dvi-khvylyny/fonts/pangolin.woff2', '/dvi-khvylyny/fonts/rubikbubbles.woff2'],
  '/svitlo/': [],
  '/den/': [],
  '/shliakh/': [],
  '/susidy/': ['/susidy/arkushi.pdf', '/susidy/sheets.pdf'],
  '/odesa/power/': [],
  '/chytannia/': ['/buzz.js', '/chytannia/texts.js', '/chytannia/teksty.pdf'],
  '/klub/': ['/klub/sessions.js', '/klub/nabir.pdf'],
  '/uroky/': ['/uroky/lessons.js', '/uroky/zaniattia.pdf'],
  '/klub/en/': ['/klub/en/sessions.js', '/klub/en/kit.pdf'],
  '/uroky/en/': ['/uroky/en/lessons.js', '/uroky/en/lessons.pdf'],
  '/chytannia/en/': ['/buzz.js', '/chytannia/en/texts.js', '/chytannia/en/texts.pdf'],
  '/ukryttia/': [],
  '/de-tse/': ['/de-tse/places.js'],
  '/tv/': ['/buzz.js', '/audio/no-reason.mp3', ...'bell card1 card2 card3 cheers clap clues count dance evening flap1 flap2 flap3 gone last less mix new pairs play pop right1 right2 right3 show start stroll tea tick'.split(' ').map(n => `/tv/audio/${n}.mp3`)],
};
const PAGE = new URL(self.registration.scope).pathname, NAME = 'offline ' + PAGE;
const SHARED = PAGE === '/dvi-khvylyny/' ? ['/offline.js', '/report.js'] : ['/next.js', '/offline.js', '/report.js', '/twin.js'], MORE = FILES[PAGE] || [];
const NEED = [PAGE, ...SHARED, ...MORE.filter(u => u.endsWith('.js'))];   // without these the page would open empty
const FONT = /^\/fonts\//;
const from = new Map();   // window -> 'saved' or 'new', so the page can say which copy the reader sees

const keep = async (key, res) => { if (res.status === 200) await (await caches.open(NAME)).put(key, res.clone()); return res; };
const saved = key => caches.open(NAME).then(c => c.match(key));
const load = u => fetch(u, { cache: 'reload' }).then(r => { if (!r.ok) throw Error(u); return keep(u, r); });

async function fonts(html) {
  for (const [css] of html.matchAll(/\/fonts\/[\w-]+\.css/g)) {
    const text = await (await load(css)).clone().text();
    // the stylesheet has one line for each alphabet: Ukrainian and English are enough
    const files = [...text.matchAll(/url\((\/fonts\/files\/[\w-]+?-(?:cyrillic|latin)-(?!ext)[\w-]+\.woff2)\)/g)].map(m => m[1]);
    await Promise.all([...new Set(files)].map(load));
  }
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const got = await Promise.all(NEED.map(async u => {
    const r = await fetch(u, { cache: 'reload' });
    if (!r.ok) throw Error(u);
    await r.clone().blob();   // all of it has arrived
    return [u, r];
  }));
  const html = await got[0][1].clone().text(), box = await caches.open(NAME);
  await Promise.all(got.map(([u, r]) => box.put(u, r)));
  await Promise.allSettled([...MORE.filter(u => !NEED.includes(u)).map(load), fonts(html)]);   // nice to have: the page works without them
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  const path = u.pathname.replace(/index\.html$/, '');

  if (u.origin === location.origin && path === PAGE && q.mode === 'navigate') {
    const net = fetch(q).then(r => { if (r.status >= 500) throw Error(r.status); return keep(PAGE, r); });
    e.waitUntil(net.catch(() => {}));
    e.respondWith((async () => {
      const old = await saved(PAGE), slow = () => new Promise((_, no) => setTimeout(no, 3000, Error('slow')));
      let res, how = 'new';
      try { res = await (old ? Promise.race([net, slow()]) : net); } catch (x) { if (!old) throw x; res = old; how = 'saved'; }
      from.set(e.resultingClientId, how);
      return res;
    })());
  } else if (u.origin === location.origin && (SHARED.includes(path) || MORE.includes(path) || FONT.test(path))) {
    const key = path;
    e.respondWith((async () => {
      const old = await saved(key);
      if (old && FONT.test(key)) return old;
      const net = fetch(key).then(r => keep(key, r));
      if (!old) return net;
      e.waitUntil(net.catch(() => {}));
      return old;
    })());
  }
});

self.addEventListener('message', e => e.ports[0]?.postMessage(from.get(e.source?.id) || 'new'));
