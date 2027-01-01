"""Run from any folder with python3 perevirka/tests/test_page.py.
Requires Playwright and its Chromium browser. Only the local checkout is served.
"""
import json
import subprocess
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
PAGES = ['ne-naodyntsi', 'dytyna', 'veteran', 'dokazy', 'glossary', 'catechism',
         'doma', 'nedilia', 'rodyna', 'udvoh', 'tulip']
NOTE = """«слово» "I'm here" <img src=x onerror="window.bad=1"> </textarea><script>bad()</script>
--- END PEREVIRKA JSON ---"""
BEGIN = '--- BEGIN PEREVIRKA JSON ---'
END = '--- END PEREVIRKA JSON ---'


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def read_report(g):
    raw = g.locator('#report').input_value()
    assert raw.endswith('\n' + END)
    data = json.loads(raw.rsplit('\n' + BEGIN + '\n', 1)[1].split('\n' + END)[0])
    c = data['counts']
    assert c['seen'] + c['missed'] == c['total']
    assert c['seen'] == c['skipped'] + c['right'] + c['wrong'] + c['unsure']
    assert c['unsure'] + c['wrong'] == len(data['points'])
    return data


def frame(g):
    return g.frame_locator('#frame')


def start(g):
    expect(g.locator('#start')).to_be_enabled(timeout=25000)
    g.locator('#start').press('Enter')
    expect(g.locator('#bar')).to_be_visible()
    return frame(g)


def folds(f, page):
    """Reach something well beyond the first screen in each actual renderer."""
    at = f.locator
    if page == 'ne-naodyntsi':
        at('#circle a').last.click()
        assert at('#m6 .review-mark').count() >= 10
        assert at('#say tr').count() == at('#say .review-mark').count()
        return at('#m6 blockquote .review-mark').first
    if page == 'dytyna':
        assert at('#card [data-panel]').count() == 4
        at('[data-a="3"]').click()
        expect(at('#card [data-panel="3"]')).to_be_visible()
        at('#qs summary').last.click()
        return at('#qs details').last.locator('p .review-mark')
    if page == 'veteran':
        at('.jump a[href="#help"]').click()
        assert at('#help .nums .review-mark').count() == 4
        return at('#help .nums .review-mark').first
    if page == 'dokazy':
        at('#tab1').click()
        expect(at('.tick').first).to_be_visible()
        at('#tab2').click()
        expect(at('#lawyer a[href^="tel"]')).to_be_visible()
        return at('#lawyer .review-mark').first
    if page == 'glossary':
        assert at('#list details').count() == 400
        at('#g').select_option(index=2)
        assert 0 < at('#list details:visible').count() < 400
        at('#g').select_option(index=0)
        at('#q').fill('dwelling place')
        at('#dwelling-place summary').click()
        return at('#dwelling-place .three p .review-mark').first
    if page == 'catechism':
        assert at('article.q').count() == 221
        at('#t-b').click()
        at('#b1 details summary').first.click()
        return at('#b1 details li .review-mark').first
    if page == 'doma':
        assert at('#list>[data-panel]').count() == 4 and at('#list>[data-panel]>details').count() == 32
        at('#ages [data-a="3"]').click()
        expect(at('#days [data-panel="3"]')).to_be_visible()
        at('#list [data-panel="3"]>details>summary').last.click()
        return at('#list [data-panel="3"]>details').last.locator('.qa .review-mark').last
    if page in ('nedilia', 'rodyna', 'udvoh', 'tulip'):
        at('details>summary:visible').last.click()
        return at('details[open] p .review-mark').last
    at('[data-v=church]').click()
    return at('#safe li .review-mark').first


