"""Check vira/index.html: verses, both languages, doors, privacy, phone width. Run from anywhere: python3 vira/tests/test_page.py [folder for screenshots]"""
from functools import partial
from html import unescape
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import re
import subprocess
import sys

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SHOTS = Path(sys.argv[1]) if len(sys.argv) > 1 else None
bad = []


def ok(what, good):
    print(("ok   " if good else "FAIL ") + what)
    if not good:
        bad.append(what)


page_html = (ROOT / "vira/index.html").read_text("utf-8")
subprocess.run([sys.executable, str(ROOT / "vira/build.py")], check=True)
ok("index.html is what build.py writes", page_html == (ROOT / "vira/index.html").read_text("utf-8"))

# Every verse, letter for letter, against the files of the interpreter's helper.
bible = {}
for lang in ("uk", "en"):
    for part in ("gospels", "letters", "psalms"):
        bible.update({(lang, b): d for b, d in json.loads((ROOT / f"interpreter/bible/{lang}-{part}.json").read_text("utf-8")).items()})
rows = re.findall(r'data-verse="(\w+) (\w+) (\d+):(\d+)">([^<]*)<', page_html)
ok(f"{len(rows)} verses match the source", len(rows) > 150 and all(unescape(t) == bible[l, b]["v"][c][v] for l, b, c, v, t in rows))
ok("helplines are there", all(f'href="tel:{n}"' in page_html for n in ("112", "103", "0800210160")))
content = (ROOT / "vira/content.json").read_text("utf-8") + (ROOT / "vira/template.html").read_text("utf-8")
ok("no Latin letters inside Ukrainian words", not re.search(r"[а-яіїєґА-ЯІЇЄҐ][a-zA-Z]|[a-zA-Z][а-яіїєґА-ЯІЇЄҐ]", re.sub(r"{{[^|}]*\||\|", " ", content)))


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(ROOT)))
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"

SMALL = """() => [...document.querySelectorAll('body *')].filter(e => e.checkVisibility() && [...e.childNodes].some(n => n.nodeType == 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 16 && !e.closest('.report, .next, .nextstep, svg')).map(e => e.textContent.trim().slice(0, 40))"""
CONTRAST = """() => {
 const rgb = s => s.match(/[\\d.]+/g).map(Number), lum = c => { const [r, g, b] = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
 return [...document.querySelectorAll('header *, main *, footer *')].filter(e => e.checkVisibility() && !e.closest('svg') && [...e.childNodes].some(n => n.nodeType == 3 && n.textContent.trim())).map(e => {
  let p = e, bg; while (p && (!(bg = rgb(getComputedStyle(p).backgroundColor)) || bg[3] === 0)) p = p.parentElement;
  const a = lum(rgb(getComputedStyle(e).color)), b = lum(bg || [255, 255, 255]), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  return [r, e.textContent.trim().slice(0, 40)]; }).filter(x => x[0] < 4.5); }"""

with sync_playwright() as p:
    b = p.chromium.launch()
    for width, height in ((360, 740), (390, 844), (1280, 900)):
        for lang in ("uk", "en"):
            for scheme in ("light", "dark"):
                c = b.new_context(viewport={"width": width, "height": height}, color_scheme=scheme, reduced_motion="reduce")
                g = c.new_page()
                errors = []
                g.on("pageerror", lambda e: errors.append(str(e)))
                g.goto(f"{base}/vira/?l={lang}", wait_until="networkidle")
                g.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)")
                name = f"{width} {lang} {scheme}"
                other = "en" if lang == "uk" else "uk"
                ok(f"{name}: fits the width, no script errors", g.evaluate("document.documentElement.scrollWidth <= innerWidth") and not errors)
                ok(f"{name}: only one language shows", g.evaluate(f"[...document.querySelectorAll('[lang={other}]:not(.keep)')].every(e => !e.checkVisibility())"))
                small, pale = g.evaluate(SMALL), g.evaluate(CONTRAST)
                ok(f"{name}: no small text {small[:3]}", not small)
                ok(f"{name}: contrast {pale[:3]}", not pale)
                low = g.evaluate("[...document.querySelectorAll('button, summary, a.go, .more a, .bar a')].filter(e => e.checkVisibility() && e.getBoundingClientRect().height < 47.5).map(e => e.textContent.trim().slice(0, 30))")
                ok(f"{name}: tap areas {low[:3]}", not low)
                if SHOTS:
                    SHOTS.mkdir(parents=True, exist_ok=True)
                    g.screenshot(path=str(SHOTS / f"{width}-{lang}-{scheme}.png"), full_page=True)
                c.close()

    c = b.new_context(viewport={"width": 390, "height": 844})
    c.grant_permissions(["clipboard-read", "clipboard-write"], origin=base)
    g = c.new_page()
    asked = []
    g.on("request", lambda r: asked.append(r.url))
    g.goto(f"{base}/vira/#hrikh", wait_until="networkidle")
    g.wait_for_timeout(1200)
    ok("a link opens its door", g.locator("#hrikh[open]").count() == 1 and g.locator("details[open]").count() == 1)
    ok("the address forgets the door", g.url == f"{base}/vira/")
    g.click("#tysha summary")
    ok("opening a door doesn't change the address", g.url == f"{base}/vira/")
    g.click('[data-s="en"]')
    ok("language switch", g.title() == "When faith wavers" and g.evaluate("document.documentElement.lang") == "en")
    g.reload(wait_until="networkidle")
    ok("only the language is remembered", g.evaluate("JSON.stringify({...localStorage})") == '{"site-lang":"en"}' and g.evaluate("sessionStorage.length") == 0 and g.locator("details[open]").count() == 0)
    g.click("#minute")
    ok("one minute opens", g.locator("#calm").is_visible() and "My flesh and my heart may fail" in g.inner_text("#calm"))
    g.keyboard.press("Escape")
    ok("and closes with Escape", not g.locator("#calm").is_visible())
    g.click("#copy")
    ok("message is copied", g.evaluate("navigator.clipboard.readText()").startswith("Hi! I’ve been thinking"))
    ok("nothing leaves the site", all(u.startswith(base) or u.startswith("data:") for u in asked))
    ok("next links are there", g.locator(".nextstep a, .next a").count() >= 4 or g.locator('footer a[href^="/growing/"]').count() >= 1)
    c.close()

    c = b.new_context(viewport={"width": 390, "height": 844}, java_script_enabled=False)
    g = c.new_page()
    g.goto(f"{base}/vira/")
    g.click("#bil summary")
    ok("without scripts a door opens", g.locator("#bil .pray").is_visible())
    g.check("#english")
    ok("without scripts English works", g.locator('h1 [lang="en"]').is_visible() and not g.locator('h1 [lang="uk"]').is_visible())
    b.close()

print("\n" + (f"{len(bad)} problems" if bad else "all good"))
sys.exit(bool(bad))
