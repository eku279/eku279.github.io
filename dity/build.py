"""Writes dity/index.html and the two PDFs (arkushi.pdf, sheets.pdf).

    python3 dity/build.py            the page
    python3 dity/build.py --pdf      the page, both PDFs and share.png (needs playwright and Chrome)

The words are in template.html (the page) and sheets.html (the sheets), always as {{Ukrainian|English}}.
Verses come from interpreter/bible: {{v:MRK 10 14}}.
"""
import functools, html, http.server, json, re, sys, threading
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
FILES = {'MRK': 'gospels', 'EPH': 'letters', '1JN': 'letters', '1CO': 'letters'}
LANG = {'uk': 0, 'en': 1}

def verse(lang, book, c, n):
    t = json.loads((ROOT / f'interpreter/bible/{lang}-{FILES[book]}.json').read_text('utf-8'))[book]['v'][c][n]
    t = re.sub(r'\s+', ' ', t).strip()
    if (book, c, n) == ('MRK', '10', '14'):            # only what Jesus says
        t = re.split('[«“]', t, maxsplit=1)[1].rstrip('»”')
    return html.escape(t, quote=False)

def verses(t):
    t = re.sub(r'\{\{v:(\w+) (\d+) (\d+) (uk|en)\}\}', lambda m: verse(m[4], m[1], m[2], m[3]), t)
    return re.sub(r'\{\{v:(\w+) (\d+) (\d+)\}\}', lambda m: '{{%s|%s}}' % (verse('uk', *m.groups()), verse('en', *m.groups())), t)

PAIR = re.compile(r'\{\{([^{}|]*)\|([^{}|]*)\}\}')
HOOK = '<path d="M84 0v17a9 9 0 0 1-18 0" fill="none" stroke="#14264a" stroke-width="5" stroke-linecap="round"/>'
def coat(body): return f'<svg viewBox="0 0 150 172" aria-hidden="true"><g stroke="#14264a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">{body}</g>{HOOK}</svg>'
JACKET = lambda c, extra='': f'<path fill="{c}" d="M56 36 30 50 10 104l20 9 10-22v62h70V91l10 22 20-9-20-54-26-14q-19 13-38 0z"/><path fill="none" d="M75 43v110"/>' + extra
COATS = [
    ('start', 'Починаємо з нуля', 'Starting from nothing', 'Шість умов і план на вісім тижнів', 'Six things to have and a plan for eight weeks',
     coat('<path fill="#a61e1b" d="M52 40q-4-24 23-24t23 24q-23 15-46 0z"/>' + JACKET('#d8352f', '<path fill="#fff" d="M50 108h16v15H50zM84 108h16v15H84z"/>'))),
    ('sunday', 'Уже служу з дітьми', 'Already serving children', 'План години, історія, важкі запитання', 'The hour, the story, hard questions',
     coat('<path fill="none" d="M58 62q0-42 17-46 17 4 17 46"/><path fill="#1f6b45" d="M50 62h50l16 24v68H34V86z"/><path fill="#fff" d="M50 104h50v30H50z"/><path fill="none" d="M75 104v30"/><path stroke="#ffc52e" stroke-width="6" d="M58 110V92"/><path stroke="#d8352f" stroke-width="6" d="M90 110V88"/>')),
    ('pastor', 'Пастор або служитель', 'Pastor or leader', 'Що затвердити й про що питати', 'What to approve and what to ask',
     coat('<g transform="translate(0 -11)"><path fill="#33508c" d="M54 32 26 46 10 126l19 5 9-34v66h74V97l9 34 19-5-16-80-28-14-21 20z"/><path fill="#fff" d="m60 31 15 21 15-21z"/><path fill="none" d="M75 54v109M50 120h12M88 120h12"/></g>')),
    ('parents', 'Мама чи тато', 'Mum or dad', 'Що спитати в церкві й що робити вдома', 'What to ask the church and what to do at home',
     coat('<g transform="translate(0 -11)"><path fill="#f4f1ff" d="M58 30 36 42 20 100l16 7 8-24v76h62V83l8 24 16-7-16-58-22-12q-17 12-34 0z"/><path fill="#7a3d8c" d="M54 30q21 20 42 0l5 13q-12 10-19 11l5 52H70l3-51q-12-2-24-12z"/><path fill="none" d="M71 92h15M71 80h14"/></g>')),
]
SMALL = ['#d8352f', '#1d4fb8', '#1f8a55', '#ffc52e', '#7a3d8c', '#e0701c']
AGES = [('До 2 років', 'Under 2', 3), ('2–3 роки', '2–3 years', 4), ('4–8 років', '4–8 years', 6), ('9–12 років', '9–12 years', 8), ('13–17 років', '13–17 years', 10)]