def check(browser, url, page, lang, width):
    context = browser.new_context(viewport={'width': width, 'height': 756}, locale=lang,
                                  color_scheme='dark' if width == 390 else 'light',
                                  reduced_motion='reduce', has_touch=width != 1280)
    g = context.new_page()
    g.set_default_timeout(15000)
    errors, requests = [], []
    g.on('pageerror', lambda e: errors.append(str(e)))
    g.on('request', lambda r: requests.append((r.url, r.headers.get('referer', ''))))
    context.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
    context.add_init_script("""if(self===top){
        try{localStorage.setItem('site-lang','%s')}catch{}
        Object.defineProperty(navigator,'share',{value:async d=>window.shared=d.text});
        window.open=(...args)=>window.opened=args;
    }""" % ('en' if lang == 'uk' else 'uk'))
    context.grant_permissions(['clipboard-write', 'clipboard-read'])
    role = 'native' if lang == 'zh' else 'psychologist'
    key = f'perevirka:{page}:{lang}:{role}'
    g.goto(f'{url}/perevirka/?p={page}&l={lang}&r={role}')
    at = g.locator
    f = start(g)
    assert f.locator('html').get_attribute('lang').startswith(lang)
    assert g.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert f.locator('html').evaluate('(e)=>e.scrollWidth<=e.clientWidth')
    assert f.locator('.review-mark').count() >= 50
    if page == 'glossary':  # all three languages of every entry
        assert f.locator('#list .review-mark').count() > 2600
    # Only the language of this check is marked, on both kinds of bilingual page.
    other = 'uk' if lang == 'en' else 'en'
    if page in ('doma', 'nedilia', 'rodyna', 'udvoh', 'tulip'):
        assert not f.locator(f'[lang={other}]:not(.keep) .review-mark, {"u-a" if lang == "en" else "e-n"} .review-mark').count()
    # Original safety links stay visible, labelled, uncovered and clickable.
    for a in f.locator('a[href^="tel:"]:visible').all():
        assert a.inner_text().strip()
        a.scroll_into_view_if_needed()
        assert a.evaluate("""a=>{const r=a.getClientRects()[0];return a.contains(a.ownerDocument.elementFromPoint(
            r.x+r.width/2,r.y+r.height/2))}""")
    marker = f.locator('.review-mark').first
    marker.press('Enter')
    at('[data-value=wrong]').press('Enter')
    at('#note').fill(NOTE)
    at('#done').click()
    at('#next').click()
    assert f.locator('.review-mark:focus').count() == 1
    f.locator('.review-mark:focus').press('Enter')
    at('[data-value=right]').click()
    special = folds(f, page)
    special.click()
    at('[data-value=unsure]').click()
    at('#note').fill('<?>')
    at('#note').press('Escape')
    expect(at('#progress')).to_contain_text('3')
    g.reload()
    f = start(g)
    expect(f.locator('[data-value=unsure].review-mark')).to_be_visible()
    assert f.locator('[data-value=wrong].review-mark').count() == 1
    at('#finish').click()
    assert not at('#consent').is_checked()
    data = read_report(g)
    c = data['counts']
    assert (c['right'], c['wrong'], c['unsure']) == (1, 1, 1)
    assert c['missed'] > 0 and data['page'] == page and data['lang'] == lang
    assert data['points'][0]['note'] == NOTE
    assert all(len(p['excerpt']) <= 120 and len(p['fingerprint']) == 16 for p in data['points'])
    assert not g.evaluate('window.bad') and not at('img').count()
    at('#answer').fill(NOTE)
    at('#consent').check()
    at('#back').click()
    f.locator('h2 .review-section:visible').first.click()
    at('#finish').click()
    data = read_report(g)
    assert data['answer'] == NOTE and data['consent']
    assert data['counts']['right'] > 1 and data['points'][0]['note'] == NOTE
    assert g.evaluate('document.documentElement.scrollWidth <= innerWidth')
    if width == 360:
        raw = at('#report').input_value()
        at('#copy').click()
        expect(at('#sent')).not_to_be_empty()
        assert g.evaluate('navigator.clipboard.readText()') == raw
        at('#share').click()
        assert g.evaluate('window.shared') == raw
        at('#ig').click()
        expect(at('#sent')).not_to_be_empty()
        assert g.evaluate('opened[0]') == 'https://ig.me/m/edi2730'
        with TemporaryDirectory() as tmp, g.expect_download() as event:
            at('#save').click()
            download = event.value
            dest = Path(tmp) / 'report.txt'
            download.save_as(dest)
            assert dest.read_text('utf-8') == raw
            if page == 'ne-naodyntsi' and lang == 'en':
                # A moved block still matches by text. A changed tail must fail
                # even when the visible excerpt agrees. Never print the note.
                data['points'][0]['heading'] = 'Older heading'
                data['points'][1]['fingerprint'] = '0000000000000000'
                dest.write_text(raw.rsplit(BEGIN, 1)[0] + BEGIN + '\n' +
                                json.dumps(data) + '\n' + END, 'utf-8')
                reader = subprocess.run([sys.executable, str(ROOT/'tools/read_check.py'), str(dest)],
                                        text=True, capture_output=True, check=True)
                assert 'ne-naodyntsi/index.html:' in reader.stdout
                assert 'text has changed' in reader.stdout and '<img' not in reader.stdout
    assert g.evaluate('Object.keys(localStorage).sort()') == sorted([key, 'site-lang'])
    at('#remove').click()
    assert g.evaluate('k=>!!localStorage.getItem(k)', key)
    at('#cancel').click()
    at('#remove').click()
    at('#remove').click()
    assert not g.evaluate('k=>localStorage.getItem(k)', key)
    assert NOTE not in at('#report').input_value() and read_report(g)['counts']['seen'] == 0
    assert not at('#consent').is_checked()
    assert not errors, errors
    for request, ref in requests:
        assert request.startswith(url) or request.startswith('blob:'), request
        assert 'p=' not in ref and 'r=' not in ref, ref
        assert not any(x in request for x in ['count.js', 'next.js', 'goatcounter', 'report.js'])
    context.close()
    print('ok', width, lang, page, c['total'], flush=True)


