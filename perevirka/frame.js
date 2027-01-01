// Run the site's own renderers, but never its preference, navigation or counting scripts.
// Only the original, allowlisted HTML response goes into srcdoc. No user data does.
const shield = `
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
<script>
Object.defineProperty(window, 'localStorage', {value: {
  getItem: key => key === 'site-lang' ? window.frameElement.name : null,
  setItem() {}, removeItem() {}
}});
// Catechism would otherwise fetch videos.json and redraw the list after load.
window.fetch = async () => ({ok:false});
<\/script>`;

export async function loadFrame(frame, page, lang, t) {
  const path = '/' + page + (page === 'catechism' && lang === 'en' ? '/en/' : '/');
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 20000);
  let html;
  try {
    const response = await fetch(path, {referrerPolicy:'no-referrer', credentials:'omit',
      mode:'same-origin', redirect:'error', signal:abort.signal});
    if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) throw Error('No page');
    html = await response.text();
    // School at home keeps its lessons in a file of its own: put it into the same document.
    if (page === 'doma') {
      const tag = '<script src="lessons.js"><\/script>';
      const file = await fetch('/doma/lessons.js', {referrerPolicy:'no-referrer', credentials:'omit',
        mode:'same-origin', redirect:'error', signal:abort.signal});
      const code = await file.text();
      if (!file.ok || !html.includes(tag) || /<\/script/i.test(code)) throw Error('No lessons');
      html = html.replace(tag, () => '<script>' + code + '<\/script>');
    }
    if (!/<head>/i.test(html) || !/<h1[ >]/i.test(html)) throw Error('Missing page structure');
    frame.name = lang;
    await new Promise((resolve, reject) => {
      abort.signal.onabort = reject;
      frame.onload = () => {
        if (frame.contentDocument?.URL === 'about:srcdoc') resolve();
      };
      frame.srcdoc = html.replace(/<head>/i, match => match + shield)
        .replace(/<script\s+src="\/(?:next|count|report|twin)\.js"[^>]*><\/script>/gi, '');
    });
  } finally {
    clearTimeout(timer);
  }
  const doc = frame.contentDocument;
  if (page === 'dokazy' && lang === 'en') doc.querySelector('#lang').click();
  if (doc.documentElement.lang.split('-')[0] !== lang) throw Error('Wrong language');
  if (html.includes('[data-l=uk] body [lang=en]')) doc.documentElement.dataset.hides = '1';
  const style = doc.createElement('style');
  style.textContent = markerCSS;
  doc.head.append(style);
  // Keep in-page jumps and telephone calls. No navigation away from the review.
  function link(e) {
    const a = e.target.closest('a');
    if (!a || a.getAttribute('href')?.startsWith('tel:')) return;
    e.preventDefault();
    const href = a.getAttribute('href') || '';
    if (href.startsWith('#')) doc.getElementById(href.slice(1))?.scrollIntoView();
  }
  doc.addEventListener('click', link, true);
  doc.addEventListener('auxclick', link, true);
  const reveal = prepare(doc, page, t);
  for (const a of doc.querySelectorAll('a[href]:not([href^="tel:"]):not([href^="#"])')) {
    a.removeAttribute('href');
  }
  const blocks = collect(doc, page, lang);
  if (blocks.length < 10) throw Error('No reviewable text');
  frame.contentWindow.scrollTo(0, 0);
  return {blocks, reveal};
}

