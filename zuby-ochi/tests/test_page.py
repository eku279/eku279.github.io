"""python3 zuby-ochi/tests/test_page.py  (needs: pip install playwright)"""
import json, pathlib
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).parent.parent
url = (here / "index.html").as_uri()
cards = json.loads((here / "rules.json").read_text("utf-8"))["cards"]
WANT = {  # who, what: the verdict each combination must give
    "teeth": {"child": dict(pain="free", plan="free", prosth="paid"), "adult": dict(pain="free", plan="paid", prosth="paid"),
              "def": dict(pain="free", plan="free", prosth="free"), "chor": dict(pain="free", plan="free", prosth="free")},
    "eyes": {"child": dict(now="free", check="free", glasses="part"), "adult": dict(now="free", check="free", cat="free", glasses="part"),
             "def": dict(now="free", check="free", cat="free", glasses="part")}}
with sync_playwright() as p:
    b = p.chromium.launch(); errors = []; seen = set()
    def page(when="2026-12-29T20:00:00Z", query="", width=360):
        g = b.new_page(viewport={"width": width, "height": 800}); g.on("pageerror", lambda e: errors.append(str(e)))
        g.on("request", lambda r: errors.append("request " + r.url) if r.url.startswith("http") else None)
        g.clock.set_fixed_time(when); g.goto(url + query); return g
    def tap(g, q, v): g.click(f"[data-q={q}][data-v={v}]")
    for lang in ("", "?l=en"):
        for t, people in WANT.items():
            for w, needs in people.items():
                g = page(query=lang); tap(g, "t", t); tap(g, "w", w)
                assert {x.get_attribute("data-v") for x in g.locator("[data-q=n]").all()} == set(needs), (t, w)
                for n, verdict in needs.items():
                    tap(g, "n", n)
                    assert g.locator(f".card .v.{verdict}").count() == 1, (t, w, n)
                    seen.add(g.text_content(".card h3"))
                    assert g.locator(".hot").count() == (n in ("pain", "now")), n
                    assert g.get_attribute(".call", "href") == ("tel:103" if n == "now" else "tel:1677")
                    assert g.evaluate("document.documentElement.scrollWidth") <= 360
                g.close()
    assert len(seen) == 2 * len(cards), (len(seen), len(cards))   # every card can be reached
    g = page(); tap(g, "t", "eyes"); tap(g, "w", "child"); tap(g, "n", "glasses"); tap(g, "t", "teeth")
    assert g.locator(".card").count() == 0 and g.get_attribute("[data-q=w][data-v=child]", "aria-pressed") == "true"
    tap(g, "n", "plan"); g.click("#lang"); assert "Free" == g.inner_text(".v") and g.get_attribute("#pdf", "href") == "sheet.pdf"
    g.click("[data-go=kids]"); assert g.locator("#od-kids[open]").count() == 1
    assert not g.is_visible("#old")
    for l in g.locator("#od details").all(): l.evaluate("d=>d.open=true")
    assert g.evaluate("document.documentElement.scrollWidth") <= 360
    assert "новий рік" in page("2027-01-02T10:00:00Z").inner_text("#old")
    assert g.evaluate("[...document.querySelectorAll('a[href^=tel]')].every(a=>/^tel:(\\+380\\d{9}|0800\\d{6}|1677|103)$/.test(a.getAttribute('href')))")
    assert not errors, errors
    print("ok")