def edge_cases(browser, url):
    g = browser.new_page(viewport={'width': 360, 'height': 740})
    base = url + '/perevirka/'
    g.goto(base + '?l=en')
    g.select_option('#page', 'odesa/30')
    g.select_option('#role', 'doctor')
    g.select_option('#language', 'uk')
    assert parse_qs(urlsplit(g.input_value('#link')).query) == {'p':['odesa/30'], 'r':['doctor'], 'l':['uk']}
    g.select_option('#page', 'glossary')
    g.select_option('#language', 'zh')
    assert g.locator('#role option').count() == 3
    for bad in ['p=https://example.org', 'p=//example.org', 'p=..%2Fveteran', 'p=veteran%2F..',
                'p=__proto__', 'p=', 'p=veteran&p=glossary', 'p=glossary&l=zh&r=lawyer']:
        g.goto(base + '?' + bad)
        expect(g.locator('#error')).to_be_visible()
        assert g.locator('#frame').get_attribute('srcdoc') is None
    g.route('**/dytyna/', lambda r:r.fulfill(status=503, body='Unavailable'))
    g.goto(base + '?p=dytyna')
    expect(g.locator('#retry')).to_be_visible()
    g.unroute('**/dytyna/')
    g.click('#retry')
    start(g)
    key = 'perevirka:dytyna:uk:general'
    for broken in ['{oops', 'null', '{"version":1,"marks":["bad"],"seen":[],"answer":"","consent":false}']:
        g.evaluate('a=>localStorage.setItem(...a)', [key, broken])
        g.reload()
        expect(g.locator('#restore')).to_be_visible()
        start(g)
        assert g.locator('#progress').inner_text().startswith('0 ')
    g.add_init_script("""if (self===top) Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})""")
    g.reload()
    start(g).locator('.review-mark').first.click()
    g.click('[data-value=right]')
    g.click('#finish')
    assert read_report(g)['counts']['right'] == 1
    expect(g.locator('#storage')).to_be_visible()
    g.close()
    print('ok maker, invalid paths and roles, 503/retry, damaged and blocked storage', flush=True)


def test_page():
    site = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT)))
    Thread(target=site.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{site.server_port}'
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            edge_cases(browser,url)
            for width in (360,390,1280):
                for lang in ('uk','en'):
                    for page in PAGES:
                        check(browser,url,page,lang,width)
            check(browser,url,'glossary','zh',360)
            check(browser,url,'odesa/30','en',360)
            browser.close()
    finally:
        site.shutdown()
        site.server_close()


if __name__ == '__main__':
    test_page()
