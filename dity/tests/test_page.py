"""python3 dity/tests/test_page.py [folder for pictures]     needs playwright and Chrome"""
import functools, http.server, pathlib, re, subprocess, sys, threading
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=R)); threading.Thread(target=S.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{S.server_port}/dity/'
def ok(what, yes):
    print('ok  ' if yes else 'BAD ', what); ok.bad += not yes
ok.bad = 0
old = (R / 'dity/index.html').read_text('utf-8'); subprocess.run([sys.executable, R / 'dity/build.py'], check=True)
ok('index.html is what the template writes', old == (R / 'dity/index.html').read_text('utf-8'))
ok('as many Ukrainian as English texts', abs(old.count('<u-a>') - old.count('<e-n>')) <= 1)
nums = lambda p: {n.replace(' ', '').replace('\u00a0', '') for n in re.findall(r'\b(?:116 ?111|0 800 500 225|15-47|102|103|112|0 800 210 160)\b', (R / p).read_text('utf-8'))}
ok('help numbers are all there', nums('dity/index.html') == {'116111', '0800500225', '15-47', '102', '103', '112', '0800210160'})
with sync_playwright() as p:
    try: b = p.chromium.launch()
    except Exception: b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for w in (360, 390, 1280):
        for l in ('uk', 'en'):
            for scheme in ('light', 'dark'):
                q = b.new_context(viewport={'width': w, 'height': 844}, color_scheme=scheme).new_page(); err = []; q.on('pageerror', lambda e: err.append(str(e)))
                q.goto(U + '?l=' + l); q.wait_for_timeout(500)
                ok(f'{w} {l} {scheme}: no errors, nothing too wide', not err and q.evaluate('document.documentElement.scrollWidth<=innerWidth'))
                if OUT: q.screenshot(path=str(OUT / f'dity-{w}-{l}-{scheme}.png'), full_page=True)
    q.goto(U + '?l=en'); q.wait_for_timeout(300)
    need = lambda: q.inner_text('#need'); plus = lambda i, n: [q.locator('.age').nth(i).locator('button').nth(1).click() for _ in range(n)]
    ok('two adults at the start', need() == '2'); plus(2, 12); ok('12 children aged 4 to 8: two', need() == '2')
    plus(2, 1); ok('13: three', need() == '3'); plus(0, 3); ok('and three under 2: four', need() == '4')
    ok('English hides Ukrainian', q.evaluate("getComputedStyle(document.querySelector('u-a')).display") == 'none' and q.is_visible('a[href="sheets.pdf"]') and not q.is_visible('a[href="arkushi.pdf"]'))
    bad = q.evaluate("[...document.querySelectorAll('nav a[href^=\"#\"],main a[href^=\"#\"]')].filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash)"); ok('links inside the page work', not bad)
    b.close()
for f in ('arkushi', 'sheets'): ok(f + ': five pages', len(re.findall(rb'/Type\s*/Page\b(?!s)', (R / f'dity/{f}.pdf').read_bytes())) == 5)
sys.exit(bool(ok.bad))
