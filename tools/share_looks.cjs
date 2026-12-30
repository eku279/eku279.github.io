/* Share pictures (1200 × 630) for the four game menus that took a look from the Style Library: each shows the drawing its own menu opens with.
     node tools/share_looks.cjs http://127.0.0.1:8000 [folder]     needs playwright and the site served from this repository; writes <page>/share.png,
                                                                    or <folder>/<page>.png to look at first
   The words come from the page itself. Run it again when one of these pages gets another look or title. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), [base, out] = process.argv.slice(2);
// art: what is shown. box: where it stands (left, top, width). at: where the title stands.
const PAGES = {
  'games/paul': { art: 'main > svg', box: [60, 28, 1080], at: 'left:0;bottom:0;right:0;padding:22px 60px 34px;background:#123a55' },
  'games/timeline': { art: '.menu-art', lines: 2, box: [60, 74, 1080], zoom: 1.62, at: 'left:60px;bottom:44px' },
  'games/promise': { art: '.menu-art', box: [520, 96, 624], zoom: 1.3, at: 'left:56px;top:190px;width:430px' },
  'games/catechism': { art: '.menu-art', box: [60, 74, 1080], zoom: 1.62, at: 'left:60px;bottom:44px' },
};
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce', locale: 'uk-UA', colorScheme: 'light' }), p = await c.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('site-lang', 'uk'); } catch { } });
  for (const [name, o] of Object.entries(PAGES)) {
    await p.goto(`${base}/${name}/`); await p.waitForTimeout(700);
    await p.evaluate(o => {
      const art = document.querySelector(o.art), h = document.querySelector('h1'), sub = h.parentElement.querySelector('p') || document.querySelector('header p');
      const hero = document.querySelector('header'), bg = getComputedStyle(hero).backgroundColor, col = getComputedStyle(h).color, body = getComputedStyle(document.body).backgroundColor;
      const W = Object.assign(document.createElement('div'), { id: 'card' }), A = document.createElement('div'), X = document.createElement('div'), t = h.cloneNode(true), s = document.createElement('p');
      s.textContent = sub.textContent.split(/(?<=[.?!])\s/).slice(0, o.lines || 1).join(' ');
      W.style.cssText = `position:fixed;inset:0;z-index:99999;overflow:hidden;background:${/0\)$/.test(bg) ? body : bg};color:${col}`;
      A.style.cssText = `position:absolute;left:${o.box[0] / (o.zoom || 1)}px;top:${o.box[1] / (o.zoom || 1)}px;width:${o.box[2] / (o.zoom || 1)}px;zoom:${o.zoom || 1}`;
      X.style.cssText = `position:absolute;${o.at}`; t.style.cssText = 'font-size:76px;line-height:1.05;margin:0'; s.style.cssText = 'font-size:30px;line-height:1.3;margin:14px 0 0;color:inherit;opacity:1;max-width:none';
      const holder = art.closest('main') ? Object.assign(document.createElement('main'), { className: art.closest('main').className }) : document.createElement('div'); holder.style.cssText = `display:block;width:100%;margin:0;padding:0;max-width:none;background:none`;
      holder.append(art); art.style.width = '100%'; art.style.maxWidth = 'none'; art.style.margin = '0'; A.append(holder); X.append(t, s); W.append(A, X); document.body.append(W);
    }, o);
    await p.waitForTimeout(300);
    const file = out ? path.join(out, name.replace(/\//g, '-') + '.png') : path.join(ROOT, name, 'share.png');
    fs.mkdirSync(path.dirname(file), { recursive: true }); await p.screenshot({ path: file }); console.log(file);
  }
  await b.close();
})();