def both(uk, en): return '{{%s|%s}}' % (uk, en)
def parts():
    readme = (ROOT / 'interpreter/README.md').read_text('utf-8').split('- Ukrainian Bible: ', 1)[1].splitlines()[0]
    notice = re.sub(r'\[([^]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', html.escape(readme)).replace('`bible/uk-*.json`', '<code>bible/uk-*.json</code>')
    d = {'coats': ''.join(f'<a class="coat" href="#{i}">{svg}<b>{both(u, e)}</b><span>{both(a, b)}</span></a>' for i, u, e, a, b, svg in COATS), 'notice': notice,
         'ages': ''.join(f'<div class="age" data-per="{r}"><span>{both(u, e)}</span><button type="button" data-say="Менше: {u}|Fewer: {e}">−</button><output>0</output><button type="button" data-say="Більше: {u}|More: {e}">+</button></div>' for u, e, r in AGES),
         'rows': ''.join(f'<tr><td>{i}</td>' + '<td></td>' * 5 + '</tr>' for i in range(1, 19))}
    for i, c in enumerate(SMALL, 1):
        d[f'h{i}'] = f'<svg viewBox="0 0 150 172" aria-hidden="true"><path d="M84 0v17a9 9 0 0 1-18 0" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path fill="{c}" d="M56 36 30 50 8 104l22 10 10-22v62h70V92l10 22 22-10-22-54-26-14q-19 13-38 0z"/></svg>'
    return d
# who has reviewed it: fill in after a review
REVIEW = (' й перевірено за допомогою Google Antigravity', ' and checked with Google Antigravity')

def page():
    t = (HERE / 'template.html').read_text('utf-8').replace('{{review_uk}}', REVIEW[0]).replace('{{review_en}}', REVIEW[1])
    d = parts(); t = re.sub(r'\{\{(\w+)\}\}', lambda m: d[m[1]], t); t = verses(t)
    t = PAIR.sub(lambda m: (f'<u-a>{m[1]}</u-a>' if m[1] else '') + f'<e-n>{m[2]}</e-n>', t)
    if '{{' in t: sys.exit('unfilled: ' + t[t.index('{{'):][:80])
    (HERE / 'index.html').write_text(t, 'utf-8')

def pdfs():
    from playwright.sync_api import sync_playwright
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=s.serve_forever, daemon=True).start()
    src = re.sub(r'\{\{rows\}\}', parts()['rows'], (HERE / 'sheets.html').read_text('utf-8'))
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); q = b.new_page()
        for lang, name in (('uk', 'arkushi'), ('en', 'sheets')):
            tmp = HERE / f'.{name}.html'; tmp.write_text(PAIR.sub(lambda m: m[1 + LANG[lang]], src).replace('lang="uk"', f'lang="{lang}"'), 'utf-8')
            try:
                q.goto(f'http://127.0.0.1:{s.server_port}/dity/.{name}.html'); q.evaluate('document.fonts.ready')
                over = q.evaluate('[...document.querySelectorAll("section")].map((e,i)=>e.scrollHeight>e.clientHeight+1?i+1:0).filter(Boolean)')
                if over: sys.exit(f'{name}: sheet {over} is too full')
                q.pdf(path=str(HERE / f'{name}.pdf'), prefer_css_page_size=True, print_background=True)
            finally: tmp.unlink()
        q = b.new_page(viewport={'width': 1200, 'height': 630}); rail = ''.join(c[5] for c in COATS)
        q.goto(f'http://127.0.0.1:{s.server_port}/404'); q.set_content(f'<link rel="stylesheet" href="/fonts/geologica.css"><style>*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;font-family:Geologica;color:#14264a;background:#fff;position:relative;overflow:hidden}}h1{{font-size:92px;line-height:1;font-weight:800;letter-spacing:-.02em;padding:44px 60px 0}}.p{{position:absolute;inset:278px 0 0;background:#ffc52e;border-top:10px solid #14264a;padding:34px 60px}}.r{{display:flex;justify-content:space-between;border-top:22px solid #9a5a2b}}svg{{width:236px}}</style><h1>Дитяче служіння<br>з нуля</h1><div class="p"><div class="r">{rail}</div></div>')
        q.wait_for_timeout(700); q.evaluate('document.fonts.ready'); q.screenshot(path=str(HERE / 'share.png')); b.close()

page()
if '--pdf' in sys.argv: pdfs()
