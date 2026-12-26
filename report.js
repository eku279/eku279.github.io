/* "Found a mistake?" for the draft pages: <script src="/report.js" defer></script>
   The links go into <p data-report>…</p> if the page has one (its own words stay as the question; data-report="short" leaves out GitHub), otherwise into a new line at the end of the footer.
   data-hash on the script tag: the address in the message also says which reading is open (#john-3).
   Instagram has no dependable way to fill in a message from a link, so a tap copies a first line that names the page. Nothing is stored or sent. */
{
const R = document.documentElement, IG = 'https://ig.me/m/edi2730', GH = 'https://github.com/eku279/eku279.github.io/issues/new?title=';
const T = {
  uk: ['Є помилка або чогось бракує?', 'Написати в Instagram', 'Написати на GitHub', '(потрібен обліковий запис, звернення бачать усі)', 'Привіт! Я про сторінку «$» (#): ', 'Перший рядок скопійовано. Його можна вставити в повідомлення й дописати, що не так.', 'У повідомленні варто назвати сторінку: '],
  en: ['Found a mistake, or is something missing?', 'Write on Instagram', 'Write on GitHub', '(needs an account; everyone can see reports)', 'Hi! This is about the page “$” (#): ', 'The first line is copied. Paste it into the message and add what’s wrong.', 'Please say which page you mean: '],
  zh: ['发现错误，或者少了什么？', '在Instagram上告诉我', '在GitHub上反馈', '（需要账号，所有人都能看到）', '你好！我想说的是这个页面：“$”（#）。', '第一句已复制，粘贴到消息里，再写上哪里不对就行。', '请说明是哪个页面：'],
};
const lang = () => (/^zh/.test(R.lang) ? 'zh' : R.lang === 'uk' ? 'uk' : 'en');
const deep = 'hash' in document.currentScript.dataset, page = () => location.pathname.replace(/index\.html$/, '') + (deep ? location.hash : ''), name = () => document.title.split(' | ')[0].trim();
const own = document.querySelector('[data-report]'), foot = document.querySelector('footer');
if (own || foot) {
  const css = document.createElement('style');
  css.textContent = '.report a{color:inherit;text-decoration:underline;text-underline-offset:3px;display:inline-block;padding:4px 0}.report [role=status]{display:block}.report [role=status]:empty{display:none}@media print{.report{display:none!important}}';
  document.head.append(css);
  const line = document.createElement('span');
  if (own) { own.classList.add('report'); own.append(' ', line); }
  else {
    const p = document.createElement('p'), d = document.createElement('div');
    d.className = 'report ' + (['wrap', 'in'].find(c => foot.querySelector(':scope>.' + c)) || ''); d.style.marginTop = '14px'; p.append(line); d.append(p); foot.append(d);
  }
  const ask = !own || !own.textContent.trim();
  const draw = () => {
    const t = T[lang()];
    line.innerHTML = `${ask ? `<b>${t[0]}</b> ` : ''}<a href="${IG}" target="_blank" rel="noopener">${t[1]}</a>${own?.dataset.report === 'short' ? '' : ` · <a target="_blank" rel="noopener">${t[2]}</a> <small>${t[3]}</small>`}<span role="status"></span>`;
    const [ig, gh] = line.querySelectorAll('a'), out = line.querySelector('[role]');
    if (gh) gh.href = GH + encodeURIComponent(page() + ' ');
    ig.onclick = () => {   // copy at once, the old way: the tap opens another app, and a slower copy might not finish
      const x = document.createElement('textarea'), text = t[4].replace('$', name()).replace('#', location.host + page()); let ok = false;
      x.value = text; x.style.cssText = 'position:fixed;top:0;opacity:0'; x.readOnly = true; document.body.append(x); x.select(); x.setSelectionRange(0, text.length);
      try { ok = document.execCommand('copy'); } catch {}
      x.remove(); out.textContent = ok ? t[5] : t[6] + name();
    };
  };
  draw();
  if (deep) addEventListener('hashchange', draw);
  new MutationObserver(draw).observe(R, { attributes: true, attributeFilter: ['lang'] });
}
}
