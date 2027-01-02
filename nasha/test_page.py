"""python3 nasha/test_page.py [folder for pictures]     needs playwright, Pillow and zxing-cpp"""
import base64, functools, http.server, io, pathlib, sys, threading
import zxingcpp
from PIL import Image
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=R)); threading.Thread(target=S.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{S.server_port}/nasha/'
b64 = lambda s: base64.urlsafe_b64encode(s.encode()).decode().rstrip('=')
def ok(what, yes):
    print('ok  ' if yes else 'BAD ', what)
    if not yes: ok.bad += 1
ok.bad = 0
with sync_playwright() as p:
    try: b = p.chromium.launch()
    except Exception: b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    c = b.new_context(viewport={'width': 390, 'height': 844}, accept_downloads=True); q = c.new_page(); err, asked = [], []
    q.on('pageerror', lambda e: err.append(str(e))); q.on('request', lambda r: asked.append(r.url))
    q.goto(U); q.wait_for_timeout(600)
    shot = lambda n, full=True: OUT and q.screenshot(path=str(OUT / f'{n}.png'), full_page=full)
    ok('nothing to share at first', q.is_hidden('#out')); shot('make-uk')
    q.click('[data-set="3"]')
    ok('families include family worship', q.locator('[data-id="fw"][aria-pressed=true]').count() == 1 and q.get_attribute('[data-see="fw"]', 'href').split('?')[0] == '/simia/')
    q.fill('#n', 'Церква «Нове життя & Надія»'); q.fill('#c', 'Одеса'); q.click('[data-set="0"]')
    ok('a set chooses five pages', q.locator('[aria-pressed=true]').count() == 5)
    q.click('[data-id="dp"]'); q.click('[data-id="py"]')
    ok('tapping adds and takes away', q.locator('[aria-pressed=true]').count() == 5 and q.is_visible('#out'))
    for i in ('zu', 'rz', 'dn', 'sh'): q.click(f'[data-id="{i}"]')
    ok('never more than eight', q.locator('[aria-pressed=true]').count() == 8)
    url = q.inner_text('#url')
    code = lambda: zxingcpp.read_barcodes(Image.open(io.BytesIO(q.locator('#code').screenshot())))
    got = code(); ok('the code on the screen opens the same list', len(got) == 1 and got[0].text == url.replace('/nasha/#', '/nasha/?qr#')); print('     ', len(url), 'signs')
    with q.expect_download() as d: q.click('#png')
    got = zxingcpp.read_barcodes(Image.open(d.value.path())); ok('the saved picture can be scanned', len(got) == 1 and got[0].text.endswith(url.split('#')[1]))
    q.click('#next'); q.wait_for_timeout(300); shot('done-uk', False)
    pdf = q.pdf(prefer_css_page_size=True, print_background=True); ok('two printed pages', pdf.count(b'/Type /Page\n') + pdf.count(b'/Type /Page ') == 2 or len(__import__('re').findall(rb'/Type\s*/Page\b(?!s)', pdf)) == 2)
    q.emulate_media(media='print')
    ok('nothing is cut off on the poster', q.evaluate("(()=>{const a=document.querySelector('.a4'),f=a.querySelector('.f').getBoundingClientRect(),u=a.querySelector('ul').getBoundingClientRect(),c=a.querySelector('.q').getBoundingClientRect();return f.bottom<=a.getBoundingClientRect().bottom-20&&u.bottom<=c.top+1&&[...document.querySelectorAll('.card')].every(x=>x.scrollHeight<=x.clientHeight+1)})()")); q.emulate_media(media='screen')
    if OUT: (OUT / 'poster.pdf').write_bytes(pdf)
    q.click('#lang'); q.fill('#n', 'Церква християн віри євангельської «Слово Життя» 2'); q.fill('#c', 'Білгород-Дністровський'); ids = ['ro', 'st', 'sl', 'cy', 'ds', 'ch', 'uk', 'o3']
    for i in q.evaluate("[...document.querySelectorAll('[aria-pressed=true]')].map(b=>b.dataset.id)") + ids: q.click(f'[data-id="{i}"]')
    q.emulate_media(media='print')
    ok('the longest poster fits too', q.evaluate("(()=>{const a=document.querySelector('.a4'),f=a.querySelector('.f').getBoundingClientRect(),u=a.querySelector('ul').getBoundingClientRect(),c=a.querySelector('.q').getBoundingClientRect();return [f.bottom<=a.getBoundingClientRect().bottom-20,u.bottom<=c.top+1,[...document.querySelectorAll('.card')].every(x=>x.scrollHeight<=x.clientHeight+1)].every(Boolean)})()"))
    if OUT: (OUT / 'poster-long.pdf').write_bytes(q.pdf(prefer_css_page_size=True, print_background=True))
    q.emulate_media(media='screen'); q.click('#lang')
    for bad in ('Подай на 4441 1144 2222 3333', '4441–1144–2222–3333', '067·123·45·67', 'дивись t.me/x', 't.m\u0435', 'bit.ly', 'linktr.ee', 'monobank .ua', 'viagra.com', 'example\u034f.com', 'bank\u200b.com', 'приклад.укр', 'сайт.сом', '<b>х</b>', 'пиши @hto', '＠hto', '+380 67 000 00 00', '４４４１ １１４４ ２２２２', '1899 1999 2099 1888', 'Надішли гроші', 'Send money to Ivan', 'Пишіть у телеграм', 'Х\u2800Х', 'Цеpква'):
        q.fill('#n', bad); ok('refused as a name: ' + ascii(bad), q.is_hidden('#out') and q.is_visible('#err'))
    for good in ('Церква №2 м. Одеса', 'Христа Спасителя', 'Церква ЄХБ №2 (1994)', 'Перша церква ЄХБ 1884–2024', 'Церква ЄХБ (Київ/Оболонь)', 'Церква «Псалом 118:105»', 'St. Paul’s Church', 'св. Павла, м. Одеса', 'Громада Св.Трійці', 'Скинія', 'Перехрестя', 'Ковчег', 'Світло Євангелії', 'Святе Письмо', 'Molodiжka'.replace('ж', 'zh')):
        q.fill('#n', good); ok('allowed as a name: ' + good, q.is_visible('#out') and good in q.evaluate("document.querySelector('.a4 h2').textContent"))
    fits = "(()=>{const a=document.querySelector('.a4'),r=e=>e.getBoundingClientRect(),h=a.querySelector('h2');return r(a.querySelector('.f')).bottom<=r(a).bottom-20&&r(a.querySelector('ul')).bottom<=r(a.querySelector('.q')).top+1&&h.scrollWidth<=h.clientWidth+1&&[...document.querySelectorAll('.card')].every(x=>x.scrollHeight<=x.clientHeight+1&&x.scrollWidth<=x.clientWidth+1)})()"
    for n in ('Шоста християнська ц-в', 'Церква християн віри євангельської «Преображення»', 'ЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩЩ', 'Скинія'):
        for lang in 'uk', 'en':
            q.fill('#n', n); q.fill('#c', 'Софіївська Борщагівка, Київськ'); q.emulate_media(media='print'); ok(f'the poster and the cards fit ({lang}): {n}', q.evaluate(fits)); q.emulate_media(media='screen'); q.click('#lang')
    h = url.split('#')[1]
    asked.clear(); q.goto('about:blank'); q.goto(U + '#' + h); q.wait_for_timeout(700)
    ok('the church’s page shows its name and eight pages', q.inner_text('h1') == 'Церква «Нове життя & Надія»' and q.locator('#list a').count() == 8); shot('view-uk')
    ok('nothing about the list is sent', not any(h[:12] in r for r in asked) and all('127.0.0.1' in r for r in asked))
    ok('every page exists', all((R / q.locator('#list a').nth(i).get_attribute('href').split('?')[0].strip('/') / 'index.html').exists() for i in range(8)))
    q.click('#lang'); ok('English', q.locator('#list a').first.inner_text().startswith('First time') or 'Where to start' in q.inner_text('#list')); shot('view-en'); q.click('#lang')
    asked_en = lambda: q.evaluate("[...document.querySelectorAll('#list a')].map(a=>a.getAttribute('href'))")
    q.click('#lang'); ok('English links open English pages', all('l=en' in x or x.endswith('/en/') or x == '/books/' for x in asked_en())); q.click('#lang')
    ok('a note says who wrote the name', q.is_visible('#from'))
    q.click('#edit'); q.wait_for_timeout(300); ok('the list can be changed again', q.input_value('#c') == 'Одеса' and q.locator('[aria-pressed=true]').count() == 8)
    for name, x in (('<img src=x onerror=alert(1)>', 'ne'), ('Переказ на карту 5375 4141 0000 0000', 'ko'), ('банк.com|x', 'st')):
        q.goto('about:blank'); q.goto(U + '#' + b64(name) + '.' + x); q.wait_for_timeout(200)
        ok('a forged name is left out: ' + name, q.inner_text('h1') == 'Сторінки для тебе' and q.locator('h1 img').count() == 0)
    for x in ('zzz', b64('Х') + '.q9', '%%%.ne', '.neneneko'):
        q.goto('about:blank'); q.goto(U + '#' + x); q.wait_for_timeout(150); ok('a broken link still opens something: ' + x, q.is_visible('#make') or q.locator('#list a').count() > 0)
    for w in (320, 390, 768, 1280):
        for l in ('', '?l=en'):
            for f in ('', '#' + h):
                q.set_viewport_size({'width': w, 'height': 800}); q.goto('about:blank'); q.goto(U + l + f); q.wait_for_timeout(150)
                if q.evaluate('document.documentElement.scrollWidth>innerWidth+1'): ok(f'no sideways scroll {w}{l}{f[:3]}', False)
                if w == 1280 and not l: shot('wide' + ('-view' if f else '-make'))
    q.set_viewport_size({'width': 390, 'height': 800}); q.goto('about:blank'); q.goto(U); miss = q.evaluate("async()=>{const m=[];for(const l of [0,1]){for(const a of document.querySelectorAll('[data-see]')){const r=await fetch(a.href);if(!r.ok)m.push(a.href)}document.getElementById('lang').click()}return m}")
    ok('all addresses open in both languages ' + str(miss), not miss)
    ok('no errors in the page ' + str(err), not err); b.close()
sys.exit(ok.bad > 0)
