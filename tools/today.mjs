/* One page for each day of «Слово на сьогодні»: today/day-3/index.html. today/index.html keeps only the newest day, so it stays light on a phone.

     node tools/today.mjs            writes the pages
     node tools/today.mjs --check    only says whether they are up to date

   How a new day is added has not changed: copy the newest block in DAYS in today/index.html, raise n, fill it in, and add its picture to ART.
   GitHub then runs this script (.github/workflows/readings.yml): the older day moves out of today/index.html, every day has its page, and LIST names them all.
   - To correct the newest day: today/index.html. To correct an older day: its block in today/day-<n>/index.html. Then run this script.
   - To change the look or the labels: today/index.html only. The pages of the days are written again from it, with their own texts and picture.
   The words also stand in each page as plain HTML for readers without scripts (between <!--plain--> and <!--/plain-->), like in growing (tools/plain_text.py). */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), HOME = join(ROOT, 'today/index.html'), SITE = 'https://eku279.github.io';
const stop = why => { console.error('today.mjs: ' + why); process.exit(1); };
const value = code => new Function(`return (${code})`)();
const plainAt = /<!--plain-->[\s\S]*?<!--\/plain-->/;

/* The blocks of a page: [{ n, art, text, day }] from DAYS, and { name: drawing } from ART. */
const split = (page, name) => {
  const m = /const DAYS=\[([\s\S]*?)\];\nconst ART=\{([\s\S]*?)\};\n/.exec(page) || stop(`${name}: DAYS and ART are not where they should be`);
  const days = m[1].split(/,\n(?=\{n:\d+,art:')/).map(text => {
    let day; try { day = value(text); } catch (e) { stop(`${name}: a day can't be read: ${e.message}: ${text.slice(0, 60)}`); }
    for (const l of ['ua', 'en']) for (const k of ['ref', 'title', 'intro', 'verses', 'main', 'points', 'gospel', 'ask', 'step', 'prayer', 'others', 'next']) if (!day[l]?.[k]?.length) stop(`${name}: day ${day.n} has no ${l}.${k}`);
    return { n: day.n, art: day.art, text, day };
  });
  const art = Object.fromEntries([...m[2].matchAll(/(?:^|,\n)([\w-]+):`([^`]*)`/g)].map(x => [x[1], x[2]]));
  return { days, art };
};

const home = readFileSync(HOME, 'utf8'), all = new Map();
for (const f of existsSync(join(ROOT, 'today')) ? readdirSync(join(ROOT, 'today')) : []) {
  const n = +(/^day-(\d+)$/.exec(f) || [])[1]; if (!n) continue;
  const { days, art } = split(readFileSync(join(ROOT, 'today', f, 'index.html'), 'utf8'), f);
  if (days.length !== 1 || days[0].n !== n) stop(`${f} should hold day ${n} and nothing else`);
  all.set(n, { ...days[0], svg: art[days[0].art] });
}
const own = split(home, 'today/index.html');
for (const d of own.days) all.set(d.n, { ...d, svg: own.art[d.art] || all.get(d.n)?.svg });   // what stands in today/index.html counts more
const list = [...all.values()].sort((a, b) => a.n - b.n), last = list.at(-1);
list.forEach((d, i) => { if (d.n !== i + 1) stop(`day ${i + 1} is missing`); if (!d.svg) stop(`day ${d.n} has no picture “${d.art}” in ART`); });

const esc = s => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const LIST = `const LIST=${JSON.stringify(list.map(({ n, day: d }) => [n, d.ua.ref, d.en.ref, d.ua.title, d.en.title])).replace(/\],\[/g, '],\n[')};`;
const words = ({ n, day }) => {
  const L = { ua: ['День', 'Головне', 'Що це означає для тебе', 'Помолися', 'Помолімося за інших', 'переклад Огієнка'], en: ['Day', 'The main point', 'What this means for you', 'Pray', 'Let’s pray for others', 'Berean Standard Bible'] };
  const one = l => { const d = day[l], t = L[l], p = x => `<p>${x}</p>`; return `<h1>${d.title}</h1>${p(`${t[0]} ${n}. ${d.ref}`)}${p(d.intro)}<blockquote>${d.verses.map(p).join('')}<cite>${d.ref}, ${t[5]}</cite></blockquote><h2>${t[1]}</h2>${p(d.main)}${d.points.map(x => `<h3>${x[0]}</h3>${x.slice(1).map(p).join('')}`).join('')}<h3>${t[2]}</h3>${p(d.gospel)}<h2>${t[3]}</h2>${p(d.prayer)}<h2>${t[4]}</h2>${d.others.map(o => p(`<b>${o[0]}.</b> ${o[1]} (${o[2]})`)).join('')}`; };
  const links = `<p>${list.map(x => `<a href="/today/day-${x.n}/">${x.day.ua.ref}</a>`).join(', ')}</p>`;
  return `<!--plain--><script>{const c=document.documentElement.classList;c.add('scripted');addEventListener('error',e=>{if(e.message)c.remove('scripted')})}</script><style>.scripted .plain{display:none}.plain{max-width:42em;margin:auto;padding:24px 18px 48px}.plain :is(h1,h2,h3){margin:1.4em 0 .4em}.plain p{margin:.6em 0}.plain blockquote{margin:0;border-left:4px solid;padding-left:14px}</style><div class="plain" lang="uk">${one('ua')}<div lang="en">${one('en')}</div>${links}</div><!--/plain-->`;
};
/* today/index.html itself, or the page of one day, written from the same page. */
const write = (d, single) => {
  let page = home.replace(/const DAYS=\[[\s\S]*?\];\nconst ART=\{[\s\S]*?\};\n/, () => `const DAYS=[${d.text}];\nconst ART={${d.art}:\`${d.svg}\`};\n`);
  page = page.replace(/const LIST=\[[\s\S]*?\];(?=\n)/, () => LIST).replace(plainAt, () => words(d));
  if (!page.includes(LIST) || !plainAt.test(page)) stop('today/index.html has lost the line “const LIST=[…];” or the marks <!--plain--><!--/plain-->');
  if (!single) return page;
  const { ua, en } = d.day, url = `${SITE}/today/day-${d.n}/`, title = `${esc(ua.title)} (${esc(ua.ref)})`, desc = `${esc(ua.intro)} · ${esc(en.ref)}: ${esc(en.intro)}`;
  const swap = (re, to) => { if (!re.test(page)) stop(`today/index.html: ${re} is not in the head`); page = page.replace(re, () => to); };
  swap(/<title>[^<]*<\/title>/, `<title>${title} | Слово на сьогодні</title>`);
  swap(/<meta name="claude:search"[^>]*>\n/, '');
  swap(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${desc}">`);
  swap(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  swap(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
  swap(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${title}">`);
  swap(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(ua.intro)}">`);
  return page;
};
const files = [[HOME, write(last)], ...list.map(d => [join(ROOT, `today/day-${d.n}/index.html`), write(d, true)])];
const old = files.filter(([f, text]) => !existsSync(f) || readFileSync(f, 'utf8') !== text);
if (process.argv.includes('--check')) { if (old.length) stop(`not up to date: ${old.map(x => x[0].slice(ROOT.length + 1)).join(', ')}. Run node tools/today.mjs`); }
else for (const [f, text] of old) { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text); }
console.log(`today: ${list.length} days, newest ${last.n} (${last.day.en.ref}), ${old.length} pages written, today/index.html ${Math.round(files[0][1].length / 1000)} KB`);
