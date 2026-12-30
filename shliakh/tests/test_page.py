"""Run from anywhere with Python 3 and Playwright + Chromium. No external requests."""
from functools import partial
from html.parser import HTMLParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import threading
import unittest
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parents[1]
ROOT = HERE.parent
YEARS = json.loads((HERE / "years.json").read_text(encoding="utf-8"))
HTML = (HERE / "index.html").read_text(encoding="utf-8")
KEYS = "faith ukr eng mat sci his art lif".split()


class Server(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls, self.ids = set(), set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            assert attrs["id"] not in self.ids, attrs["id"]
            self.ids.add(attrs["id"])
        url = attrs.get("href") or attrs.get("src")
        if url and not url.startswith("data:"):
            self.urls.add(url)


def check_link(url, ids):
    parts = urlsplit(url)
    assert parts.netloc in ("", "eku279.github.io"), url
    path = parts.path
    if path:
        assert path.startswith("/"), url
        page = ROOT / path[1:]
        if path.endswith("/"):
            page /= "index.html"
        assert page.is_file(), url
    if parts.fragment:
        if not path or path == "/shliakh/":
            assert parts.fragment in ids or parts.fragment in {"subject-" + k for k in KEYS}, url
        else:
            source = page.read_text(encoding="utf-8")
            # doma uses a JS hash router for its four lesson bands.
            assert f'id="{parts.fragment}"' in source or (
                path == "/doma/" and f"'{parts.fragment}'" in source), url


def launch():
    p = sync_playwright().start()
    binary = None if Path(p.chromium.executable_path).exists() else shutil.which("chromium")
    browser = p.chromium.launch(executable_path=binary)
    class Site(ThreadingHTTPServer):
        request_queue_size = 128

    server = Site(("127.0.0.1", 0), partial(Server, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return p, browser, server, f"http://127.0.0.1:{server.server_port}"


class Roadmap(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.p, cls.browser, cls.server, cls.base = launch()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.browser.close()
        cls.p.stop()

    def setUp(self):
        self.errors = []

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def page(self, path="", **options):
        options.setdefault("viewport", {"width": 390, "height": 844})
        page = self.browser.new_page(**options)
        self.addCleanup(page.context.close)
        page.on("pageerror", lambda err: self.errors.append(str(err)))
        page.on("request", lambda req: self.errors.append(req.url) if (
            not req.url.startswith(self.base + "/")
        ) else None)
        page.goto(self.base + "/shliakh/" + path, wait_until="domcontentloaded")
        page.evaluate("document.fonts.ready")
        return page

    def test_content_and_links(self):
        def pair(value):
            self.assertIsInstance(value, list)
            self.assertEqual(len(value), 2)
            for text in value:
                self.assertTrue(isinstance(text, str) and text.strip())
                self.assertIn(text, HTML)
            self.assertRegex(value[0], "[А-Яа-яІіЄєҐґЇї]")
            self.assertRegex(value[1], "[A-Za-z]")

        self.assertEqual([y["age"] for y in YEARS], list(range(19)))
        links = Links()
        links.feed(HTML)
        for y in YEARS:
            n = y["age"]
            self.assertEqual(y["grade"], n-5 if 6 <= n <= 17 else None)
            for key in ("stage", "minutes", "heart", "minimum", "notyet", "ahead"):
                pair(y[key])
            if "note" in y:
                pair(y["note"])
            self.assertEqual([key for key in y if key in KEYS], KEYS)
            for key in KEYS:
                pair(y[key]["goal"])
                pair(y[key]["how"])
            self.assertTrue(4 <= len(y["ready"]) <= 6)
            for item in y["ready"]:
                pair(item)
            self.assertTrue(y["links"])
            links.urls.update(y["links"])
        for url in sorted(links.urls):
            with self.subTest(link=url):
                check_link(url, links.ids)
        self.assertIn("https://eku279.github.io/shliakh/", (ROOT / "sitemap.xml").read_text())
        self.assertTrue((HERE / "share.png").is_file())

    def test_ruler_and_layout(self):
        g = self.page(service_workers="block", reduced_motion="reduce")
        self.assertEqual(g.locator(".frame a").count(), 19)
        self.assertEqual(g.locator(".frame b").all_inner_texts(), list(map(str, range(18, -1, -1))))
        for width in (360, 390, 1280):
            g.set_viewport_size({"width": width, "height": 800})
            for lang in ("uk", "en"):
                if g.locator("html").get_attribute("lang") != lang:
                    g.click("#lang")
                for n in range(19):
                    with self.subTest(width=width, lang=lang, age=n):
                        # Use the actual link handler even for marks outside the current scroll window.
                        state = g.evaluate("""n=>{
                            document.querySelector('.frame a[href="#'+n+'"]').click();
                            const mark=document.querySelector('.frame [aria-current]').getBoundingClientRect();
                            const shown=[...document.querySelectorAll('.year')].filter(y=>y.offsetHeight);
                            return [location.hash,shown.map(y=>y.id),shown[0].innerText,
                                mark.left>=-1 && mark.right<=innerWidth+1,
                                document.documentElement.scrollWidth<=innerWidth];
                        }""", n)
                        self.assertEqual(state[:2], ["#" + str(n), [str(n)]])
                        self.assertIn(YEARS[n]["heart"][lang == "en"], state[2])
                        self.assertEqual(state[-2:], [True, True])
                for mode in ["#by-subject", "#by-date", "#by-age"]:
                    g.click(mode)
                    self.assertTrue(g.evaluate("document.documentElement.scrollWidth <= innerWidth"))
        for url in g.locator(".nextstep a").evaluate_all("links=>links.map(a=>a.getAttribute('href'))"):
            check_link(url, set())
        g.click("#theme")
        self.assertIsNotNone(g.locator("html").get_attribute("data-theme"))

    def test_subject_ticks_and_history(self):
        g = self.page("?l=en#8", service_workers="block")
        self.assertEqual(g.locator(".year:visible").get_attribute("id"), "8")
        g.check('[data-tick="8-0"]')
        g.reload()
        self.assertTrue(g.is_checked('[data-tick="8-0"]'))
        g.click("#lang")
        self.assertTrue(g.is_checked('[data-tick="8-0"]'))
        g.click("#by-subject")
        for key in KEYS:
            g.click(f'.choices [href="#subject-{key}"]')
            rows = g.locator(".strand:visible")
            self.assertEqual(rows.count(), 19)
            self.assertEqual(rows.evaluate_all("rs=>rs.map(r=>r.dataset.key)"), [key]*19)
        g.click('.return [href="#12"]')
        self.assertEqual(g.locator(".year:visible").get_attribute("id"), "12")
        g.go_back()
        g.wait_for_selector("#subject:visible")
        g.click("#by-age")
        self.assertEqual(g.locator(".strand:visible").count(), 8)
        g.click('.frame [href="#8"]')
        g.uncheck('[data-tick="8-0"]')
        self.assertIsNone(g.evaluate("localStorage.getItem('shliakh-tick-8-0')"))

    def test_birthdays(self):
        g = self.page("?l=en#when", service_workers="block")
        # Month, birth year, born exactly on 1 September, expected first September year.
        dates = [(1, 2010, False, 2016), (2, 2020, False, 2026), (3, 2016, False, 2022),
                 (4, 2021, False, 2027), (5, 2025, False, 2031), (6, 2026, False, 2032),
                 (7, 2027, False, 2033), (8, 2030, False, 2036), (9, 2030, True, 2036),
                 (9, 2030, False, 2037), (10, 2024, False, 2031), (11, 2018, False, 2025),
                 (12, 2024, False, 2031), (9, 2040, True, 2046)]
        requests = []
        g.on("request", lambda req: requests.append(req.url))
        for month, year, first, start in dates:
            g.select_option(".month:visible", str(month))
            g.fill("#birth", str(year))
            if month == 9:
                g.set_checked("#sept", first)
            self.assertTrue(g.is_visible("#forecast"))
            self.assertEqual(g.locator("output").all_text_contents(),
                             [f"{n}–{n+1}" for n in range(start, start+12)])
        self.assertEqual(requests, [])
        g.reload()
        self.assertTrue(g.is_checked("#sept"))
        g.click("#lang")
        self.assertEqual(g.locator(".month:visible").input_value(), "9")
        self.assertEqual(g.locator("output").first.text_content(), "2046–2047")
        g.click("#clear")
        self.assertEqual(g.input_value("#birth"), "")
        self.assertTrue(g.is_hidden("#forecast"))
        self.assertIsNone(g.evaluate("localStorage.getItem('shliakh-birth')"))
        g.fill("#birth", "abc")
        self.assertTrue(g.is_visible("#invalid"))

    def test_no_javascript(self):
        g = self.page(java_script_enabled=False)
        self.assertEqual(g.locator(".year:visible").count(), 19)
        for language in range(2):
            if language:
                g.check("#read-en")
            for n, text in enumerate(g.locator(".year").all_inner_texts()):
                self.assertIn(YEARS[n]["heart"][language], text)
                for key in KEYS:
                    self.assertIn(YEARS[n][key]["how"][language], text)
            self.assertTrue(g.evaluate("document.documentElement.scrollWidth <= innerWidth"))
        g.click("#papers summary")
        self.assertIn("College Board", g.inner_text("#papers"))

    def test_offline(self):
        g = self.page("#6")
        g.wait_for_selector("#offline:visible", timeout=20000)
        g.context.set_offline(True)
        g.reload()
        g.wait_for_selector("#offline:visible")
        self.assertIn(YEARS[6]["heart"][0], g.inner_text(".year:visible"))
        g.click("#by-subject")
        self.assertEqual(g.locator(".mat:visible").count(), 19)

    def test_no_storage(self):
        g = self.page(service_workers="block")
        g.add_init_script("""Object.defineProperty(window,'localStorage',{
            get(){throw new DOMException('Unavailable','SecurityError')}
        })""")
        g.reload()
        g.click("#by-date")
        g.select_option(".month:visible", "12")
        g.fill("#birth", "2025")
        self.assertEqual(g.locator("output").first.text_content(), "2032–2033")
        self.assertTrue(g.is_visible("#storage"))
        g.click("#clear")
        g.click("#by-age")
        g.check('[data-tick="6-0"]')


if __name__ == "__main__":
    unittest.main(verbosity=2)