// Keep every rendition in the document, even when its tab is closed. This gives
// Next, word counts, and a restored check the same inventory on a small screen.
function prepare(doc, page, t) {
  const one = s => doc.querySelector(s);
  const all = s => [...doc.querySelectorAll(s)];
  const make = tag => doc.createElement(tag);
  const show = new Map();
  let clearFilter = () => {};
  function panes(nodes, buttons, attribute, active, initial, after = () => {}) {
    function select(i) {
      nodes.forEach((node, j) => {
        node.hidden = i !== j;
        if (active === 'step' && i !== j) buttons[j].removeAttribute(attribute);
        else buttons[j].setAttribute(attribute, i === j ? active : 'false');
      });
      after(i);
    }
    nodes.forEach((node, i) => {
      node.dataset.panel = String(i);
      show.set(node, () => select(i));
    });
    select(initial);
    return select;
  }
  function intercept(selector, handle) {
    doc.addEventListener('click', e => {
      const target = e.target.closest(selector);
      if (!target) return;
      e.stopImmediatePropagation();
      handle(target);
    }, true);
  }

  if (page === 'dytyna') {
    const panels = all('#pick button').map((_, i) => {
      one('[data-a="' + i + '"]').click();
      const panel = make('div');
      panel.className = 'card two';
      panel.append(...one('#card').childNodes);
      return panel;
    });
    one('#card').className = '';
    one('#card').append(...panels);
    const buttons = all('#pick button');
    panels.forEach((node, i) => node.dataset.context = plain(buttons[i], doc.documentElement.lang));
    const select = panes(panels, buttons, 'aria-pressed', 'true', 2);
    intercept('#pick button', b => select(+b.dataset.a));
  }

  if (page === 'glossary') {
    // toggle is the glossary's lazy renderer. Draw each definition just once,
    // then filter the same nodes, so neither a search nor a fold destroys marks.
    const groups = [...one('#g').options].slice(1);
    const rows = [];
    let group;
    for (const el of one('#list').children) {
      if (el.matches('h2')) {
        group = groups.find(o => o.text === el.firstChild.textContent)?.value;
      } else {
        el.open = true;
        el.dispatchEvent(new doc.defaultView.Event('toggle'));
        el.open = false;
        if (!el.querySelector('.body')) throw Error('Missing entry');
      }
      rows.push({el, group, text:el.textContent.toLowerCase()});
    }
    const q = one('#q'), g = one('#g');
    const filter = () => {
      const query = q.value.trim().toLowerCase();
      let count = 0;
      for (const {el, group, text} of rows) {
        el.hidden = Boolean((g.value && group !== g.value) ||
          (query && (el.matches('h2') || !text.includes(query))));
        if (!el.hidden && el.matches('details')) count++;
      }
      one('#n').textContent = String(count);
    };
    q.oninput = g.onchange = filter;
    clearFilter = () => {
      if (q.value || g.value) { q.value = g.value = ''; filter(); }
    };
  }

  if (page === 'catechism') {
    const buttons = [one('#t-w'), one('#t-b')];
    const panels = buttons.map(b => {
      b.click();
      const node = make('div');
      node.dataset.context = b.querySelector('b').textContent;
      node.append(...one('#list').childNodes);
      return node;
    });
    one('#list').append(...panels);
    const part = one('#part');
    const select = panes(panels, buttons, 'aria-selected', 'true', 0, i => {
      const options = [...panels[i].querySelectorAll('.part')].map(heading => {
        const id = heading.nextElementSibling.id;
        if (!heading.dataset.title) heading.dataset.title = heading.textContent;
        return new Option(id.slice(1) + '. ' + heading.dataset.title, id);
      });
      part.replaceChildren(...options);
    });
    part.onchange = () => doc.getElementById(part.value).scrollIntoView();
    intercept('#t-w,#t-b', b => select(buttons.indexOf(b)));
    one('.bar .seg').hidden = one('.bar label').hidden = true;
  }

  if (page === 'dokazy') {
    // Run real paths through the decision tree. Keep the three tabs and collect
    // the mutually exclusive wording as examples, without asking for personal data.
    const sheet = one('#sheet');
    const answer = (q, v) => one('[data-q="' + q + '"][data-v="' + v + '"]').click();
    const step = i => one('#tab' + i).click();
    const extra = make('details');
    extra.className = 'review-examples';
    const title = make('summary');
    title.textContent = t('other');
    title.dataset.skip = '';
    extra.append(title);
    const result = () => extra.append(one('.res').cloneNode(true));
    result();
    step(1);
    extra.append(one('#sheet p').cloneNode(true));
    step(0);
    answer('when','no');
    result();
    answer('when','yes');
    answer('kind','land');
    answer('own','no');
    answer('state','dmg');
    answer('home','no');
    result();
    answer('kind','non');
    answer('own','yes');
    answer('moved','in');
    result();
    step(1);
    const commercial = [...sheet.children].filter(n => n.matches('section') && n.querySelector('small'));
    const amounts = [...sheet.querySelectorAll('.g p')].filter(n => n.textContent.includes('A3.2'));
    step(0);
    answer('kind','res');
    answer('home','yes');
    answer('state','occ');
    answer('moved','out');
    answer('valu','yes');
    const panels = [0, 1, 2].map(i => {
      step(i);
      const node = make('div');
      node.append(...sheet.childNodes);
      return node;
    });
    const info = make('p');
    info.dataset.skip = '';
    info.className = 'review-info';
    info.textContent = t('example');
    panels[0].prepend(info);
    panels[0].querySelector('.res').after(extra);
    const more = commercial.filter(n => !panels[1].querySelector('#' + n.querySelector('input').id));
    panels[1].append(...more, ...amounts);
    sheet.append(...panels);
    all('[data-q],[data-print]').forEach(b => b.disabled = true);
    const select = panes(panels, all('#tabs button'), 'aria-current', 'step', 0);
    intercept('[data-go]', b => {
      select(+b.dataset.go);
      sheet.focus({preventScroll:true});
      one('#tabs').scrollIntoView();
    });
  }

  if (page === 'odesa/30') {
    for (const button of all('[data-w]')) one('[data-w="' + button.dataset.w + '"]').click();
    const select = panes([one('#me'), one('#church')], all('[data-v]'), 'aria-selected', 'true', 0);
    intercept('[data-v]', b => select(b.dataset.v === 'me' ? 0 : 1));
    all('#date,[data-w],[data-c],#wipe').forEach(e => e.disabled = true);
  }
  if (page === 'doma') {
    // Draw the lessons and the sample week of all four ages once, then switch between them.
    one('#all').click();
    const lessons = [], weeks = [];
    all('#ages [data-a]').forEach((_, i) => {
      const button = one('#ages [data-a="' + i + '"]');
      const context = plain(button, doc.documentElement.lang);
      button.click();
      for (const [nodes, title, list] of [[lessons,'#lh','#list'],[weeks,'#wh','#days']]) {
        const node = make('div');
        const heading = make('h2');
        heading.textContent = one(title).textContent;
        node.dataset.context = context;
        node.append(heading, ...one(list).childNodes);
        nodes.push(node);
      }
    });
    one('#list').append(...lessons);
    one('#days').append(...weeks);
    one('#lh').remove();
    one('#wh').remove();
    weeks.forEach(n => n.style.cssText = 'display:grid;gap:20px');
    const select = panes(lessons, all('#ages [data-a]'), 'aria-pressed', 'true', 1, i => {
      weeks.forEach((n, j) => n.hidden = i !== j);
      all('#kids [data-a]').forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    });
    weeks.forEach((n, i) => { n.dataset.panel = String(i); show.set(n, () => select(i)); });
    intercept('[data-a]', b => select(+b.dataset.a));
    // The sums are new on every visit, so they can't be checked here.
    all('#probs li').forEach(n => n.dataset.skip = '');
    all('[data-lv],#new,#ans,#all,#rec,[data-done]').forEach(b => b.disabled = true);
  }
  for (const e of all('#lang,#b-uk,#b-en,[data-s],.lang,.twin,#copy')) e.hidden = true;
  return block => {
    clearFilter();
    const panel = block.el.closest('[data-panel]');
    if (panel) show.get(panel)();
    for (let el = block.el; el; el = el.parentElement) {
      if (el.matches('details')) el.open = true;
    }
  };
}

