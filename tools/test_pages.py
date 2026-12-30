"""What happens on a slow or broken connection, with a keyboard or a screen reader, and what leaves the browser. GitHub runs it after every change.
Needs: pip install playwright

Each part opens the real pages from a small local server that can be told to answer late or not at all: site.rules = [(address, "late" | "fail")]."""
import functools
import http.server
import json
import pathlib
import re
import sys
import threading
import time

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
fails = []


class Site:
    def __init__(self):
        self.rules, self.asked = [], []
        me = self

        class Handler(http.server.SimpleHTTPRequestHandler):
            def log_message(self, *a): pass

            def do_GET(self):
                me.asked.append((self.path, self.headers.get("Referer", "")))
                for address, how in me.rules:
                    if re.search(address, self.path):
                        if how == "fail":
                            return self.send_error(500)
                        time.sleep(2)
                try: super().do_GET()
                except (BrokenPipeError, ConnectionResetError): pass

        class Server(http.server.ThreadingHTTPServer):
            daemon_threads, request_queue_size = True, 128
            def handle_error(self, *a): pass

        srv = Server(("127.0.0.1", 0), functools.partial(Handler, directory=str(ROOT)))
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        self.url = f"http://localhost:{srv.server_port}"


def ok(name, cond, extra=""):
    print(("ok   " if cond else "FAIL ") + name, "" if cond else str(extra)[:300])
    if not cond: fails.append(name)


