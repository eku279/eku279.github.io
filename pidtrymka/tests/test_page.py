"""Check pidtrymka in Chromium: verses, both languages, the budget, the letters, phone width.
Run from the main folder: python3 pidtrymka/tests/test_page.py"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import re
import shutil
import subprocess
import sys
import threading

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parents[1]
ROOT = HERE.parent


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


before = (HERE / "index.html").read_bytes()
subprocess.run([sys.executable, HERE / "build.py"], check=True, stdout=subprocess.DEVNULL)
assert before == (HERE / "index.html").read_bytes(), "index.html was older than its sources: now rebuilt"
html = before.decode("utf-8")
assert html.count("<u-a>") == html.count("</u-a>") and html.count("<e-n>") == html.count("</e-n>")
assert html.count("<blockquote>") == 6

server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/pidtrymka/"
chrome = shutil.which("google-chrome")
with sync_playwright() as p:
    browser = p.chromium.launch(**({"executable_path": chrome} if chrome else {}))
    for lang in ("uk", "en"):
        for width in (320, 360, 390, 1280):
            page = browser.new_page(viewport={"width": width, "height": 800})
            errors, sent = [], []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("request", lambda q: sent.append(q.url) if q.method != "GET" else None)
            page.goto(url + ("?l=en" if lang == "en" else ""))
            assert page.evaluate("document.documentElement.scrollWidth") <= width, (lang, width)
            text = page.inner_text("main")
            if lang == "en":
                assert not re.search("[а-яіїєґ]", text, re.I), re.findall(".{20}[а-яіїєґ]+.{20}", text, re.I)[:3]
            # budget: 10 000 - 4 000 = 6 000; 6 000 / 500 = 12 people; 3 of 10 agree = 40 talks
            for field, value in (("i1", "10 000"), ("has", "4000"), ("gift", "500"), ("yes", "3")):
                page.fill("#" + field, value)
            digits = re.sub(r"[\s,\u00a0\u202f]", "", page.inner_text("#res"))
            assert "6000" in re.sub(r"[\s,\u00a0\u202f]", "", page.inner_text("#gap"))
            assert ("12людей" in digits and "40розмов" in digits) if lang == "uk" else ("12people" in digits and "40conv" in digits), digits
            page.fill("#has", "10000")
            assert ("покрито" if lang == "uk" else "covered") in page.inner_text("#res")
            page.fill("#yes", "<b>0</b>")
            page.click("#clr")
            assert page.inner_text("#gap") == "–"
            for box in page.query_selector_all("#letters details"):
                box.query_selector("summary").click()
                shown = [t for t in box.query_selector_all(".txt") if t.is_visible()]
                assert len(shown) == 1
            assert page.evaluate("document.documentElement.scrollWidth") <= width
            assert not errors and not sent, (errors, sent)
            page.close()
    browser.close()
server.shutdown()
print("pidtrymka: all right,", len(json.loads((HERE / "letters.json").read_text("utf-8"))), "letters")