// Fingerprint the complete normalized text, including the tail past the excerpt.
// 64-bit FNV-1a on Unicode code points. See tools/read_check.py.
export function fingerprint(text) {
  let hash = 14695981039346656037n;
  for (const c of text) hash = BigInt.asUintN(64, (hash ^ BigInt(c.codePointAt(0))) * 1099511628211n);
  return hash.toString(16).padStart(16, '0');
}
// The other language of a bilingual page. Some pages use <u-a> and <e-n>, others lang and data-l with a
// rule that hides it. The glossary shows all three languages on purpose: nothing in it is foreign.
const foreign = (doc, lang) => (lang === 'en' ? 'u-a' : 'e-n') +
  (doc.documentElement.dataset.hides ? ',[lang=' + (lang === 'en' ? 'uk' : 'en') + ']:not(.keep)' : '');
function plain(el, lang) {
  const copy = el.cloneNode(true);
  copy.querySelectorAll(foreign(el.ownerDocument, lang) + ',[hidden],[aria-hidden=true],.run>span').forEach(n => n.remove());
  copy.querySelectorAll('.key>span,.tags>a').forEach(n => n.after(' '));
  if (el.matches('summary')) copy.querySelectorAll('strong').forEach(n => n.before(' '));
  copy.querySelectorAll('br').forEach(n => n.replaceWith(' '));
  copy.querySelectorAll('td,th,b,s,small,cite,button,div,p').forEach(n => {
    if (n.matches('small,cite,div,p')) n.before(' ');
    n.after(' ');
  });
  return copy.textContent.normalize('NFC').replace(/\s+/gu,' ').replace(/ ([,.;!?»])/gu,'$1').trim();
}

