"""python3 oblik/tests/test_page.py  (needs: pip install playwright)"""
import json, pathlib
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).parent.parent
url = (here / "index.html").as_uri()
R = json.loads((here / "rules.json").read_text("utf-8"))
with sync_playwright() as p:
    b = p.chromium.launch(); errors = []
    def page(query="", when="2027-01-02T10:00:00Z", width=360):
        g = b.new_page(viewport={"width": width, "height": 800}); g.on("pageerror", lambda e: errors.append(str(e)))
        g.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        g.on("request", lambda r: errors.append("request " + r.url) if r.url.startswith("http") else None)
        g.clock.set_fixed_time(when); g.goto(url + query); return g
    for i, q in enumerate(("", "?l=en")):
        for w in (360, 390, 1280):
            g = page(q, width=w); g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
            for a, c in R["ages"].items():
                g.click(f"[data-a='{a}']"); assert g.inner_text("#card h2") == c["h"][i]
                assert g.locator("#card .do li").count() == len(c["do"]) and g.locator("[aria-pressed=true]").count() == 1
                assert g.evaluate("document.documentElement.scrollWidth") <= w, (w, a)
            assert not g.is_visible("#old"); g.close()
    g = page("#17"); assert g.inner_text("#card h2") == R["ages"]["17"]["h"][0]
    g.click("#lang"); assert g.inner_text("#card h2") == R["ages"]["17"]["h"][1] and g.get_attribute("[data-p='/pytannia/#war']", "href").endswith("/pytannia/?l=en#war")
    assert page(when="2027-03-01T10:00:00Z").is_visible("#old")
    assert g.evaluate("[...document.querySelectorAll('a[href^=tel]')].every(a=>/^tel:(0800\\d{6}|1512|1678)$/.test(a.getAttribute('href'))&&a.textContent.replace(/\\D/g,'')===a.getAttribute('href').slice(4))")
    assert g.evaluate("[...document.querySelectorAll('a')].every(a=>a.getAttribute('href'))")
    assert g.evaluate("Object.keys(localStorage).length+document.cookie.length") == 0
    assert not errors, errors
    print("ok")
