"""python dvi-khvylyny/tests/test_page.py [screenshot-directory]
Requires playwright (with Chromium), pillow and zxing-cpp. No external HTTP requests.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
import sys
from threading import Thread

from PIL import Image
from playwright.sync_api import sync_playwright
import zxingcpp

ROOT = Path(__file__).resolve().parents[2]
SHOTS = Path(sys.argv[1]) if len(sys.argv) == 2 else None
BASE = 'https://eku279.github.io/'
TALKS = {
    'war': ('Якщо Бог є, чому йде війна?', 'If there is a God, why is there a war?'),
    'proof': ('Наука все пояснила. Де докази, що Бог є?', 'Science has explained everything. Where is the proof of God?'),
    'death': ('Смерть і вічне життя', 'Death and eternal life'),
    'forgive': ('Мене Бог не простить', 'God won’t forgive me'),
}
KEY = 'two-minutes-totals'


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


BOUNDS = """() => {
  const problems = [];
  const root = document.documentElement;
  if (root.scrollHeight>innerHeight || root.scrollWidth>innerWidth || scrollY || scrollX)
    problems.push([root.scrollWidth,root.scrollHeight,scrollX,scrollY]);
  for (const el of document.querySelectorAll('header *,main *')) {
    if (el instanceof SVGElement || !el.getClientRects().length) continue;
    const box = el.getBoundingClientRect(), css = getComputedStyle(el);
    if (box.left<-.5 || box.top<-.5 || box.right>innerWidth+.5 || box.bottom>innerHeight+.5 ||
        el.scrollWidth>el.clientWidth+1 || (css.overflowY!=='visible' && el.scrollHeight>el.clientHeight+1))
      problems.push([el.outerHTML.slice(0,65),box.toJSON(),el.scrollWidth,el.scrollHeight]);
    if (el.matches('button,a') && box.height<64) problems.push('short button');
    if (el.matches('h1,.verse,.btn:not(.minor),.word') && parseFloat(css.fontSize)<28)
      problems.push('small type');
    if (el.matches('.hint') && (parseFloat(css.fontSize)<15 || parseFloat(css.fontSize)>17))
      problems.push('wrong English size');
  }
  return problems;
}"""


def walk(browser, site, width, height, en):
    ctx = browser.new_context(viewport=dict(width=width, height=height), is_mobile=True, has_touch=True,
                              color_scheme='dark' if width == 360 else 'light',
                              reduced_motion='reduce' if width == 360 else 'no-preference',
                              permissions=['clipboard-read', 'clipboard-write'])
    page = ctx.new_page()
    errors, requests, captured = [], [], set()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: requests.append(r.url))
    page.set_default_timeout(4000)
    url = site + '/dvi-khvylyny/'
    page.goto(url)
    page.wait_for_selector('#offline:visible')
    page.evaluate("document.fonts.ready")
    button = lambda action: page.locator(f'[data-do="{action}"]').last
    click = lambda action: button(action).tap()
    totals = lambda: page.evaluate('(key)=>JSON.parse(localStorage.getItem(key))', KEY)
    save = lambda rows: page.evaluate('([key,r])=>localStorage.setItem(key,JSON.stringify(r))', [KEY, rows])

    def shot(name):
        if SHOTS and width == 390 and name not in captured:
            captured.add(name)
            page.screenshot(path=SHOTS / ('en' if en else 'uk') / (name + '.png'), animations='disabled')

    def check(name, calm=False):
        page.evaluate('document.fonts.ready')
        assert page.locator('body.card').count()
        assert bool(page.locator('.calm').count()) == calm, name
        assert page.locator('#offline').is_hidden() and page.locator('footer').is_hidden()
        assert page.locator('html').get_attribute('lang') == ('en' if en else 'uk')
        if en:
            assert not page.locator('main .hint').count()
        if width == 360:
            assert page.evaluate('document.getAnimations().length') == 0
        else:
            page.evaluate('Promise.all(document.getAnimations().map(a=>a.finished))')
        problems = page.evaluate(BOUNDS)
        assert not problems, (width, en, name, problems)
        assert button('home').is_visible()
        shot(name)

    def decode(expected):
        pixels = Image.open(BytesIO(page.locator('.qr').screenshot()))
        result = zxingcpp.read_barcode(pixels)
        assert result and result.text == expected, (expected, result and result.text)

    def hello(which='long'):
        click(which)
        if en:
            click('language')
        check('01-hello' if which == 'long' else '01-hello-short')

    if not en:
        click('language')
    assert page.locator('#name').input_value() == ('Edison' if en else 'Едісон')
    shot('00-start')
    page.locator('#name').fill('Alex <b>')
    page.reload()
    assert page.locator('#name').input_value() == 'Alex <b>'
    click('hello')
    assert 'Alex <b>' in page.inner_text('h1')
    click('back')
    page.locator('#name').fill('')
    hello()
    click('no')
    check('02-no')
    assert page.locator('main button').count() == 1 and not page.locator('main a,main svg').count()
    assert totals() is None
    click('home')
    for section in ['practice', 'help', 'phrases']:
        click(section)
        shot(section)
        if section == 'practice':
            assert page.locator('.entry button').count() == 6
        if section == 'phrases':
            for i in range(8):
                click(f'phrase:{i}')
                if en and not i:
                    click('language')
                check(f'phrase-{i+1}', i in [0, 4, 6, 7])
                if i == 6:
                    assert not page.locator('main a').count()
                if i == 7:
                    decode(BASE + ('koly/en/' if en else 'koly/'))
                    assert page.get_attribute('main a','href') == ('/koly/en/' if en else '/koly/')
                click('back')
        click('back')
    page.evaluate("localStorage.setItem('two-minutes-totals','{')")
    click('totals')
    assert page.locator('#results b').all_inner_texts() == ['0']*20
    click('back')
    save([None, [-3], 'bad', [True, 1.2]])
    hello()
    click('ice')
    check('03-ice')
    for i in range(5):
        click(f'word:{i}')
        check(f'04-word-{i+1}')
        assert page.locator('.word u').count() == (i != 3)
        for j in range(3):
            click(f'reply:{j}')
            check(f'05-reply-{j+1}')
            click('back')
        click('back')
    click('word:0')
    click('reply:0')
    click('question:0')
    click('answer:2')
    page.reload()
    assert page.locator('body.home').count() and totals()[1] == [-3]
    page.locator('button[data-do=long]').focus()
    page.keyboard.press('Enter')
    page.keyboard.press('Tab')
    assert page.evaluate('document.activeElement.dataset.do') == 'ice'
    page.keyboard.press('Space')
    assert page.locator('body[data-page=ice]').count()
    click('home')
    for ans in range(6):
        if ans == 4:
            save([[0]*5 for _ in range(3)] + [[7,4,3,3,3]])
        before = totals()
        hello()
        click('ice')
        click('question:0')
        for q in range(4):
            check(f'06-question-{q+1}', q == 3)
            if ans == 5:
                click('skip')
                continue
            if q == 0:
                click('answer:1')
                click('back')
            click(f'answer:{ans}')
            check(f'07-follow-{q+1}-{ans+1}', q == 3)
            if q == 3:
                assert not page.locator('main .note').count()
            click('advance')
        check('08-permission', True)
        assert totals() == before if ans == 5 else totals() != before
        click('gospel:0')
        for i in range(4):
            check(f'09-gospel-{i+1}', True)
            click(f'gospel:{i+1}' if i<3 else 'thoughts')
        check('10-thoughts', True)
        assert page.get_attribute('main a','href') == 'https://translate.google.com/?sl=uk&tl=en&op=translate'
        click('bye')
        calm = ans in [0,2,3]
        key = list(TALKS)[ans] if ans < 4 else ''
        check('11-goodbye-' + (key or 'front'), calm)
        decode(BASE+('topics/death/' if key=='death' else 'pytannia/'+('#'+key if key else '')))
        if ans < 4:
            assert totals() == [[int(j<=ans) for j in range(5)] for _ in range(4)]
        elif ans == 5:
            assert totals() == before
        after = totals()
        click('back')
        click('bye')
        assert totals() == after
        for j,dest in enumerate(['https://ig.me/m/edi2730',BASE+'nedilia/']):
            click(f'extra:{j}')
            check(f'12-extra-{j+1}'+('-calm' if calm else ''), calm)
            decode(dest)
            click('back')
        click('home')
    # The short conversation: two questions, one follow-up, then the offer.
    save([[0]*5 for _ in range(4)])
    hello('hello')
    assert ('two minutes' if en else 'дві хвилини') in page.inner_text('h1')
    click('question:2')
    check('20-short-1')
    assert ('1 of 2' if en else '1 з 2') in page.inner_text('.progress')
    click('answer:0')
    check('21-short-2', True)
    assert ('2 of 2' if en else '2 з 2') in page.inner_text('.progress')
    click('back')
    click('answer:1')
    click('answer:3')
    check('22-short-follow', True)
    click('advance')
    check('23-short-offer', True)
    assert totals() == [[0]*5, [0]*5, [0,1,0,0,0], [0,0,0,1,0]]
    click('gospel:0')
    for i in range(3):
        click(f'gospel:{i+1}')
    click('thoughts')
    click('bye')
    decode(BASE+'pytannia/#forgive')
    assert totals() == [[0]*5, [0]*5, [0,1,0,0,0], [0,0,0,1,0]]
    click('club')
    check('24-club-calm', True)
    decode(BASE+'skinia/')
    click('home')
    hello('hello')
    click('question:2')
    click('skip')
    click('skip')
    check('08-permission', True)
    click('home')
    click('phrases')
    click('club')
    if en:
        click('language')
    check('24-club')
    decode(BASE+'skinia/')
    click('home')
    # The count of others leaves this person out, also after going back.
    seed = [[0]*5 for _ in range(3)] + [[7,4,3,6,0]]
    save(seed)
    hello()
    click('ice')
    click('question:0')
    for q in range(3):
        click('skip')
    click('answer:3')
    check('07-same', True)
    line = '6 out of 20' if en else '6 із 20'
    assert line in page.inner_text('main')
    # Phrases open in the middle and lead back to the same card.
    click('phrases')
    click('phrase:0')
    click('back')
    click('back')
    assert line in page.inner_text('main')
    click('advance')
    assert totals()[3] == [7,4,3,7,0]
    click('back')
    assert line in page.inner_text('main')
    click('advance')
    # Another time: a goodbye without a code, still counted once.
    click('thanks')
    check('13-thanks', True)
    assert not page.locator('main svg').count() and totals()[3] == [7,4,3,7,0]
    # Back to hello with the phone's own Back: the next person is counted as a new one.
    for _ in range(20):
        if page.locator('body[data-page=hello]').count():
            break
        page.evaluate('history.back()')
        page.wait_for_timeout(60)
    assert page.locator('body[data-page=hello]').count() and page.url == site+'/dvi-khvylyny/'
    click('ice')
    click('question:0')
    for q in range(3):
        click('skip')
    click('answer:0')
    click('advance')
    assert totals()[3] == [8,4,3,7,0]
    click('home')
    save(seed)
    after = seed
    click('totals')
    click('copy')
    assert '7' in page.evaluate('navigator.clipboard.readText()')
    click('delete')
    assert totals() == after
    click('confirm')
    assert totals() is None
    assert not errors, errors
    assert all(r.startswith(site+'/') and not r.endswith(('/count.js','/music.js','/next.js')) for r in requests), requests
    print(width, height, 'en' if en else 'uk', 'passed', flush=True)
    ctx.close()


def test_page():
    with ThreadingHTTPServer(('127.0.0.1',0), partial(Handler,directory=ROOT)) as server, sync_playwright() as p:
        Thread(target=server.serve_forever, daemon=True).start()
        site = f'http://127.0.0.1:{server.server_port}'
        browser = p.chromium.launch()
        for width,height in [(360,600),(390,664)]:
            for en in [False,True]:
                walk(browser,site,width,height,en)
        for en in [False,True]:
            page = browser.new_page()
            page.route('**/*',lambda r: r.continue_() if r.request.url.startswith(site+'/') else r.abort())
            page.add_init_script("localStorage.setItem('site-lang','"+('en' if en else 'uk')+"')")
            for key,titles in TALKS.items():
                death = key == 'death'
                page.goto(site+('/topics/death/'+('en/' if en else '') if death else '/pytannia/#'+key))
                assert page.inner_text('h1' if death else 'article.on h2') == titles[en]
            page.goto(site+'/pytannia/')
            assert not page.locator('article.on').count()
            page.close()
        print('Kitchen Talk titles and front passed in both languages')
        browser.close()
        server.shutdown()


if __name__ == '__main__':
    test_page()
