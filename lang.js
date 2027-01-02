/* The language switch of "All pages", the letter page and "Page not found" (two buttons with data-s). next.js saves the choice for the other pages. */
{
const R = document.documentElement, B = document.querySelectorAll('[data-s]'), title = { uk: R.dataset.uk, en: R.dataset.en };
const set = l => { R.lang = R.dataset.l = l; document.title = title[l]; B.forEach(b => b.setAttribute('aria-pressed', b.dataset.s === l)); };
let l = new URLSearchParams(location.search).get('l');
if (!/^(uk|en)$/.test(l)) try { const s = localStorage.getItem('site-lang') || localStorage.getItem('home-lang'); l = s ? (s === 'uk' ? 'uk' : 'en') : 'uk'; } catch { l = 'uk'; }
set(l);
B.forEach(b => (b.onclick = () => set(b.dataset.s)));
}
