/* Counts how many times each page is opened, without cookies. next.js loads it, so it runs on every page that has next.js.
   To switch it on: put the site code from goatcounter.com between the quotes in CODE. Empty = off, nothing is sent.
   What is sent: the address of the page (never what stands after # or ?, so not what someone picked or searched; for a topic such as grief only /topics/), and "poster" if it was opened from a printed QR code.
   Like every request, it also shows the counter the visitor's internet address and browser. GoatCounter says it doesn't store internet addresses: goatcounter.com/help/privacy
   Not counted: /rezume/, /dokazy/ and /dopomoha/ (they promise to send nothing and don't load next.js), the pages in SKIP, people whose browser asks not to be tracked,
   and any browser where eku279.github.io/#nocount was opened once (#count undoes it). */
{
const CODE = 'edi2730';
const SKIP = ['/rezume/', '/dokazy/', '/dopomoha/', '/istoria/', '/vilni/', '/vira/', '/games/bible/', '/games/road/', '/games/stories/', '/games/christiana/', '/games/paul/', '/games/timeline/', '/games/promise/', '/games/catechism/'];   // from /istoria/ on: these tell people that nothing is sent
const QUIET = /^\/topics\/(anger|darkness|death|doubt|family-faith|fear|forgiving|grief|guilt|loneliness|marriage|sin|suffering|temptation|war)\//;   // these say something about the reader: counted together, as /topics/
const path = location.pathname.replace(/index\.html$/, '').replace(QUIET, '/topics/');
let off = false;
try {
  if (location.hash === '#nocount') localStorage.setItem('no-count', '1');
  if (location.hash === '#count') localStorage.removeItem('no-count');
  off = !!localStorage.getItem('no-count');
} catch {}
if (CODE && location.hostname === 'eku279.github.io' && !SKIP.some(p => path.startsWith(p)) && !off && !navigator.webdriver && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1') {
  const poster = new URLSearchParams(location.search).has('qr');
  const dot = new Image();
  dot.referrerPolicy = 'no-referrer';
  dot.src = `https://${CODE}.goatcounter.com/count?p=${encodeURIComponent(path)}${poster ? '&r=poster' : ''}&rnd=${Math.random().toString(36).slice(2, 8)}`;
}
// The home page says that visits are counted, but only while they are.
if (CODE) document.querySelectorAll('[data-count-note]').forEach(e => { e.hidden = false; });
}