function collect(doc, page, lang) {
  const selectors = [
    'h1,h2,h3,h4,p,li,tr,blockquote,pre,summary',
    '.tel>a,.nums>div,.verse>span,#time>div,#msg1,.t label,.g>small,label.tick',
    '#levels>div>u-a,#levels>div>e-n,#act>div>u-a,#act>div>e-n',
    page === 'veteran' && '.say>div',
    page === 'catechism' && '.draft>.in',
    page === 'dokazy' && '.q',
    page === 'doma' && '.qa>div,#lib>div'
  ].filter(Boolean).join(',');
  const blocks = [], occurrences = new Map();
  const headings = new Map();
  const pageTitle = plain(doc.querySelector('h1'),lang);
  for (const meeting of doc.querySelectorAll('article.m')) {
    meeting.dataset.context = plain(meeting.querySelector('h2'),lang);
  }
  for (const el of doc.querySelectorAll(selectors)) {
    if (el.matches('[data-skip],.sr,#print *,#n,#count,[data-report],#done') ||
        el.closest(foreign(doc, lang)) || el.querySelector('.fix') ||
        el.parentElement.closest('li,tr,blockquote,label.tick' + (page === 'doma' ? ',.qa>div,#lib>div' : ''))) continue;
    const text = plain(el, lang);
    if (!text) continue;
    const scope = el.closest('details,article,section,[data-panel],header,footer,main');
    const heading = el.matches('h1,h2,h3,h4,summary,.t label');
    if (heading) headings.set(scope, text);
    let nearest = '', context = '';
    for (let n = el; n; n = n.parentElement) {
      if (!nearest && headings.has(n)) nearest = headings.get(n);
      if (n.dataset.context) context = n.dataset.context;
    }
    const title = [context !== nearest && context,nearest || pageTitle].filter(Boolean).join(' · ');
    const hash = fingerprint(text);
    const base = hash + '-' + fingerprint(title);
    const occurrence = (occurrences.get(base) || 0) + 1;
    occurrences.set(base, occurrence);
    blocks.push({el, text, title, hash, key:base + '-' + occurrence, heading});
  }
  return blocks;
}