site = Site()
with sync_playwright() as p:
    b = p.chromium.launch()

    def new(path="", size=(390, 844), wait="load", **k):
        g = b.new_context(viewport={"width": size[0], "height": size[1]}, **k).new_page()
        g.errs = []; g.on("pageerror", lambda e: g.errs.append(str(e)))
        g.context.route(re.compile(r"^https?://(?!localhost)"), lambda r: r.abort())
        g.goto(site.url + path, wait_until=wait)
        return g

    # --- the passage finder: a search before the list has arrived
    site.rules = [("passages.json", "late")]
    g = new("/bible/", wait="domcontentloaded"); g.click('[data-b="31"]')
    ok("/bible/ says that it is loading", "завантажується" in g.inner_text("#res"), g.inner_text("#res"))
    g.wait_for_selector("#res a"); ok("/bible/ then opens the book that was tapped", "Овд" in g.inner_text("#res h2") and not g.errs, g.errs)
    g = new("/bible/", wait="domcontentloaded"); g.fill("#q", "Рим 8"); g.press("#q", "Enter"); g.wait_for_selector("#res a")
    ok("/bible/ then shows the passage that was searched", "Римлян 8" in g.inner_text("#res h2"), g.inner_text("#res h2"))
    site.rules = [("passages.json", "fail")]
    g = new("/bible/"); g.wait_for_timeout(300); ok("/bible/ says when the list doesn't come", "Не вдалося" in g.inner_text("#res"))

    # --- the club registration: what someone typed stays when it can't be sent (new() blocks every outside address)
    g = new("/skinia/?qr"); g.click("#go"); ok("/skinia/ asks for a name first", g.inner_text("#e-name") and g.evaluate("document.activeElement.name") == "name")
    g.fill("[name=name]", "Test"); g.fill("[name=contact]", "@test"); g.click("#go"); g.wait_for_selector("#bad a")
    ok("/skinia/ says that it didn't send and keeps the text", g.input_value("[name=contact]") == "@test" and not g.errs, g.errs)

    g = new("/chinese-club/?qr"); ok("/chinese-club/ has its title", "Китайський" in g.inner_text("h1"), g.inner_text("h1"))
    g.fill("[name=name]", "Test"); g.fill("[name=contact]", "@test"); g.click("#go"); ok("/chinese-club/ asks for a time", bool(g.inner_text("#e-times")))
    g.check("[value='Tuesday 17:00']"); g.click("#go"); g.wait_for_selector("#bad a")
    ok("/chinese-club/ says that it didn't send and keeps the answers", g.input_value("[name=contact]") == "@test" and g.is_checked("[value='Tuesday 17:00']") and not g.errs, g.errs)

    # --- the interpreter's helper: never the old passage, and a second try works
    site.rules = []
    g = new("/interpreter/"); g.wait_for_selector("#sheet .v"); ok("/interpreter/ shows the sample", "90" in g.inner_text("#sheet") and not g.errs, g.errs)
    site.rules = [("bible/en-history", "fail")]
    g.fill("#text", "Joshua 1:1\nCourage"); g.wait_for_selector("#again")
    ok("/interpreter/ takes the old outline away", g.locator("#sheet .v").count() == 0 and g.is_disabled("#copy") and g.is_disabled("#print"), g.inner_text("#sheet"))
    site.rules = []
    g.fill("#text", "Joshua 1:2\nCourage"); g.wait_for_selector("#sheet .v")
    ok("/interpreter/ loads the verses the next time", "Joshua 1:2" in g.inner_text("#sheet") and not g.is_disabled("#copy"), g.inner_text("#sheet"))

    site.rules = [("words.json", "late"), ("words.json", "fail")]
    g = new("/interpreter/", wait="domcontentloaded"); g.wait_for_timeout(300); site.rules = []; g.fill("#text", "John 1:1\nThe Word"); g.wait_for_selector("#sheet .v"); g.wait_for_timeout(2500)
    ok("/interpreter/ an older try that fails late changes nothing", "John 1:1" in g.inner_text("#sheet") and g.locator("#again").count() == 0, g.inner_text("#sheet"))

    # --- the Chinese course: the first character
    site.rules = [("strokes-hero", "fail")]; site.asked.clear()
    g = new("/chinese/"); g.wait_for_function("document.querySelector('#hero')?.innerText.includes('не завантажився')"); site.rules = []
    g.click("[data-anim=hero]"); g.wait_for_selector("#hero svg"); ok("/chinese/ draws the character after a second try", not g.errs, g.errs)
    ok("/chinese/ doesn't load a whole level for it", not any("strokes-a1" in a for a, _ in site.asked))

    # --- what somebody is going through stays in the browser
    site.asked.clear()
    g = new("/start/"); g.wait_for_selector("#grief"); g.click("#grief summary"); g.locator("#grief .list a").first.click(); g.wait_for_selector("[data-way]:not([hidden])")
    first = g.inner_text("[data-way]"); ok("a reading for grief: the path is shown, the address doesn't tell", "grief" not in g.url and first, g.url)
    g.reload(); g.wait_for_selector("[data-way]:not([hidden])"); ok("…also after a reload", g.inner_text("[data-way]") == first)
    g.locator(".end .nx .btn").first.click(); g.wait_for_function("t => { const w = document.querySelector('[data-way]'); return w && !w.hidden && w.innerText !== t }", arg=first)
    g.locator(".lang a:not([aria-current])").click(); g.wait_for_selector("[data-way]:not([hidden])"); ok("…and in the other language", "/en/" in g.url and " of " in g.inner_text("[data-way]"), g.url)
    g.wait_for_timeout(500)
    ok("nobody is told: no request and no referrer says grief", not [a for a in site.asked if "grief" in a[0] + a[1]], [a for a in site.asked if "grief" in a[0] + a[1]])
    ok("nothing about it is kept", "grief" not in g.evaluate("JSON.stringify({...localStorage, ...sessionStorage})"))
    g = new("/chapters/john-1/?path=john"); g.wait_for_selector("[data-way]:not([hidden])"); ok("older links with ?path= still work", "?" not in g.url, g.url)
    count = (ROOT / "count.js").read_text("utf-8"); quiet = re.search(r"const QUIET = /(.+?)/;", count)[1].replace("\\/", "/")
    ok("the counter doesn't say which hard topic was opened", re.search(quiet, "/topics/grief/") and re.search(quiet, "/topics/doubt/en/") and not re.search(quiet, "/topics/prayer/"))
    hard = [t["id"] for t in json.loads((ROOT / "topics/topics.json").read_text("utf-8"))["topics"] if t.get("group") == "hard"]
    ok("…and knows every topic of the group for hard times", hard and all(re.search(quiet, f"/topics/{t}/") for t in hard), [t for t in hard if not re.search(quiet, f"/topics/{t}/")])

    # --- the keyboard and screen readers
    g = new("/"); g.focus(".ask button"); g.keyboard.press("Enter"); g.wait_for_timeout(300)
    ok("the home page: after a need, the next stop is its first answer", g.evaluate("document.activeElement.innerText") == "У мене горе", g.evaluate("document.activeElement.outerHTML"))
    for path, taps in {"/dokazy/": ['[data-q="when"][data-v="yes"]', '[data-q="moved"][data-v="in"]'], "/dopomoha/": ['[data-q="heat"][data-v="wood"]']}.items():
        g = new(path); g.evaluate("window.say = document.querySelector('#say')")
        for t in taps: g.click(t)
        ok(f"{path} tells a screen reader the result, in a line that stays", g.evaluate("say.isConnected && say.textContent.length > 5"), g.evaluate("say.textContent"))
    g = new("/dokazy/"); ok("/dokazy/ has steps, not tabs that the arrow keys don't move", g.locator("[role=tab]").count() == 0 and g.locator('#tabs [aria-current="step"]').count() == 1)
    g = new("/games/two-by-two/", size=(320, 568)); g.wait_for_function("document.querySelector('#pick').textContent")
    chosen = lambda: g.evaluate("document.querySelector('#pick').textContent")   # noqa: E731
    before = chosen(); g.keyboard.press("ArrowDown"); g.wait_for_timeout(300)
    ok("Two by Two says which menu line is chosen", "1/" in before and "2/" in chosen(), before + " → " + chosen())
    ok("Two by Two: the buttons fit on a narrow phone", g.evaluate("[...document.querySelectorAll('#ab button, #row button, #pad')].every(x => { const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth })"))

    # --- a link can ask for a language
    for path in ("/bible/?l=en", "/chapters/?l=en", "/sections/?l=en", "/chinese/?l=en", "/pytannia/#en", "/games/#en", "/glossary/?lang=en"):
        g = new(path, locale="uk-UA"); g.wait_for_timeout(300); ok(path + " opens in English", g.evaluate("document.documentElement.lang") == "en" and not g.errs, g.errs)

    # --- the résumé helper asks nobody else for anything
    out = []; g = b.new_page(); g.on("request", lambda r: out.append(r.url)); g.goto(site.url + "/rezume/"); g.wait_for_timeout(300)
    ok("/rezume/ loads only from this site", all(u.startswith((site.url, "data:")) for u in out), out)
    b.close()
print("\nFAILED: " + ", ".join(fails) if fails else "\nAll passed"); sys.exit(bool(fails))
