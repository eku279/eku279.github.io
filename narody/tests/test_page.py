"""python3 narody/tests/test_page.py (Playwright and Chromium or Chrome)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import re
import shutil
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'narody'))
sys.dont_write_bytecode = True
import build

before = (ROOT / 'narody/index.html').read_text('utf-8')
build.build()      # also compares every verse with the site's Bible files
assert (ROOT / 'narody/index.html').read_text('utf-8') == before, 'Run python3 narody/build.py'
items = json.loads((ROOT / 'narody/peoples.json').read_text('utf-8'))


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
SITE = f'http://127.0.0.1:{server.server_port}'
bad = []
with sync_playwright() as pw:
    try:
        b = pw.chromium.launch()
    except Exception:
        b = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))

    def page(**o):
        p = b.new_page(**o)
        p.on('pageerror', lambda e: bad.append(str(e)))
        p.on('response', lambda r: bad.append(r.url) if r.status >= 400 else None)
        p.on('request', lambda r: bad.append('outside: ' + r.url) if not r.url.startswith((SITE, 'data:')) else None)
        return p

    for l in ('uk', 'en'):
        for w in (360, 390, 1280):
            for t in ('light', 'dark'):
                p = page(viewport=dict(width=w, height=800), color_scheme=t, reduced_motion='reduce')
                p.goto(f'{SITE}/narody/?l={l}')
                p.evaluate('document.fonts.ready')
                p.evaluate("document.querySelectorAll('details').forEach(d => { d.name = ''; d.open = true })")
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'), (l, w)
                assert p.evaluate('document.documentElement.lang') == l
                small = p.evaluate("""[...document.querySelectorAll('.bar a,button,summary,.btn')].filter(e => e.offsetWidth && (e.offsetHeight < 48 || e.offsetWidth < 44)).map(e => e.textContent)""")
                assert not small, small
                tiny = p.evaluate("""[...document.querySelectorAll('main *')].filter(e => e.offsetWidth && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 16).map(e => e.textContent)""")
                assert not tiny, tiny
                other = 'en' if l == 'uk' else 'uk'
                assert p.evaluate(f"""[...document.querySelectorAll('body [lang={other}]:not(.keep)')].every(e => !e.offsetWidth)""")
                assert p.evaluate("Object.keys(localStorage).length") == 0
                p.close()
    # Each date has one people, all fourteen come round, and the button goes on from there.
    p = page()
    seen = []
    for day in range(1, 15):
        p.clock.set_fixed_time(f'2027-03-{day:02}T12:00:00')
        p.goto(SITE + '/narody/?l=en')
        seen.append(p.inner_text('#today .top b').strip())
    assert sorted(seen) == sorted(i['name'][1] for i in items), seen
    p.click('#other')
    assert p.inner_text('#today .top b').strip() == seen[0]
    p.goto(SITE + '/narody/?l=en#uihury')
    assert p.is_visible('#uihury .prayer')
    p.click('[data-s=uk]')
    assert p.evaluate("localStorage.getItem('site-lang')") == 'uk'
    # Without scripts the list can still be read.
    q = b.new_context(java_script_enabled=False).new_page()
    q.goto(SITE + '/narody/')
    q.click('#turky summary')
    assert q.is_visible('#turky .prayer')
    for l in ('uk', 'en'):
        p.goto(f'{SITE}/narody/?l={l}')
        p.emulate_media(media='print')
        assert p.locator('#paper li:visible').count() == 14
        pdf = p.pdf(prefer_css_page_size=True)
        assert len(re.findall(rb'/Type\s*/Page\b', pdf)) == 1, 'The sheet must stay on one page'
        p.emulate_media(media='screen')
    b.close()
bad = [x for x in bad if 'goatcounter' not in x]
assert not bad, bad
print('ok: 14 peoples, two languages, three widths, light and dark, dates, no scripts, one A4 page')