export function markers(blocks, t, open, approve) {
  const doc = blocks[0].el.ownerDocument;
  const button = (cls, label, action) => {
    const b = doc.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.setAttribute('aria-label', label);
    b.onclick = e => { e.stopPropagation(); action(); };
    return b;
  };
  for (const [i, b] of blocks.entries()) {
    const {el} = b;
    const holder = doc.createElement('span');
    holder.className = 'review-tools';
    holder.lang = doc.documentElement.lang;
    b.marker = button('review-mark', t('mark'), () => open(b));
    holder.append(b.marker);
    // Each section ends at the next same-level heading, or at its own container.
    if (b.heading) {
      const scope = el.closest('details,article,[data-panel],section,header,footer,main,.t');
      const level = el.matches('summary,label') ? 4 : Number(el.tagName[1]);
      const group = [b];
      for (let j=i+1; j<blocks.length; j++) {
        const next = blocks[j].el;
        if (!scope?.contains(next) || (next.matches('h1,h2,h3,h4') && Number(next.tagName[1]) <= level)) break;
        group.push(blocks[j]);
      }
      if (group.length > 1) {
        const section = button('review-section', t('section') + ' · ' + b.title, () => approve(group));
        section.textContent = t('section');
        holder.append(section);
      }
    }
    // No overlay. In particular, never put a button inside a phone link or a label.
    if (el.matches('a')) {
      const wrap = doc.createElement('div');
      wrap.className = 'review-phone';
      el.replaceWith(wrap);
      wrap.append(el,holder);
    } else if (el.matches('summary,label,.q[role=group],#time>div,.say>div')) {
      el.after(holder);
    } else if (el.matches('tr')) el.lastElementChild.append(holder);
    else if (el.matches('.steps li')) el.firstElementChild.append(holder);
    else el.append(holder);
  }
}

const markerCSS = `
[hidden]{display:none!important}
html{scroll-behavior:auto!important;scroll-padding-top:6px!important}
body{overflow-wrap:anywhere}
.jump,.bar,.run{position:static!important}
body :is(button,summary,select){min-height:44px}
body :is(.run,.tabs span,.cal small,.cal i,.when small){font-size:15px}
body .facts p,body .q details li{font-size:17px}
body .review-tools button{word-break:normal}
.review-tools:has(.review-section){width:100%}
body :is(.facts,.q details ul,details summary){font-size:max(17px,1em)}
.review-tools{display:inline-flex!important;flex-wrap:wrap;vertical-align:middle;align-items:center;max-width:100%;gap:4px;line-height:1;margin:2px 0;padding:0!important;border:0!important}
body .review-tools button{
 font:600 15px/1.18 system-ui,sans-serif!important;letter-spacing:normal;text-transform:none;
 background:light-dark(#f6faf8,#1b342e)!important;color:light-dark(#23594c,#ccf1de)!important;
 border:1px solid light-dark(#a9c9ba,#618479)!important;border-radius:12px!important;
 box-sizing:border-box;min-width:44px;min-height:44px;max-width:100%;cursor:pointer;
 padding:6px 9px!important;margin:0 0 0 4px!important;overflow-wrap:anywhere;
}
body .review-tools .review-mark:not([data-value]){font-size:23px!important;font-weight:400!important}
body .review-tools [data-value=wrong]{color:light-dark(#9c2d24,#ffc6bb)!important;background:light-dark(#fff0ef,#542820)!important}
body .review-tools [data-value=unsure]{color:light-dark(#734400,#ffdfa9)!important;background:light-dark(#fff4dc,#4d3515)!important}
body .review-tools button:is(:hover,:focus),body .review-tools .selected{outline:3px solid #e89a13!important;outline-offset:1px;box-shadow:0 0 0 5px #252a32}
body :is(h1,h2,h3,h4) .review-tools{display:flex!important;flex-basis:100%;margin-top:6px}
.run{flex-wrap:wrap;gap:4px!important}
.review-phone a{display:block;overflow-wrap:anywhere}
.review-info{padding:12px;background:var(--soft);font-weight:600}
.review-examples{margin:12px 0;padding:12px;border:1px solid var(--line)}
.review-examples summary{cursor:pointer}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
`;
