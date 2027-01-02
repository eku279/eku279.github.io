"""python3 simia/tests/test_page.py (playwright, Chromium and PyMuPDF)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import threading
import unittest

import fitz
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
READINGS = [(2,8,20), (5,1,11), (5,17,26), (8,22,25), (10,25,37), (11,1,4),
            (12,22,31), (15,1,7), (15,11,24), (17,11,19), (18,9,14),
            (19,1,10), (23,32,43), (24,1,12)]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class Page(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=ROOT))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        cls.addClassCleanup(server.server_close)
        cls.addClassCleanup(server.shutdown)
        cls.url = f'http://127.0.0.1:{server.server_port}/simia/'
        pw = sync_playwright().start()
        cls.addClassCleanup(pw.stop)
        try:
            cls.browser = pw.chromium.launch()
        except Exception:
            cls.browser = pw.chromium.launch(executable_path=shutil.which('chromium') or shutil.which('google-chrome'))
        cls.addClassCleanup(cls.browser.close)

    def page(self, **opts):
        p = self.browser.new_page(**opts)
        self.addCleanup(p.close)
        errors = []
        self.addCleanup(self.assertEqual, errors, [])
        p.on('pageerror', lambda err: errors.append(str(err)))
        p.on('request', lambda req: errors.append(req.url) if not req.url.startswith(self.url[:-6]) else None)
        p.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
        return p

    def fits(self, p):
        self.assertTrue(p.evaluate("document.documentElement.scrollWidth <= innerWidth"))
        self.assertEqual(p.evaluate("""[...document.querySelectorAll('a,button,select,summary,label.tick,.time label')]
          .filter(e=>{const r=e.getBoundingClientRect();return r.width && (r.width<48 || r.height<48)})
          .map(e=>e.outerHTML.slice(0,90))"""), [])

    def test_layout_and_plans(self):
        p = self.page(reduced_motion='reduce')
        for lang in ('uk', 'en'):
            for width in (360, 390, 1280):
                for theme in ('light','dark'):
                    with self.subTest(lang=lang, width=width, theme=theme):
                        p.set_viewport_size(dict(width=width, height=800))
                        p.emulate_media(color_scheme=theme)
                        p.goto(self.url+'?l='+lang)
                        p.evaluate('document.fonts.ready')
                        self.assertEqual(p.locator('html').get_attribute('lang'), lang)
                        self.assertEqual(p.locator('.evening').count(), 14)
                        self.assertEqual(p.locator('.nextstep a').count(), 5)
                        self.assertEqual(p.evaluate("document.getAnimations().length"), 0)
                        self.fits(p)
                        p.click('header .primary')
                        self.assertTrue(p.url.endswith('#sohodni'))
                        p.click('#read summary')
                        p.evaluate("document.querySelectorAll('details:not(.evening)').forEach(d=>d.open=true)")
                        self.fits(p)
                        # Real DOM change events, including every duration for each household.
                        self.assertEqual(p.evaluate("""lang=>{
                          const $=s=>document.querySelector(s), sel=$('#who-'+lang), plans=new Set();
                          for(let i=0;i<6;i++){
                            sel.selectedIndex=i;sel.dispatchEvent(new Event('change'));
                            for(const t of document.querySelectorAll('.time input')){
                              t.click();
                              const steps=[...document.querySelectorAll('.step')];
                              const sum=steps.reduce((n,s)=>n+Number(s.querySelector('.duration b').textContent),0);
                              if(sum!==+t.value||steps.length!==4||document.documentElement.scrollWidth>innerWidth)
                                return [i,t.value,sum];
                              for(const s of steps){
                                if(!s.querySelector('[data-who="'+i+'"]').offsetHeight)return 'wrong group';
                              }
                              const q=['small','older','adult','adult','older','adult'][i];
                              if($('.question').innerText!==$('#vechir-1 .'+q+' [lang='+lang+']').textContent)
                                return 'wrong question';
                              plans.add($('.plan').innerText);
                            }
                          }
                          return plans.size
                        }""",lang),18)
                        self.assertEqual(p.evaluate("Object.keys(localStorage).filter(k=>k!=='site-lang')"), [])
                        self.assertEqual(p.evaluate("sessionStorage.length"),0)

    def test_every_evening(self):
        p = self.page(viewport=dict(width=360,height=780))
        for lang in ('uk','en'):
            p.goto(self.url+'?l='+lang)
            data = json.loads((ROOT/f'interpreter/bible/{lang}-gospels.json').read_text('utf-8'))['LUK']['v']
            for i,(c,start,end) in enumerate(READINGS,1):
                d = p.locator(f'#vechir-{i}')
                d.locator('summary').click()
                p.wait_for_function("id=>document.querySelector('#current').innerText===document.querySelector(id+' small').innerText",arg=f'#vechir-{i}')
                self.assertEqual(d.locator('dd').count(),3)
                self.assertEqual(p.inner_text('.plan .prayer'), d.locator('.prayer').inner_text())
                self.assertEqual(p.inner_text('.plan .point'), d.locator('.point').inner_text())
                self.assertEqual(p.inner_text('.plate'),d.locator('.ref').inner_text())
                self.assertEqual(p.locator('#warning aside').count(),int(i in (4,5,11,13)))
                self.assertEqual(p.locator('#verses [lang='+lang+'] [data-verse-key]').all_text_contents(),
                                 [data[str(c)][str(n)] for n in range(start,end+1)])
                self.fits(p)
            d.locator('.use').click()
            self.assertTrue(p.url.endswith('#sohodni'))

    def test_ticks_and_language(self):
        p = self.page()
        p.goto(self.url)
        self.assertEqual(p.locator('html').get_attribute('lang'),'uk')
        p.click('[data-s=en]')
        p.select_option('#who-en',index=5)
        p.click('[value="15"]')
        p.check('.tick [value="7"]')
        p.reload()
        self.assertTrue(p.is_checked('.tick [value="7"]'))
        self.assertEqual(p.locator('html').get_attribute('lang'),'en')
        self.assertEqual(p.eval_on_selector('#who-en','s=>s.selectedIndex'),1)
        self.assertTrue(p.is_checked('.time [value="10"]'))
        p.click('#clear')
        p.reload()
        self.assertEqual(p.locator('.tick :checked').count(),0)
        self.assertEqual(p.evaluate('Object.keys(localStorage)'),['site-lang'])

    def test_blocked_storage(self):
        p = self.page()
        p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})")
        p.goto(self.url+'#vechir-5')
        self.assertTrue(p.is_visible('#vechir-5 .passage'))
        p.check('.tick [value="5"]')
        p.click('[data-s=en]')
        self.assertTrue(p.is_checked('.tick [value="5"]'))
        p.click('#clear')
        self.assertTrue(p.is_visible('#temporary'))
        self.assertFalse(p.is_checked('.tick [value="5"]'))
        p.click('.time [value="5"]')
        self.assertEqual(p.inner_text('.duration b >> nth=0'),'2')

    def test_no_script(self):
        p = self.page(java_script_enabled=False,viewport=dict(width=360,height=800))
        p.goto(self.url)
        p.click('#vechir-2 summary')
        for lang in ('uk','en'):
            if lang=='en':
                p.check('#english')
            p.select_option('#who-'+lang,index=3)
            p.check('.time [value="15"]')
            self.assertEqual(p.locator('[data-who="3"]:visible').count(),4)
            self.assertEqual(p.locator('.duration b:visible').all_text_contents(),['5','5','3','2'])
            self.assertTrue(p.is_visible('#vechir-2 .bible[lang='+lang+']'))
            self.assertTrue(p.is_visible('#vechir-2 .prayer [lang='+lang+']'))
            self.fits(p)

    def test_a4(self):
        p = self.page(viewport=dict(width=360,height=800),color_scheme='dark')
        for lang, title, other in [('uk','Сімейне богослужіння','Family worship'),('en','Family worship','Сімейне богослужіння')]:
            p.goto(self.url+'?l='+lang)
            p.evaluate('document.fonts.ready')
            p.click('#vechir-14 summary')
            p.emulate_media(media='print')
            self.assertEqual(p.locator('#paper li:visible').count(),14)
            with fitz.open(stream=p.pdf(prefer_css_page_size=True,print_background=True),filetype='pdf') as pdf:
                self.assertEqual(len(pdf),1)
                self.assertAlmostEqual(pdf[0].rect.width,595,delta=1)
                self.assertAlmostEqual(pdf[0].rect.height,842,delta=1)
                text = pdf[0].get_text()
                self.assertIn(title,text)
                self.assertNotIn(other,text)
                for c,a,b in READINGS:
                    self.assertIn(f'{c}:{a}–{b}',text)
            p.emulate_media(media='screen')


if __name__ == '__main__':
    unittest.main(verbosity=2)
